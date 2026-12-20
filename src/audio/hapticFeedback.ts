import type { FireProtocolOutput } from '../types/schema';

/**
 * Triggers safe haptic vibration feedback on Android / mobile devices.
 * Gracefully no-ops on desktop or browsers without the Vibration API.
 */
export function triggerHaptic(pattern: number | number[]): void {
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.vibrate === 'function'
  ) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore permission or platform restrictions
    }
  }
}

/**
 * Generates a brief, zero-dependency offline dual-tone Web Audio alert pulse
 * so responders in heavy smoke/rain immediately distinguish CNG vs EV fire modes.
 */
export function playDualToneAlert(isNoWaterCng: boolean): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const freqs = isNoWaterCng ? [880, 620, 880] : [520, 740];

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isNoWaterCng ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.13);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.13);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.13 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.13 + 0.11);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.13);
      osc.stop(now + idx * 0.13 + 0.12);
    });

    window.setTimeout(() => {
      void ctx.close();
    }, 600);
  } catch {
    // Ignore autoplay restrictions if not directly triggered by a gesture
  }
}

/**
 * Combined tactile + acoustic feedback when entering Fire / Leak Override Mode.
 */
export function triggerFireModeFeedback(
  waterRule: FireProtocolOutput['waterRule'],
): void {
  if (waterRule === 'DO_NOT_SPRAY_WATER') {
    // Urgent triple danger pulse for CNG cylinder blast risk
    triggerHaptic([300, 100, 300, 100, 500]);
    playDualToneAlert(true);
  } else if (waterRule === 'USE_LARGE_WATER') {
    // Distinct double pulse for EV thermal runaway water flood
    triggerHaptic([250, 120, 250]);
    playDualToneAlert(false);
  } else {
    triggerHaptic(200);
  }
}
