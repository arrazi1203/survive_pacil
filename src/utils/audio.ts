import { AUDIO_PATHS } from '../data/assets';

class SoundManager {
  private bgmAudio: HTMLAudioElement | null = null;
  private muted = false;
  private bgmStarted = false;

  private ensureBgm(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.bgmAudio) {
      this.bgmAudio = new Audio(AUDIO_PATHS.bgm);
      this.bgmAudio.loop = true;
      this.bgmAudio.volume = 0.28;
    }
    return this.bgmAudio;
  }

  startBgm(): void {
    const audio = this.ensureBgm();
    if (!audio) return;
    audio.muted = this.muted;
    if (!this.bgmStarted || audio.paused) {
      audio
        .play()
        .then(() => {
          this.bgmStarted = true;
        })
        .catch(() => {
          // Browser autoplay block until next user interaction
        });
    }
  }

  setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.bgmAudio) {
      this.bgmAudio.muted = mute;
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.startBgm();
    }
    return this.muted;
  }

  playSfx(type: 'click' | 'notifGame' | 'notifMbanking'): void {
    if (this.muted || typeof window === 'undefined') return;
    const src = AUDIO_PATHS[type];
    const audio = new Audio(src);
    audio.volume = type === 'click' ? 0.45 : 0.55;
    audio.play().catch(() => {
      // Ignore blocked playback
    });
  }
}

export const soundManager = new SoundManager();
