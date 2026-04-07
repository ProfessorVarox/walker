import { Listener, container } from '@sapphire/framework';

export class ShoukakuDisconnectListener extends Listener {
  public constructor(context: Listener.LoaderContext, options: Listener.Options) {
    super(context, {
      ...options,
      emitter: container.shoukaku,
      event: 'disconnect',
    });
  }

  public run(name: string, players: unknown[], moved: boolean): void {
    if (moved) return;
    this.container.logger.warn(`Lavalink node "${name}" disconnected. ${(players as unknown[]).length} players affected.`);
  }
}
