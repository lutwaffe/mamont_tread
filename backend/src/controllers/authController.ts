import { Request, Response } from 'express';
import bcryptjs from 'bcryptjs';
import prisma from '../config/database';
import { tokenService } from '../services/tokenService';
import { emailService } from '../services/emailService';

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, username } = req.body;

      if (!email || !password || !username) {
        res.status(400).json({ error: 'Заполните все поля' });
        return;
      }

      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        // Если уже есть, но не подтверждён — даём повторно отправить код
        if (!existingUser.emailVerified) {
          const code = tokenService.generateEmailCode();
          const expire = tokenService.getEmailCodeExpiry();
          await prisma.user.update({
            where: { id: existingUser.id },
            data: { emailToken: code, emailTokenExpire: expire },
          });
          await emailService.sendVerificationEmail(email, code);
          res.status(200).json({
            message: 'Код подтверждения отправлен повторно.',
            userId: existingUser.id,
          });
          return;
        }
        res.status(400).json({ error: 'Email уже зарегистрирован' });
        return;
      }

      const hashedPassword = await bcryptjs.hash(password, 10);
      const code = tokenService.generateEmailCode();
      const expire = tokenService.getEmailCodeExpiry();

      const user = await prisma.user.create({
        data: {
          email,
          username,
          password: hashedPassword,
          emailToken: code,
          emailTokenExpire: expire,
          emailVerified: false,
        },
      });

      await emailService.sendVerificationEmail(email, code);

      res.status(201).json({
        message: 'Код подтверждения отправлен на email.',
        userId: user.id,
      });
    } catch {
      res.status(500).json({ error: 'Ошибка регистрации' });
    }
  },

  async verifyEmail(req: Request, res: Response): Promise<void> {
    try {
      const { token } = req.body;

      if (!token || String(token).length !== 6) {
        res.status(400).json({ error: 'Введите 6-значный код' });
        return;
      }

      const user = await prisma.user.findFirst({ where: { emailToken: String(token) } });

      if (!user) {
        res.status(400).json({ error: 'Неверный код' });
        return;
      }

      if (!user.emailTokenExpire || user.emailTokenExpire < new Date()) {
        res.status(400).json({ error: 'Код истёк. Запросите новый.' });
        return;
      }

      await prisma.user.update({
        where: { id: user.id },
        data: { emailVerified: true, emailToken: null, emailTokenExpire: null },
      });

      res.json({ message: 'Email подтверждён! Теперь вы можете войти.' });
    } catch {
      res.status(500).json({ error: 'Ошибка подтверждения email' });
    }
  },

  async resendCode(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;
      if (!email) { res.status(400).json({ error: 'Укажите email' }); return; }

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) { res.status(404).json({ error: 'Пользователь не найден' }); return; }
      if (user.emailVerified) { res.status(400).json({ error: 'Email уже подтверждён' }); return; }

      // Защита от спама: не чаще раза в минуту
      if (user.emailTokenExpire && user.emailTokenExpire > new Date(Date.now() + 9 * 60 * 1000)) {
        res.status(429).json({ error: 'Подождите минуту перед повторной отправкой' });
        return;
      }

      const code = tokenService.generateEmailCode();
      const expire = tokenService.getEmailCodeExpiry();
      await prisma.user.update({
        where: { id: user.id },
        data: { emailToken: code, emailTokenExpire: expire },
      });
      await emailService.sendVerificationEmail(email, code);
      res.json({ message: 'Новый код отправлен на email' });
    } catch {
      res.status(500).json({ error: 'Ошибка при отправке кода' });
    }
  },

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user || !user.password) {
        res.status(401).json({ error: 'Неверный email или пароль' });
        return;
      }

      if (!user.emailVerified) {
        res.status(403).json({ error: 'Email не подтверждён. Проверьте почту.', needsVerification: true, email });
        return;
      }

      if (user.isBlocked) {
        res.status(403).json({ error: 'Аккаунт заблокирован' });
        return;
      }

      const isPasswordValid = await bcryptjs.compare(password, user.password);
      if (!isPasswordValid) {
        res.status(401).json({ error: 'Неверный email или пароль' });
        return;
      }

      const accessToken = tokenService.generateAccessToken({ id: user.id, email: user.email ?? '', role: user.role });
      const refreshToken = tokenService.generateRefreshToken({ id: user.id, email: user.email ?? '', role: user.role });

      res.json({
        accessToken,
        refreshToken,
        user: { id: user.id, email: user.email, username: user.username, role: user.role },
      });
    } catch {
      res.status(500).json({ error: 'Ошибка входа' });
    }
  },

  async requestPasswordReset(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        res.json({ message: 'Если email существует, вы получите письмо' });
        return;
      }

      const code = tokenService.generateEmailCode();
      const resetTokenExpire = new Date(Date.now() + 60 * 60 * 1000);
      await prisma.user.update({
        where: { id: user.id },
        data: { resetToken: code, resetTokenExpire },
      });
      await emailService.sendPasswordResetEmail(email, code);
      res.json({ message: 'Код для сброса пароля отправлен на email' });
    } catch {
      res.status(500).json({ error: 'Ошибка при запросе сброса пароля' });
    }
  },

  async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { token, password } = req.body;
      const user = await prisma.user.findFirst({ where: { resetToken: String(token) } });

      if (!user || !user.resetTokenExpire || user.resetTokenExpire < new Date()) {
        res.status(400).json({ error: 'Неверный или истёкший код' });
        return;
      }

      const hashedPassword = await bcryptjs.hash(password, 10);
      await prisma.user.update({
        where: { id: user.id },
        data: { password: hashedPassword, resetToken: null, resetTokenExpire: null },
      });

      res.json({ message: 'Пароль успешно изменён' });
    } catch {
      res.status(500).json({ error: 'Ошибка сброса пароля' });
    }
  },
};
