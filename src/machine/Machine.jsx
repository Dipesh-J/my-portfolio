import { useEffect, useRef, useState } from "react";
import { buildTrack } from "./track";
import { createSim } from "./sim";
import { createView } from "./view3d";
import { chime } from "./sound";

const colors = { idle: "#e9eaee", job: "#1433ff", person: "#e02408" };

/** The same machine as a flat drawing, for browsers without WebGL. */
function createFlatView(svg, track) {
  const NS = "http://www.w3.org/2000/svg";
  const make = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return svg.appendChild(el);
  };
  const { segments, wheel, bars, trays, r, u } = track;
  for (const seg of Object.values(segments)) {
    make("path", { d: "M" + seg.points.map(p => `${p.x.toFixed(1)} ${(p.y + r * 1.1).toFixed(1)}`).join("L"), fill: "none", stroke: "#17140c", "stroke-width": 3 * u });
  }
  make("circle", { cx: wheel.x, cy: wheel.y, r: wheel.r, fill: "#fff" });
  const spoke = make("path", { d: `M${-wheel.r} 0H${wheel.r}M0 ${-wheel.r}V${wheel.r}`, stroke: "#17140c", "stroke-width": 3 * u });
  bars.forEach(b => make("rect", { x: b.x - 22 * u, y: b.y + r, width: 44 * u, height: 9 * u, rx: 4 * u, fill: "#17140c" }));
  for (const t of Object.values(trays)) make("path", { d: `M${t.left} ${t.top}V${t.floor}H${t.right}V${t.top}`, fill: "none", stroke: "#17140c", "stroke-width": 5 * u });
  const balls = [];
  return {
    look() {}, dispose() { svg.replaceChildren(); },
    draw(sim) {
      spoke.setAttribute("transform", `translate(${wheel.x} ${wheel.y}) rotate(${sim.wheelAngle * 180 / Math.PI})`);
      while (balls.length < sim.marbles.length) balls.push(make("circle", { r }));
      balls.forEach((el, i) => {
        const m = sim.marbles[i];
        el.setAttribute("visibility", m ? "visible" : "hidden");
        if (m) { el.setAttribute("cx", m.pos.x); el.setAttribute("cy", m.pos.y); el.setAttribute("fill", colors[m.tone]); }
      });
    },
  };
}

export default function Machine({ box, size, api, onEvent, still }) {
  const host = useRef(null);
  const svg = useRef(null);
  const [flat, setFlat] = useState(false);
  const { x, y, w, h } = box;
  const { width, height } = size;

  useEffect(() => {
    const track = buildTrack({ x, y, w, h });
    let view, canvas;
    if (flat) view = createFlatView(svg.current, track);
    else {
      canvas = document.createElement("canvas");
      host.current.prepend(canvas);
      try { view = createView(canvas, track, { width, height }); }
      catch { canvas.remove(); setFlat(true); return; }
      canvas.addEventListener("webglcontextlost", () => { if (view) setFlat(true); }, { once: true });
    }

    const sim = createSim(track, {
      emit(type, job, extra) {
        if (type === "chime") { if (job) chime(extra); return; }
        onEvent(type, job);
      },
    });
    const home = track.eye;
    const eye = { ...home }, aim = { ...home };
    let frame = 0, last = 0, visible = true, slow = 0, seen = 0, pace = 1;
    const paint = () => { view.look(eye.x, eye.y); view.draw(sim); };

    function tick(now) {
      frame = requestAnimationFrame(tick);
      const gap = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      for (let left = gap * pace; left > 1e-4; left -= 1 / 120) sim.step(Math.min(left, 1 / 120));
      eye.x += (aim.x - eye.x) * Math.min(1, gap * 4);
      eye.y += (aim.y - eye.y) * Math.min(1, gap * 4);
      paint();
      // Drop the resolution once if this computer can't keep up.
      if (view.setRatio && ++seen > 20 && seen < 140 && gap > 0.024 && ++slow === 45) view.setRatio(1);
    }
    function wake() {
      cancelAnimationFrame(frame);
      last = 0;
      if (!still && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    // With reduced motion the job is worked out at once and only the result is drawn.
    function settle() {
      for (let i = 0; i < 120 * 60; i++) {
        sim.step(1 / 120);
        if (!sim.waiting.length && !sim.marbles.some(m => m.job && m.seg !== "loose" && !m.held) && i > 240) break;
      }
      for (let i = 0; i < 240; i++) sim.step(1 / 120);
      paint();
    }
    function point(e) {
      if (e.pointerType !== "mouse") return;
      aim.x = home.x + (e.clientX / window.innerWidth - 0.5) * 620;
      aim.y = home.y + (e.clientY / window.innerHeight - 0.5) * 420;
    }
    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
    watch.observe(host.current);
    document.addEventListener("visibilitychange", wake);
    if (!still) window.addEventListener("pointermove", point, { passive: true });

    api.current = {
      run(list) { sim.clear(); pace = list.length > 1 ? 1.4 : 1.15; list.forEach(sim.push); if (still) settle(); },
      decide(yes) { sim.decide(yes); if (still) settle(); },
      mend(list) { sim.release(); list.forEach(sim.push); if (still) settle(); },
      gate(on) { sim.gated = on; if (still) paint(); },
    };
    paint();
    onEvent("ready");
    wake();
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pointermove", point);
      api.current = null;
      view.dispose();
      view = null;
      canvas?.remove();
    };
  }, [x, y, w, h, width, height, flat, still, api, onEvent]);

  return (
    <div className="machine" ref={host} aria-hidden="true" style={{ height }}>
      {flat && <svg ref={svg} width={width} height={height} />}
    </div>
  );
}
