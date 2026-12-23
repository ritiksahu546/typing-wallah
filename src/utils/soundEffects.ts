/**
 * Shared singleton Web Audio utility for tactile typing feedback.
 * Reuses a single AudioContext across keystrokes to prevent browser AudioContext limit exhaustion
 * and memory leaks during extended typing sessions.
 */

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export type SoundTheme = 'mechanical' | 'typewriter' | 'soft' | 'off';

const SOUND_THEME_STORAGE_KEY = 'typing_wallah_sound_theme';

let inMemorySoundTheme: SoundTheme = 'mechanical';

export function getStoredSoundTheme(): SoundTheme {
  if (typeof localStorage === 'undefined') return inMemorySoundTheme;
  const val = localStorage.getItem(SOUND_THEME_STORAGE_KEY);
  if (val === 'mechanical' || val === 'typewriter' || val === 'soft' || val === 'off') {
    return val;
  }
  return 'mechanical';
}

export function setStoredSoundTheme(theme: SoundTheme): void {
  inMemorySoundTheme = theme;
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(SOUND_THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore quota errors
    }
  }
}

export function playTypingFeedbackSound(
  type: 'click' | 'error' | 'complete' = 'click',
  themeOverride?: SoundTheme
): void {
  try {
    const theme = themeOverride ?? getStoredSoundTheme();
    if (theme === 'off') return;

    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'complete') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.09);
      osc.frequency.setValueAtTime(783.99, now + 0.18);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (theme === 'typewriter') {
      // Metallic thud of manual typewriter striker
      osc.type = 'square';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.025);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.03);
    } else if (theme === 'soft') {
      // Soft gentle muffled click
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      gain.gain.setValueAtTime(0.018, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.025);
    } else {
      // Mechanical switch click (default)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.025);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
    }
  } catch {
    // Ignore audio context restrictions when autoplay policy blocks playback
  }
}

export function playCadenceTick(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, now);
    gain.gain.setValueAtTime(0.015, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.02);
  } catch {
    // Ignore audio errors
  }
}
