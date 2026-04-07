import { InteractionHandler, InteractionHandlerTypes, container } from '@sapphire/framework';
import { ButtonInteraction } from 'discord.js';
import { buildErrorEmbed, buildQueueEmbed } from '../lib/utils/embeds';

export class MusicButtonHandler extends InteractionHandler {
  public constructor(ctx: InteractionHandler.LoaderContext, options: InteractionHandler.Options) {
    super(ctx, {
      ...options,
      interactionHandlerType: InteractionHandlerTypes.Button,
    });
  }

  public override parse(interaction: ButtonInteraction) {
    const musicButtonIds = ['music_pause_resume', 'music_skip', 'music_stop', 'music_loop', 'music_queue', 'music_vol_down', 'music_vol_up'];
    if (!musicButtonIds.includes(interaction.customId)) return this.none();
    return this.some();
  }

  public async run(interaction: ButtonInteraction): Promise<void> {
    if (!interaction.guildId) {
      await interaction.reply({ embeds: [buildErrorEmbed('This can only be used in a server.')], ephemeral: true });
      return;
    }

    const queue = container.queues.get(interaction.guildId);
    if (!queue?.current) {
      await interaction.reply({ embeds: [buildErrorEmbed('Nothing is currently playing.')], ephemeral: true });
      return;
    }

    switch (interaction.customId) {
      case 'music_pause_resume': {
        if (!queue.player) break;
        queue.paused = !queue.paused;
        await queue.player.setPaused(queue.paused);
        await queue.updateControlMessage();
        await interaction.reply({
          content: queue.paused ? '⏸️ Paused.' : '▶️ Resumed.',
          ephemeral: true,
        });
        break;
      }

      case 'music_skip': {
        if (!queue.player) break;
        await queue.player.stopTrack();
        await interaction.reply({ content: '⏭️ Skipped.', ephemeral: true });
        break;
      }

      case 'music_stop': {
        queue.tracks = [];
        queue.loop = 'none';
        queue.destroy();
        await interaction.reply({ content: '⏹️ Stopped and cleared the queue.', ephemeral: false });
        break;
      }

      case 'music_loop': {
        if (queue.loop === 'none') queue.loop = 'track';
        else if (queue.loop === 'track') queue.loop = 'queue';
        else queue.loop = 'none';
        await queue.updateControlMessage();
        await interaction.reply({
          content: `🔁 Loop set to: **${queue.loop}**`,
          ephemeral: true,
        });
        break;
      }

      case 'music_queue': {
        await interaction.reply({ embeds: [buildQueueEmbed(queue)], ephemeral: true });
        break;
      }

      case 'music_vol_down': {
        if (!queue.player) break;
        queue.volume = Math.max(0, queue.volume - 10);
        await queue.player.setGlobalVolume(queue.volume);
        await queue.updateControlMessage();
        await interaction.reply({ content: `🔉 Volume: **${queue.volume}%**`, ephemeral: true });
        break;
      }

      case 'music_vol_up': {
        if (!queue.player) break;
        queue.volume = Math.min(200, queue.volume + 10);
        await queue.player.setGlobalVolume(queue.volume);
        await queue.updateControlMessage();
        await interaction.reply({ content: `🔊 Volume: **${queue.volume}%**`, ephemeral: true });
        break;
      }
    }
  }
}
