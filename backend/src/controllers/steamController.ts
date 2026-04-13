import { Request, Response } from 'express';
import axios from 'axios';
import prisma from '../config/database';
import { tokenService } from '../services/tokenService';

const STEAM_API_KEY = process.env.STEAM_API_KEY || '';
const STEAM_REALM = process.env.STEAM_REALM || 'http://localhost:5000';
const STEAM_RETURN_URL = `${STEAM_REALM}/api/auth/steam/return`;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

export const steamController = {
  redirect(req: Request, res: Response): void {
    const params = new URLSearchParams({
      'openid.ns': 'http://specs.openid.net/auth/2.0',
      'openid.mode': 'checkid_setup',
      'openid.return_to': STEAM_RETURN_URL,
      'openid.realm': STEAM_REALM,
      'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
      'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select',
    });

    res.redirect(`https://steamcommunity.com/openid/login?${params}`);
  },

  async callback(req: Request, res: Response): Promise<void> {
    try {
      const query = req.query as Record<string, string>;

      const verifyParams = new URLSearchParams({
        ...query,
        'openid.mode': 'check_authentication',
      });

      const verifyRes = await axios.post(
        'https://steamcommunity.com/openid/login',
        verifyParams.toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );

      if (!verifyRes.data.includes('is_valid:true')) {
        res.redirect(`${FRONTEND_URL}/auth/error?reason=steam_invalid`);
        return;
      }

      const claimedId = query['openid.claimed_id'] || '';
      const match = claimedId.match(/\/(\d+)$/);
      if (!match) {
        res.redirect(`${FRONTEND_URL}/auth/error?reason=steam_id`);
        return;
      }

      const steamId = match[1];

      const summaryRes = await axios.get(
        'https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/',
        { params: { key: STEAM_API_KEY, steamids: steamId } }
      );

      const player = summaryRes.data?.response?.players?.[0];
      if (!player) {
        res.redirect(`${FRONTEND_URL}/auth/error?reason=steam_profile`);
        return;
      }

      let user = await prisma.user.findUnique({ where: { steamId } });

      if (!user) {
        user = await prisma.user.create({
          data: {
            steamId,
            steamUsername: player.personaname,
            steamAvatar: player.avatarfull,
            username: player.personaname,
            emailVerified: true,
          },
        });
      } else {
        user = await prisma.user.update({
          where: { steamId },
          data: {
            steamUsername: player.personaname,
            steamAvatar: player.avatarfull,
          },
        });
      }

      if (user.isBlocked) {
        res.redirect(`${FRONTEND_URL}/auth/error?reason=blocked`);
        return;
      }

      const accessToken = tokenService.generateAccessToken({
        id: user.id,
        email: user.email ?? '',
        role: user.role,
      });

      const refreshToken = tokenService.generateRefreshToken({
        id: user.id,
        email: user.email ?? '',
        role: user.role,
      });

      res.redirect(
        `${FRONTEND_URL}/auth/steam/success?accessToken=${accessToken}&refreshToken=${refreshToken}`
      );
    } catch {
      res.redirect(`${FRONTEND_URL}/auth/error?reason=server`);
    }
  },

  async linkAccount(req: Request, res: Response): Promise<void> {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Не авторизован' });
      return;
    }

    const params = new URLSearchParams({
      'openid.ns': 'http://specs.openid.net/auth/2.0',
      'openid.mode': 'checkid_setup',
      'openid.return_to': `${STEAM_REALM}/api/auth/steam/link-return?userId=${userId}`,
      'openid.realm': STEAM_REALM,
      'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
      'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select',
    });

    res.redirect(`https://steamcommunity.com/openid/login?${params}`);
  },

  async linkCallback(req: Request, res: Response): Promise<void> {
    try {
      const query = req.query as Record<string, string>;
      const userId = query.userId;

      if (!userId) {
        res.redirect(`${FRONTEND_URL}/settings?error=link_failed`);
        return;
      }

      const verifyParams = new URLSearchParams({
        ...query,
        'openid.mode': 'check_authentication',
      });

      const verifyRes = await axios.post(
        'https://steamcommunity.com/openid/login',
        verifyParams.toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );

      if (!verifyRes.data.includes('is_valid:true')) {
        res.redirect(`${FRONTEND_URL}/settings?error=steam_invalid`);
        return;
      }

      const claimedId = query['openid.claimed_id'] || '';
      const match = claimedId.match(/\/(\d+)$/);
      if (!match) {
        res.redirect(`${FRONTEND_URL}/settings?error=steam_id`);
        return;
      }

      const steamId = match[1];

      const existing = await prisma.user.findUnique({ where: { steamId } });
      if (existing && existing.id !== userId) {
        res.redirect(`${FRONTEND_URL}/settings?error=steam_taken`);
        return;
      }

      const summaryRes = await axios.get(
        'https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/',
        { params: { key: STEAM_API_KEY, steamids: steamId } }
      );

      const player = summaryRes.data?.response?.players?.[0];

      await prisma.user.update({
        where: { id: userId },
        data: {
          steamId,
          steamUsername: player?.personaname,
          steamAvatar: player?.avatarfull,
        },
      });

      res.redirect(`${FRONTEND_URL}/settings?steam=linked`);
    } catch {
      res.redirect(`${FRONTEND_URL}/settings?error=server`);
    }
  },

  async unlinkAccount(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;

      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        res.status(404).json({ error: 'Пользователь не найден' });
        return;
      }

      if (!user.email || !user.password) {
        res.status(400).json({ error: 'Необходимо привязать email перед отвязкой Steam' });
        return;
      }

      await prisma.user.update({
        where: { id: userId },
        data: { steamId: null, steamUsername: null, steamAvatar: null },
      });

      res.json({ message: 'Steam аккаунт отвязан' });
    } catch {
      res.status(500).json({ error: 'Ошибка отвязки аккаунта' });
    }
  },
};
