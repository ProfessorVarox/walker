import { SapphireClient, container, LogLevel } from '@sapphire/framework';
import { GatewayIntentBits, Partials, ActivityType } from 'discord.js';
import {Shoukaku, Connectors, NodeOption} from 'shoukaku';
import { PrismaClient } from '@prisma/client';
import { MusicQueue } from './MusicQueue';
import { startDashboard } from '../web/server';

const LavalinkNodes: NodeOption[] = [
  {
    name: 'host01',
    url: `${process.env.LAVALINK_HOST ?? 'localhost'}:${process.env.LAVALINK_PORT ?? 2333}`,
    auth: process.env.LAVALINK_PASSWORD ?? 'youshallnotpass',
    secure: true
  },
];

export class WalkerClient extends SapphireClient {
  public readonly shoukaku: Shoukaku;
  public readonly prisma: PrismaClient;
  public readonly queues = new Map<string, MusicQueue>();

  public constructor() {
    super({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
      ],
      partials: [Partials.Channel],
      presence: {
        activities: [{ name: '🎵 music', type: ActivityType.Listening }],
      },
      logger: {
        level: LogLevel.Debug,
      },
      loadDefaultErrorListeners: true,
    });

    this.prisma = new PrismaClient();
    this.shoukaku = new Shoukaku(new Connectors.DiscordJS(this), LavalinkNodes, {
      moveOnDisconnect: true,
      resume: true,
      resumeTimeout: 30,
      reconnectTries: 3,
      restTimeout: 10000,
    });

    container.db = this.prisma;
    container.queues = this.queues;
    container.shoukaku = this.shoukaku;
  }

  public override async login(token?: string): Promise<string> {
    await this.prisma.$connect();
    startDashboard(this);
    return super.login(token);
  }

  public override async destroy(): Promise<void> {
    await this.prisma.$disconnect();
    return super.destroy();
  }
}

declare module '@sapphire/framework' {
  interface Container {
    db: PrismaClient;
    queues: Map<string, MusicQueue>;
    shoukaku: Shoukaku;
  }
}
