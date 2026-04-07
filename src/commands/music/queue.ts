import { Command } from '@sapphire/framework';
import { ChatInputCommandInteraction } from 'discord.js';
import { container } from '@sapphire/framework';
import { buildErrorEmbed, buildQueueEmbed } from '../../lib/utils/embeds';

export class QueueCommand extends Command {
  public constructor(context: Command.LoaderContext, options: Command.Options) {
    super(context, { ...options, name: 'queue', description: 'Show the current queue' });
  }

  public override registerApplicationCommands(registry: Command.Registry): void {
    registry.registerChatInputCommand((builder) =>
      builder
        .setName('queue')
        .setDescription('Show the current queue')
        .addIntegerOption((option) =>
          option.setName('page').setDescription('Page number').setRequired(false).setMinValue(1)
        )
    );
  }

  public override async chatInputRun(interaction: ChatInputCommandInteraction): Promise<void> {
    if (!interaction.guildId) {
      await interaction.reply({ embeds: [buildErrorEmbed('This command can only be used in a server.')], ephemeral: true });
      return;
    }

    const queue = container.queues.get(interaction.guildId);
    if (!queue) {
      await interaction.reply({ embeds: [buildErrorEmbed('There is no active queue.')], ephemeral: true });
      return;
    }

    const page = interaction.options.getInteger('page') ?? 1;
    await interaction.reply({ embeds: [buildQueueEmbed(queue, page)] });
  }
}
