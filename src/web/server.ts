import express, { Request, Response } from 'express';
import path from 'path';
import rateLimit from 'express-rate-limit';
import { WalkerClient } from '../lib/WalkerClient';

export function startDashboard(client: WalkerClient): void {
  const app = express();
  const port = parseInt(process.env.DASHBOARD_PORT ?? '3000', 10);

  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
  });

  // API Routes
  app.get('/api/status', apiLimiter, (_req: Request, res: Response) => {
    res.json({
      status: 'online',
      guilds: client.guilds.cache.size,
      tag: client.user?.tag ?? 'Loading...',
      uptime: client.uptime,
    });
  });

  app.get('/api/guilds', apiLimiter, (_req: Request, res: Response) => {
    const guilds = client.guilds.cache.map((g) => ({
      id: g.id,
      name: g.name,
      memberCount: g.memberCount,
      icon: g.iconURL(),
    }));
    res.json(guilds);
  });

  app.get('/api/settings/:guildId', apiLimiter, async (req: Request, res: Response) => {
    try {
      const guildId = req.params['guildId'] as string;
      const settings = await client.prisma.guildSettings.findUnique({
        where: { guildId },
      });
      res.json(settings ?? { guildId, defaultVolume: 50, prefix: '!' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch settings' });
    }
  });

  app.put('/api/settings/:guildId', apiLimiter, async (req: Request, res: Response) => {
    try {
      const guildId = req.params['guildId'] as string;
      const { defaultVolume, djRole, allowedChannels, announceChannel } = req.body as {
        defaultVolume?: number;
        djRole?: string;
        allowedChannels?: string[];
        announceChannel?: string;
      };

      const settings = await client.prisma.guildSettings.upsert({
        where: { guildId },
        update: {
          ...(defaultVolume !== undefined && { defaultVolume }),
          ...(djRole !== undefined && { djRole }),
          ...(allowedChannels !== undefined && { allowedChannels: JSON.stringify(allowedChannels) }),
          ...(announceChannel !== undefined && { announceChannel }),
        },
        create: {
          guildId,
          defaultVolume: defaultVolume ?? 50,
          djRole: djRole ?? null,
          allowedChannels: JSON.stringify(allowedChannels ?? []),
          announceChannel: announceChannel ?? null,
        },
      });
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update settings' });
    }
  });

  const staticLimiter = rateLimit({ windowMs: 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false });

  // Serve dashboard for all non-API routes
  app.get('*', staticLimiter, (_req: Request, res: Response) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });

  app.listen(port, () => {
    client.logger.info(`Web dashboard running at http://localhost:${port}`);
  });
}
