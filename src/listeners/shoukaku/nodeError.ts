import { Listener, container } from '@sapphire/framework';

export class ShoukakuErrorListener extends Listener {
  public constructor(context: Listener.LoaderContext, options: Listener.Options) {
    super(context, {
      ...options,
      emitter: container.shoukaku,
      event: 'error',
    });
  }

  public run(name: string, error: Error): void {
    this.container.logger.error(`Lavalink node "${name}" encountered an error:`, error);
  }
}
