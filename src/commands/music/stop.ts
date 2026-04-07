import { Command } from '@sapphire/framework';
import { ChatInputCommandInteraction } from 'discord.js';
import { container } from '@sapphire/framework';
import { buildErrorEmbed, buildSuccessEmbed } from '../../lib/utils/embeds';

export class StopCommand extends Command {
  public constructor(context: Command.LoaderContext, options: Command.Options) {
    super(context, { ...options, name: 'stop', description: 'Stop playback and clear the queue' });
  }

  public override registerApplicationCommands(registry: Command.Registry): void {
    registry.registerChatInputCommand((builder) =>
      builder.setName('stop').setDescription('Stop playback and clear the queue')
    );
  }

  public override async chatInputRun(interaction: ChatInputCommandInteraction): Promise<void> {
    if (!interaction.guildId) {
      await interaction.reply({ embeds: [buildErrorEmbed('This command can only be used in a server.')], ephemeral: true });
      return;
    }

    const queue = container.queues.get(interaction.guildId);
    if (!queue?.current) {
      await interaction.reply({ embeds: [buildErrorEmbed('Nothing is currently playing.')], ephemeral: true });
      return;
    }

    queue.tracks = [];
    queue.loop = 'none';
    queue.destroy();
    await interaction.reply({ embeds: [buildSuccessEmbed('⏹️ Stopped the player and cleared the queue.')] });
  }
}
