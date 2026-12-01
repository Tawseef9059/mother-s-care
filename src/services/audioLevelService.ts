/**
 * Web Audio API reactive level meter for the MotherCare Voice Orb.
 * Computes smoothed normalized amplitude (0..1) from either a live microphone
 * stream or an HTMLAudioElement playing ElevenLabs TTS audio.
 */

export interface AudioMeterHandle {
  stop: () => void;
}

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

function computeNormalizedRms(analyser: AnalyserNode, buffer: Uint8Array<ArrayBuffer>): number {
  analyser.getByteTimeDomainData(buffer);
  let sumSquares = 0;
  for (let i = 0; i < buffer.length; i += 1) {
    const centered = (buffer[i] - 128) / 128;
    sumSquares += centered * centered;
  }
  const rms = Math.sqrt(sumSquares / buffer.length);
  // Boost gentle speech amplitudes into a responsive 0..1 range
  return Math.min(1, Math.max(0, rms * 3.4));
}

/**
 * Attaches an AnalyserNode to the user's microphone stream and streams
 * smoothed 0..1 amplitude values via requestAnimationFrame.
 */
export async function startMicAudioMeter(
  onLevel: (level: number) => void
): Promise<AudioMeterHandle | null> {
  const AudioCtx = getAudioContextCtor();
  if (!AudioCtx || !navigator.mediaDevices?.getUserMedia) {
    return null;
  }

  let stream: MediaStream | null = null;
  let ctx: AudioContext | null = null;
  let rafId = 0;
  let stopped = false;

  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (stopped) {
      stream.getTracks().forEach((t) => t.stop());
      return null;
    }

    ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.78;
    source.connect(analyser);

    const buffer = new Uint8Array(new ArrayBuffer(analyser.fftSize));
    let smoothed = 0;

    const tick = () => {
      if (stopped) return;
      const raw = computeNormalizedRms(analyser, buffer);
      smoothed = smoothed * 0.65 + raw * 0.35;
      onLevel(smoothed);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return {
      stop: () => {
        stopped = true;
        if (rafId) window.cancelAnimationFrame(rafId);
        onLevel(0);
        stream?.getTracks().forEach((track) => track.stop());
        if (ctx && ctx.state !== 'closed') {
          void ctx.close().catch(() => {});
        }
      },
    };
  } catch {
    stream?.getTracks().forEach((t) => t.stop());
    if (ctx && ctx.state !== 'closed') {
      void ctx.close().catch(() => {});
    }
    return null;
  }
}

/**
 * Connects an HTMLAudioElement (e.g. ElevenLabs MP3 blob playback) to an
 * AudioContext AnalyserNode so the orb pulses in real time with the voice.
 */
export function attachElementAudioMeter(
  audio: HTMLAudioElement,
  onLevel: (level: number) => void
): AudioMeterHandle | null {
  const AudioCtx = getAudioContextCtor();
  if (!AudioCtx) return null;

  let ctx: AudioContext | null = null;
  let rafId = 0;
  let stopped = false;

  try {
    ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const source = ctx.createMediaElementSource(audio);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.74;

    source.connect(analyser);
    analyser.connect(ctx.destination);

    const buffer = new Uint8Array(new ArrayBuffer(analyser.fftSize));
    let smoothed = 0;

    const tick = () => {
      if (stopped) return;
      if (!audio.paused && !audio.ended) {
        const raw = computeNormalizedRms(analyser, buffer);
        smoothed = smoothed * 0.6 + raw * 0.4;
        onLevel(smoothed);
      } else {
        smoothed *= 0.8;
        onLevel(smoothed < 0.01 ? 0 : smoothed);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return {
      stop: () => {
        stopped = true;
        if (rafId) window.cancelAnimationFrame(rafId);
        onLevel(0);
        try {
          source.disconnect();
          analyser.disconnect();
        } catch {
          // Ignore disconnect errors on teardown
        }
        if (ctx && ctx.state !== 'closed') {
          void ctx.close().catch(() => {});
        }
      },
    };
  } catch {
    if (ctx && ctx.state !== 'closed') {
      void ctx.close().catch(() => {});
    }
    return null;
  }
}
