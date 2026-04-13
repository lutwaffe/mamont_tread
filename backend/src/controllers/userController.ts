import { Request, Response } from 'express';
import bcryptjs from 'bcryptjs';
import prisma from '../config/database';
import { fileService } from '../services/fileService';

export const userController = {
  async getProfile(req: Request, res: Response): Promise<void> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user?.id },
        select: {
          id: true,
          email: true,
          username: true,
          phone: true,
          avatar: true,
          role: true,
          steamId: true,
          steamUsername: true,
          steamAvatar: true,
          createdAt: true,
        },
      });

      if (!user) {
        res.status(404).json({ error: 'Пользователь не найден' });
        return;
      }

      res.json(user);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка получения профиля' });
    }
  },

  async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      const { username, phone } = req.body;
      const userId = req.user?.id;

      const user = await prisma.user.update({
        where: { id: userId },
        data: {
          ...(username && { username }),
          ...(phone && { phone }),
        },
        select: {
          id: true,
          email: true,
          username: true,
          phone: true,
          avatar: true,
          role: true,
        },
      });

      res.json(user);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка обновления профиля' });
    }
  },

  async uploadAvatar(req: Request, res: Response): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'Файл не загружен' });
        return;
      }

      const userId = req.user?.id;

      const currentUser = await prisma.user.findUnique({ where: { id: userId } });
      if (currentUser?.avatar) {
        fileService.deleteFile(currentUser.avatar.split('/').pop()!);
      }

      const avatarPath = fileService.getFileUrl(req.file.filename);

      const user = await prisma.user.update({
        where: { id: userId },
        data: { avatar: avatarPath },
        select: { id: true, avatar: true },
      });

      res.json(user);
    } catch (error) {
      res.status(500).json({ error: 'Ошибка загрузки аватара' });
    }
  },

  async changePassword(req: Request, res: Response): Promise<void> {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user?.id;

      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        res.status(404).json({ error: 'Пользователь не найден' });
        return;
      }

      // Steam-пользователи без пароля не могут менять пароль через этот эндпоинт
      if (!user.password) {
        res.status(400).json({ error: 'У вашего аккаунта нет пароля. Используйте Steam для входа.' });
        return;
      }

      const isPasswordValid = await bcryptjs.compare(currentPassword, user.password);
      if (!isPasswordValid) {
        res.status(401).json({ error: 'Текущий пароль неверен' });
        return;
      }

      const hashedPassword = await bcryptjs.hash(newPassword, 10);

      await prisma.user.update({
        where: { id: userId },
        data: { password: hashedPassword },
      });

      res.json({ message: 'Пароль успешно изменен' });
    } catch (error) {
      res.status(500).json({ error: 'Ошибка изменения пароля' });
    }
  },
};
