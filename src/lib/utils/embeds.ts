import { EmbedBuilder, ColorResolvable } from 'discord.js';
import { MusicQueue } from '../MusicQueue';

const BRAND_COLOR: ColorResolvable = '#5865F2';

export function buildNowPlayingEmbed(queue: MusicQueue): EmbedBuilder {
  const track = queue.current;
  if (!track) {
    return new EmbedBuilder()
      .setColor(BRAND_COLOR)
      .setTitle('Nothing is playing');
  }

  const progress = buildProgressBar(queue.player?.position ?? 0, track.duration);

  const embed = new EmbedBuilder()
    .setColor(BRAND_COLOR)
    .setTitle('🎵 Now Playing')
    .setDescription(`**[${track.title}](${track.uri})**`)
    .addFields(
      { name: 'Progress', value: progress, inline: false },
      { name: 'Volume', value: `${queue.volume}%`, inline: true },
      { name: 'Loop', value: formatLoop(queue.loop), inline: true },
      { name: 'Queue', value: `${queue.tracks.length} track(s)`, inline: true },
    )
    .setFooter({ text: `Requested by ${track.requester}` });

  if (track.thumbnail) {
    embed.setThumbnail(track.thumbnail);
  }

  return embed;
}

export function buildQueueEmbed(queue: MusicQueue, page = 1): EmbedBuilder {
  const itemsPerPage = 10;
  const totalPages = Math.ceil(queue.tracks.length / itemsPerPage) || 1;
  const offset = (page - 1) * itemsPerPage;
  const tracks = queue.tracks.slice(offset, offset + itemsPerPage);

  const description = tracks.length === 0
    ? 'The queue is empty.'
    : tracks.map((t, i) => `**${offset + i + 1}.** [${t.title}](${t.uri}) — *${t.requester}*`).join('\n');

  return new EmbedBuilder()
    .setColor(BRAND_COLOR)
    .setTitle('📋 Queue')
    .setDescription(description)
    .setFooter({ text: `Page ${page}/${totalPages} • ${queue.tracks.length} track(s) total` });
}

export function buildErrorEmbed(message: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor('#ED4245')
    .setTitle('❌ Error')
    .setDescription(message);
}

function formatLoop(loop: 'none' | 'track' | 'queue'): string {
  switch (loop) {
    case 'track': return 'Track 🔂';
    case 'queue': return 'Queue 🔁';
    default: return 'Off';
  }
}

export function buildSuccessEmbed(message: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor('#57F287')
    .setTitle('✅ Success')
    .setDescription(message);
}

function buildProgressBar(position: number, duration: number): string {
  if (!duration) return '`[──────────────────────]` 0:00 / 0:00';
  const percent = Math.min(position / duration, 1);
  const barLength = 20;
  const filled = Math.round(percent * barLength);
  const bar = '█'.repeat(filled) + '─'.repeat(barLength - filled);
  return `\`[${bar}]\` ${formatTime(position)} / ${formatTime(duration)}`;
}

export function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const s = String(seconds % 60).padStart(2, '0');
  const m = String(minutes % 60).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${m}:${s}`;
  }
  return `${minutes}:${s}`;
}
