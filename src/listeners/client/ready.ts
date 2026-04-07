import { Listener, Events } from '@sapphire/framework';
import { Client } from 'discord.js';

export class ReadyListener extends Listener<typeof Events.ClientReady> {
  public constructor(context: Listener.LoaderContext, options: Listener.Options) {
    super(context, {
      ...options,
      once: true,
      event: Events.ClientReady,
    });
  }

  public run(client: Client<true>): void {
    this.container.logger.info(`Successfully logged in as ${client.user.tag}`);
    this.container.logger.info(`Serving ${client.guilds.cache.size} guilds`);
  }
}
