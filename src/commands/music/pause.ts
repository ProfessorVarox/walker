import { Command } from '@sapphire/framework';
import { ChatInputCommandInteraction } from 'discord.js';
import { container } from '@sapphire/framework';
import { buildErrorEmbed, buildSuccessEmbed } from '../../lib/utils/embeds';

export class PauseCommand extends Command {
  public constructor(context: Command.LoaderContext, options: Command.Options) {
    super(context, { ...options, name: 'pause', description: 'Pause the current track' });
  }

  public override registerApplicationCommands(registry: Command.Registry): void {
    registry.registerChatInputCommand((builder) =>
      builder.setName('pause').setDescription('Pause the current track')
    );
  }

  public override async chatInputRun(interaction: ChatInputCommandInteraction): Promise<void> {
    if (!interaction.guildId) {
      await interaction.reply({ embeds: [buildErrorEmbed('This command can only be used in a server.')], ephemeral: true });
      return;
    }

    const queue = container.queues.get(interaction.guildId);
    if (!queue?.current || !queue.player) {
      await interaction.reply({ embeds: [buildErrorEmbed('Nothing is currently playing.')], ephemeral: true });
      return;
    }

    if (queue.paused) {
      await interaction.reply({ embeds: [buildErrorEmbed('The player is already paused.')], ephemeral: true });
      return;
    }

    await queue.player.setPaused(true);
    queue.paused = true;
    await queue.updateControlMessage();
    await interaction.reply({ embeds: [buildSuccessEmbed('⏸️ Paused the player.')], ephemeral: true });
  }
}
