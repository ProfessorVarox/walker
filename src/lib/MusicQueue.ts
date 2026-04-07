import { VoiceChannel, TextChannel, Message, Guild } from 'discord.js';
import { Player, Track } from 'shoukaku';
import { container } from '@sapphire/framework';
import { buildNowPlayingEmbed } from './utils/embeds';
import { buildMusicControls } from './utils/buttons';

export interface QueueTrack {
  track: Track;
  title: string;
  uri: string;
  duration: number;
  requester: string;
  thumbnail?: string;
}

export class MusicQueue {
  public readonly guildId: string;
  public readonly voiceChannel: VoiceChannel;
  public textChannel: TextChannel;
  public player: Player | null = null;
  public tracks: QueueTrack[] = [];
  public current: QueueTrack | null = null;
  public volume = 50;
  public paused = false;
  public loop: 'none' | 'track' | 'queue' = 'none';
  public controlMessage: Message | null = null;

  public constructor(guildId: string, voiceChannel: VoiceChannel, textChannel: TextChannel) {
    this.guildId = guildId;
    this.voiceChannel = voiceChannel;
    this.textChannel = textChannel;
  }

  public get guild(): Guild | undefined {
    return container.client.guilds.cache.get(this.guildId);
  }

  public async setPlayer(player: Player): Promise<void> {
    this.player = player;
    await player.setGlobalVolume(this.volume);
  }

  public add(track: QueueTrack): void {
    this.tracks.push(track);
  }

  public addMany(tracks: QueueTrack[]): void {
    this.tracks.push(...tracks);
  }

  public async playNext(): Promise<boolean> {
    if (this.loop === 'track' && this.current) {
      await this.playTrack(this.current);
      return true;
    }

    if (this.loop === 'queue' && this.current) {
      this.tracks.push(this.current);
    }

    const next = this.tracks.shift();
    if (!next) {
      this.current = null;
      await this.deleteControlMessage();
      return false;
    }

    await this.playTrack(next);
    return true;
  }

  private async playTrack(queueTrack: QueueTrack): Promise<void> {
    if (!this.player) return;
    this.current = queueTrack;
    await this.player.playTrack({ track: { encoded: queueTrack.track.encoded } });
    await this.sendControlMessage();
  }

  public async sendControlMessage(): Promise<void> {
    if (!this.current) return;
    await this.deleteControlMessage();

    try {
      this.controlMessage = await this.textChannel.send({
        embeds: [buildNowPlayingEmbed(this)],
        components: [buildMusicControls(this)],
      });
    } catch {
      // Silently ignore if we can't send messages
    }
  }

  public async deleteControlMessage(): Promise<void> {
    if (this.controlMessage) {
      try {
        await this.controlMessage.delete();
      } catch {
        // Silently ignore if message is already deleted
      }
      this.controlMessage = null;
    }
  }

  public async updateControlMessage(): Promise<void> {
    if (!this.controlMessage || !this.current) return;
    try {
      await this.controlMessage.edit({
        embeds: [buildNowPlayingEmbed(this)],
        components: [buildMusicControls(this)],
      });
    } catch {
      // Silently ignore
    }
  }

  public destroy(): void {
    void this.deleteControlMessage();
    if (this.player) {
      void this.player.destroy();
      this.player = null;
    }
    container.queues.delete(this.guildId);
  }
}
