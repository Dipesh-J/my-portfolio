import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { frequencies, playTone, wavePath } from "./sound";

const notes = ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"];
const keys = "ASDFGHJK".split("");
const melody = [0, 2, 4, 7, 6, 4, 3, 2, 1, 3, 5, 6, 4, 2, 1, 0];
const waveforms = ["sine", "triangle", "square"];
const symbols = ["∿", "△", "□"];

export default function Synth() {
  const instrument = useRef(null);
  const visible = useInView(instrument);
  const reduced = useReducedMotion();
  const audio = useRef(null);
  const countdown = useRef(null);
  const releases = useRef([]);
  const pointers = useRef(new Map());
  const [playing, setPlaying] = useState(false);
  const [wave, setWave] = useState(0);
  const [note, setNote] = useState(null);
  const [pressed, setPressed] = useState({});
  const [muted, setMuted] = useState(false);

  const stop = useCallback(() => {
    clearTimeout(countdown.current);
    setPlaying(false);
  }, []);

  const play = useCallback(index => {
    setNote(index);
    setPressed(state => ({ ...state, [index]: true }));
    clearTimeout(releases.current[index]);
    releases.current[index] = setTimeout(() => {
      setPressed(state => ({ ...state, [index]: false }));
    }, 195);

    // Create the audio context only in response to a gesture.
    try {
      if (!audio.current) audio.current = new (window.AudioContext || window.webkitAudioContext)();
      const context = audio.current;
      if (context.state !== "running") context.resume().catch(() => setMuted(true));
      playTone(context, frequencies[index], waveforms[wave]);
    } catch {
      setMuted(true);
    }
  }, [wave]);

  // Let a waveform change take effect on the next beat without restarting playback.
  const playNext = useRef(play);
  useEffect(() => { playNext.current = play; }, [play]);

  function toggleMelody() {
    if (playing) return stop();
    setPlaying(true);
    let beat = 0;
    function advance() {
      if (beat === melody.length) return stop();
      playNext.current(melody[beat++]);
      countdown.current = setTimeout(advance, 238);
    }
    advance();
  }

  useEffect(() => {
    if (!visible) {
      stop();
      return;
    }
    function onKey(event) {
      if (event.defaultPrevented || event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
      if (event.target.closest("input, textarea, select, [contenteditable]")) return;
      const index = keys.indexOf(event.key.toUpperCase());
      if (index >= 0) play(index);
    }
    function onVisibility() {
      if (document.hidden) stop();
    }
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [visible, play, stop]);

  useEffect(() => {
    const timers = releases.current;
    return () => {
      clearTimeout(countdown.current);
      timers.forEach(clearTimeout);
      audio.current?.close();
    };
  }, []);

  // Pointer capture keeps a swipe continuous through the small gaps between keys.
  function onPointer(event) {
    const { pointerId, currentTarget, clientX, clientY } = event;
    if (event.type === "pointerdown") {
      if (event.button !== 0) return;
      currentTarget.setPointerCapture(pointerId);
    } else if (!currentTarget.hasPointerCapture(pointerId)) return;
    const key = document.elementFromPoint(clientX, clientY);
    if (key?.parentElement !== currentTarget) return;
    const index = Number(key.dataset.key);
    if (pointers.current.get(pointerId) === index) return;
    pointers.current.set(pointerId, index);
    play(index);
  }

  const type = waveforms[wave];
  return (
    <div className="synth-instrument">
      <div className="synth-unit" ref={instrument} role="group" aria-label="DJ 08 synthesizer">
        <div className="synth-badge" aria-hidden="true">
          <span>DJ <b>08</b></span>
          <div className="synth-grille" />
          <span>Poly / 01</span>
        </div>
        <div className="synth-console">
          <div className="synth-screen">
            <div><span>{type}</span><span>{muted ? "Audio unavailable" : notes[note] || "Ready"}</span></div>
            <svg viewBox="0 0 200 86" preserveAspectRatio="none" aria-hidden="true">
              <motion.path
                fill="none" stroke="currentColor" strokeWidth="2.4" vectorEffect="non-scaling-stroke"
                initial={false} animate={{ d: wavePath(type, note) }}
                transition={{ duration: reduced ? 0 : 0.13 }}
              />
            </svg>
          </div>
          <div className="synth-controls">
            <button type="button" aria-label={`Change waveform, currently ${type}`}
              onClick={() => setWave((wave + 1) % waveforms.length)}>
              <span aria-hidden="true">{symbols[wave]}</span>
              <small>Waveform</small>
            </button>
            <button type="button" className="synth-transport" onClick={toggleMelody}
              aria-label={playing ? "Stop melody" : "Play melody"}>
              <span aria-hidden="true">{playing ? "■" : "▶"}</span>
              <small>{playing ? "Stop" : "Play"}</small>
            </button>
          </div>
        </div>
        <div className="synth-keys" onPointerDown={onPointer} onPointerMove={onPointer}
          onLostPointerCapture={event => pointers.current.delete(event.pointerId)}>
          {keys.map((key, index) => (
            <button key={key} type="button" data-key={index} aria-label={`Play ${notes[index]}`}
              aria-keyshortcuts={key} className={pressed[index] ? "is-down" : ""}
              onClick={event => { if (!event.detail) play(index); }}>
              {key}
            </button>
          ))}
        </div>
      </div>
      <p className="synth-hint">Tap or use A S D F G H J K</p>
    </div>
  );
}
