import { Listener, container } from '@sapphire/framework';

export class ShoukakuReadyListener extends Listener {
  public constructor(context: Listener.LoaderContext, options: Listener.Options) {
    super(context, {
      ...options,
      emitter: container.shoukaku,
      event: 'ready',
    });
  }

  public run(name: string, _reconnected: boolean): void {
    this.container.logger.info(`Lavalink node "${name}" is ready`);
  }
}
