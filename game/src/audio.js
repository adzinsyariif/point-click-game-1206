// Sound without files: small WebAudio voices for clicks, chimes, paper and
// the beacon. Everything is synthesized in the browser, so the game still
// loads nothing over the network. Created lazily on first user gesture.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    } catch {
      return null;
    }
    return ctx;
  }

  function tone(freq, dur, type, gainPeak, when) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + (when || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainPeak || 0.08, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noiseBurst(dur, gainPeak) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(gainPeak || 0.05, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    src.connect(gain).connect(ac.destination);
    src.start();
  }

  return {
    unlock() {
      const ac = ensure();
      if (ac && ac.state === 'suspended') ac.resume();
    },
    setMuted(value) { muted = value; },
    isMuted() { return muted; },
    blip() { tone(660, 0.09, 'sine', 0.05); },
    step() { noiseBurst(0.05, 0.02); },
    thud() { tone(140, 0.14, 'triangle', 0.07); },
    paper() { noiseBurst(0.16, 0.04); },
    voice() { tone(220, 0.12, 'triangle', 0.05); tone(196, 0.14, 'triangle', 0.05, 0.1); },
    chime() { tone(880, 0.22, 'sine', 0.06); tone(1174, 0.3, 'sine', 0.05, 0.07); },
    beacon() {
      tone(523, 0.5, 'sine', 0.07);
      tone(659, 0.6, 'sine', 0.07, 0.12);
      tone(784, 0.9, 'sine', 0.08, 0.24);
      noiseBurst(0.4, 0.03);
    },
  };
}
