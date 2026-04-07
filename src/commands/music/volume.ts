import { Command } from '@sapphire/framework';
import { ChatInputCommandInteraction } from 'discord.js';
import { container } from '@sapphire/framework';
import { buildErrorEmbed, buildSuccessEmbed } from '../../lib/utils/embeds';

export class VolumeCommand extends Command {
  public constructor(context: Command.LoaderContext, options: Command.Options) {
    super(context, { ...options, name: 'volume', description: 'Set the volume' });
  }

  public override registerApplicationCommands(registry: Command.Registry): void {
    registry.registerChatInputCommand((builder) =>
      builder
        .setName('volume')
        .setDescription('Set the volume')
        .addIntegerOption((option) =>
          option
            .setName('level')
            .setDescription('Volume level (0-200)')
            .setRequired(true)
            .setMinValue(0)
            .setMaxValue(200)
        )
    );
  }

  public override async chatInputRun(interaction: ChatInputCommandInteraction): Promise<void> {
    if (!interaction.guildId) {
      await interaction.reply({ embeds: [buildErrorEmbed('This command can only be used in a server.')], ephemeral: true });
      return;
    }

    const queue = container.queues.get(interaction.guildId);
    if (!queue?.player) {
      await interaction.reply({ embeds: [buildErrorEmbed('Nothing is currently playing.')], ephemeral: true });
      return;
    }

    const level = interaction.options.getInteger('level', true);
    queue.volume = level;
    await queue.player.setGlobalVolume(level);
    await queue.updateControlMessage();
    await interaction.reply({ embeds: [buildSuccessEmbed(`🔊 Volume set to **${level}%**.`)], ephemeral: true });
  }
}
