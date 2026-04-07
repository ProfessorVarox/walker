import { Command } from '@sapphire/framework';
import { ChatInputCommandInteraction } from 'discord.js';
import { container } from '@sapphire/framework';
import { buildErrorEmbed, buildSuccessEmbed } from '../../lib/utils/embeds';

export class ResumeCommand extends Command {
  public constructor(context: Command.LoaderContext, options: Command.Options) {
    super(context, { ...options, name: 'resume', description: 'Resume the paused track' });
  }

  public override registerApplicationCommands(registry: Command.Registry): void {
    registry.registerChatInputCommand((builder) =>
      builder.setName('resume').setDescription('Resume the paused track')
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

    if (!queue.paused) {
      await interaction.reply({ embeds: [buildErrorEmbed('The player is not paused.')], ephemeral: true });
      return;
    }

    await queue.player.setPaused(false);
    queue.paused = false;
    await queue.updateControlMessage();
    await interaction.reply({ embeds: [buildSuccessEmbed('▶️ Resumed the player.')], ephemeral: true });
  }
}
