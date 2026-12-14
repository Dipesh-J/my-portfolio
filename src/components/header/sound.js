export function playTone(context, frequency, type) {
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  const start = context.currentTime;
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(type === "square" ? 0.034 : 0.11, start + 0.014);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.82);
  oscillator.connect(volume).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + 0.85);
}

export const frequencies = [0, 2, 4, 5, 7, 9, 11, 12].map(n => 261.63 * 2 ** (n / 12));

export function wavePath(type, index) {
  const cycles = index === null ? 2 : 2 * frequencies[index] / frequencies[0];
  return Array.from({ length: 201 }, (_, i) => {
    const sine = Math.sin((i / 200) * cycles * Math.PI * 2);
    const wave = type === "square" ? Math.sign(sine)
      : type === "triangle" ? Math.asin(sine) * 2 / Math.PI : sine;
    return (i ? "L" : "M") + i + " " + (43 + 31 * wave).toFixed(2);
  }).join(" ");
}
