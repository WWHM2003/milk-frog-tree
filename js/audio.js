/**
 * Web Audio API 圣诞八音盒 & 交互音效引擎（零外部音频依赖）
 */
(function (global) {
  const FrogTree = (global.FrogTree = global.FrogTree || {});

  function createAudioEngine() {
    let ctx = null;
    let musicOn = false;
    let melodyTimer = null;
    let noteIndex = 0;

    // 简化的《We Wish You a Merry Christmas》八音盒音符（Hz, 节拍时长 ms）
    const MELODY = [
      [392.0, 340], [523.25, 340], [523.25, 190], [587.33, 190], [523.25, 190], [493.88, 190],
      [440.0, 340], [440.0, 340], [440.0, 340],
      [587.33, 340], [587.33, 190], [659.25, 190], [587.33, 190], [523.25, 190],
      [493.88, 340], [392.0, 340], [392.0, 340],
      [659.25, 340], [659.25, 190], [698.46, 190], [659.25, 190], [587.33, 190],
      [523.25, 340], [440.0, 340], [392.0, 190], [392.0, 190],
      [440.0, 340], [587.33, 340], [493.88, 340], [523.25, 760],
      [0, 420]
    ];

    function ensureContext() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function playBellTone(freq, durationSec, volume, delaySec) {
      const audioCtx = ensureContext();
      if (!audioCtx || !freq) return;

      const now = audioCtx.currentTime + (delaySec || 0);
      const osc = audioCtx.createOscillator();
      const overtone = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const overtoneGain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume || 0.08, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (durationSec || 0.9));

      overtoneGain.gain.setValueAtTime(0.0001, now);
      overtoneGain.gain.exponentialRampToValueAtTime((volume || 0.08) * 0.22, now + 0.015);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + (durationSec || 0.9) * 0.6);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      gain.connect(audioCtx.destination);
      overtoneGain.connect(audioCtx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + (durationSec || 0.9) + 0.04);
      overtone.stop(now + (durationSec || 0.9) + 0.04);
    }

    function scheduleNextNote() {
      if (!musicOn) return;
      const [freq, ms] = MELODY[noteIndex % MELODY.length];
      noteIndex = (noteIndex + 1) % MELODY.length;

      if (freq > 0) {
        playBellTone(freq, 1.05, 0.055, 0);
      }

      melodyTimer = window.setTimeout(scheduleNextNote, ms);
    }

    function toggleMusic() {
      musicOn = !musicOn;
      if (musicOn) {
        ensureContext();
        scheduleNextNote();
      } else if (melodyTimer) {
        window.clearTimeout(melodyTimer);
        melodyTimer = null;
      }
      return musicOn;
    }

    function playChime() {
      playBellTone(659.25, 0.55, 0.06, 0);
      playBellTone(880.0, 0.75, 0.055, 0.08);
    }

    function playHangSuccess() {
      playBellTone(523.25, 0.45, 0.065, 0);
      playBellTone(659.25, 0.5, 0.065, 0.09);
      playBellTone(783.99, 0.65, 0.07, 0.18);
      playBellTone(1046.5, 0.95, 0.07, 0.28);
    }

    function playFrogBoop() {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.11);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.075, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    }

    function playWishSparkle() {
      const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
      notes.forEach((n, idx) => playBellTone(n, 0.85, 0.05, idx * 0.07));
    }

    return {
      toggleMusic,
      playChime,
      playHangSuccess,
      playFrogBoop,
      playWishSparkle
    };
  }

  FrogTree.createAudioEngine = createAudioEngine;
})(window);
