import { Command } from '@sapphire/framework';
import { ApplicationCommandType, ChatInputCommandInteraction, GuildMember, VoiceChannel } from 'discord.js';
import { container } from '@sapphire/framework';
import { MusicQueue } from '../../lib/MusicQueue';
import { buildErrorEmbed, buildSuccessEmbed } from '../../lib/utils/embeds';
import { LoadType } from 'shoukaku';

export class PlayCommand extends Command {
  public constructor(context: Command.LoaderContext, options: Command.Options) {
    super(context, { ...options, name: 'play', description: 'Play a song or playlist' });
  }

  public override registerApplicationCommands(registry: Command.Registry): void {
    registry.registerChatInputCommand((builder) =>
      builder
        .setName('play')
        .setDescription('Play a song or playlist')
        .addStringOption((option) =>
          option
            .setName('query')
            .setDescription('Song name or URL to play')
            .setRequired(true)
        )
    );
  }

  public override async chatInputRun(interaction: ChatInputCommandInteraction): Promise<void> {
    if (!interaction.guildId || !interaction.guild) {
      await interaction.reply({ embeds: [buildErrorEmbed('This command can only be used in a server.')], ephemeral: true });
      return;
    }

    const member = interaction.member as GuildMember;
    const voiceChannel = member.voice.channel as VoiceChannel | null;

    if (!voiceChannel) {
      await interaction.reply({ embeds: [buildErrorEmbed('You need to be in a voice channel first!')], ephemeral: true });
      return;
    }

    await interaction.deferReply();

    const query = interaction.options.getString('query', true);
    const { shoukaku, queues } = container;

    try {
      const node = shoukaku.getIdealNode();
      if (!node) {
        await interaction.editReply({ embeds: [buildErrorEmbed('No Lavalink nodes are available. Please try again later.')] });
        return;
      }

      // Resolve the track
      let searchQuery = query;
      if (!query.startsWith('http://') && !query.startsWith('https://')) {
        searchQuery = `ytsearch:${query}`;
      }

      const result = await node.rest.resolve(searchQuery);
      if (!result || result.loadType === LoadType.ERROR || result.loadType === LoadType.EMPTY) {
        await interaction.editReply({ embeds: [buildErrorEmbed('No results found for your query.')] });
        return;
      }

      let queue = queues.get(interaction.guildId);

      if (!queue) {
        const player = await shoukaku.joinVoiceChannel({
          guildId: interaction.guildId,
          channelId: voiceChannel.id,
          shardId: interaction.guild.shardId,
        });

        queue = new MusicQueue(
          interaction.guildId,
          voiceChannel,
          interaction.channel as import('discord.js').TextChannel,
        );
        await queue.setPlayer(player);
        queues.set(interaction.guildId, queue);

        // Set up player event listeners
        player.on('start', () => {
          container.client.logger.info(`Track started in guild ${interaction.guildId}`);
        });

        player.on('end', async () => {
          const q = queues.get(interaction.guildId!);
          if (q) {
            const hasNext = await q.playNext();
            if (!hasNext) {
              setTimeout(() => {
                const stillEmpty = queues.get(interaction.guildId!);
                if (stillEmpty && !stillEmpty.current) {
                  stillEmpty.destroy();
                }
              }, 30000);
            }
          }
        });

        player.on('exception', async (reason) => {
          container.client.logger.error('Track exception:', reason);
          const q = queues.get(interaction.guildId!);
          if (q) await q.playNext();
        });

        player.on('stuck', async () => {
          container.client.logger.warn('Track stuck');
          const q = queues.get(interaction.guildId!);
          if (q) await q.playNext();
        });
      }

      // Add tracks to queue
      if (result.loadType === LoadType.PLAYLIST) {
        const tracks = result.data.tracks.map((t) => ({
          track: t,
          title: t.info.title,
          uri: t.info.uri ?? '',
          duration: t.info.length ?? 0,
          requester: interaction.user.tag,
          thumbnail: t.info.artworkUrl ?? undefined,
        }));
        queue.addMany(tracks);
        await interaction.editReply({
          embeds: [buildSuccessEmbed(`Added **${tracks.length}** tracks from playlist **${result.data.info.name}** to the queue.`)],
        });
      } else {
        const track = result.loadType === LoadType.SEARCH ? result.data[0] : result.data;
        const queueTrack = {
          track,
          title: track.info.title,
          uri: track.info.uri ?? '',
          duration: track.info.length ?? 0,
          requester: interaction.user.tag,
          thumbnail: track.info.artworkUrl ?? undefined,
        };
        queue.add(queueTrack);
        await interaction.editReply({
          embeds: [buildSuccessEmbed(`Added **${track.info.title}** to the queue.`)],
        });
      }

      if (!queue.current) {
        await queue.playNext();
      }
    } catch (error) {
      container.client.logger.error('Play command error:', error);
      await interaction.editReply({ embeds: [buildErrorEmbed('An error occurred while trying to play the track.')] });
    }
  }
}
