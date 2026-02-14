import { useSettingsStore } from '@/stores/settingsStore';

const SOUND_MAP = {
  messageSent: '/sounds/message-sent.mp3',
  messageReceived: '/sounds/message-received.mp3',
  modelSelected: '/sounds/model-selected.mp3',
  buttonClick: '/sounds/button-click.mp3',
  error: '/sounds/error.mp3',
  launch: '/sounds/launch.mp3',
  shatter: '/sounds/shatter.mp3',
  toggleOn: '/sounds/toggle-on.mp3',
  toggleOff: '/sounds/toggle-off.mp3',
  budgetWarning: '/sounds/budget-warning.mp3',
  countUp: '/sounds/count-up.mp3',
} as const;

type SoundKey = keyof typeof SOUND_MAP;

class SoundManager {
  private audioCache: Map<string, HTMLAudioElement> = new Map();
  private enabled: boolean = false;

  constructor() {
    this.enabled = useSettingsStore.getState().soundEnabled;
    // Subscribe to settings changes
    useSettingsStore.subscribe((state) => {
      this.enabled = state.soundEnabled;
    });
  }

  async play(key: SoundKey): Promise<void> {
    if (!this.enabled) return;

    try {
      const path = SOUND_MAP[key];
      
      // Check if audio is cached
      let audio = this.audioCache.get(path);
      if (!audio) {
        audio = new Audio(path);
        this.audioCache.set(path, audio);
      }

      // Reset and play
      audio.currentTime = 0;
      await audio.play();
    } catch (error) {
      // Graceful degradation - ignore errors (file not found, etc.)
      console.debug(`Sound playback failed for ${key}:`, error);
    }
  }

  preload(key: SoundKey): void {
    const path = SOUND_MAP[key];
    if (!this.audioCache.has(path)) {
      const audio = new Audio(path);
      this.audioCache.set(path, audio);
    }
  }

  preloadAll(): void {
    (Object.keys(SOUND_MAP) as SoundKey[]).forEach((key) => this.preload(key));
  }
}

// Singleton instance
export const soundManager = new SoundManager();

// React hook for using sounds
export function useSounds() {
  const play = (key: SoundKey) => {
    soundManager.play(key);
  };

  return { play };
}

// Export sound map for documentation
export { SOUND_MAP };
