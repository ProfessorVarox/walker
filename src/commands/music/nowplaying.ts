import { Command } from '@sapphire/framework';
import { ChatInputCommandInteraction } from 'discord.js';
import { container } from '@sapphire/framework';
import { buildErrorEmbed, buildNowPlayingEmbed } from '../../lib/utils/embeds';
import { buildMusicControls } from '../../lib/utils/buttons';

export class NowPlayingCommand extends Command {
  public constructor(context: Command.LoaderContext, options: Command.Options) {
    super(context, { ...options, name: 'nowplaying', description: 'Show the currently playing track' });
  }

  public override registerApplicationCommands(registry: Command.Registry): void {
    registry.registerChatInputCommand((builder) =>
      builder.setName('nowplaying').setDescription('Show the currently playing track')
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

    await interaction.reply({
      embeds: [buildNowPlayingEmbed(queue)],
      components: [buildMusicControls(queue)],
    });
  }
}
