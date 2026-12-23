// Five soft marimba notes, made on the fly. Off until the visitor turns sound on.
const notes = [659.25, 587.33, 493.88, 440, 329.63];
let audio = null;
let on = false;

export function setSound(next) {
  on = next;
  if (on) { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); }
}

export function chime(i) {
  if (!on || !audio) return;
  const t = audio.currentTime;
  [[1, 0.11, 0.7], [3.93, 0.025, 0.16]].forEach(([ratio, level, length]) => {
    const tone = audio.createOscillator(), volume = audio.createGain();
    tone.frequency.value = notes[i] * ratio;
    volume.gain.setValueAtTime(0, t);
    volume.gain.linearRampToValueAtTime(level, t + 0.004);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + length);
    tone.connect(volume).connect(audio.destination);
    tone.start(t);
    tone.stop(t + length);
  });
}
