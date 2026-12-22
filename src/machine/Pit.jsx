import { useEffect, useRef } from "react";
import { Color, InstancedMesh, Object3D, SphereGeometry } from "three";
import { createStage, glossBall, steelBall } from "./view3d";
import { createPile } from "./pile";

const paints = ["#ffd000", "#ffffff", "#ffd000", "#ffd000", "#f01c00", "#ffd000", "#ffffff"].map(c => new Color(c));

/** The marbles at the bottom of the page. They drop in once, then move out of the way of the pointer. */
export default function Pit({ host, api }) {
  const box = useRef(null);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stop = () => {};
    let timer, last = "";

    function build() {
      stop();
      const width = host.current.clientWidth, height = host.current.clientHeight;
      last = `${width}x${height}`;
      const canvas = document.createElement("canvas");
      box.current.append(canvas);
      let stage;
      try { stage = createStage(canvas, { width, height, bounce: "#3d57ff", shade: "#00083c", strength: 0.42, ratio: 1.5, glow: 1.05, sunlight: 3.2 }); }
      catch { canvas.remove(); return; } // Without WebGL the footer is simply a plain blue page.

      const small = width < 900;
      const pile = createPile({ width, height, count: small ? 26 : 54, min: small ? 15 : 22, max: small ? 32 : 52 });
      const { scene } = stage;
      const depth = small ? 36 : 58;
      const ball = new SphereGeometry(1, 48, 32);
      const steel = new InstancedMesh(ball, steelBall(), pile.limit);
      const paint = new InstancedMesh(ball, glossBall(), pile.limit);
      for (const m of [steel, paint]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
      const helper = new Object3D();
      stage.look(width / 2, height * 0.45, 1700);

      function draw() {
        let a = 0, b = 0;
        pile.balls.forEach((p, i) => {
          helper.position.set(p.x, -p.y, depth);
          helper.scale.setScalar(p.r);
          helper.updateMatrix();
          if (i % 3 === 1) steel.setMatrixAt(a++, helper.matrix);
          else { paint.setMatrixAt(b, helper.matrix); paint.setColorAt(b++, paints[i % paints.length]); }
        });
        steel.count = a; paint.count = b;
        steel.instanceMatrix.needsUpdate = paint.instanceMatrix.needsUpdate = true;
        if (paint.instanceColor) paint.instanceColor.needsUpdate = true;
        stage.render();
      }

      let frame = 0, before = 0, visible = false;
      function tick(now) {
        const gap = Math.min(0.04, (now - (before || now)) / 1000);
        before = now;
        for (let k = 0; k < 4; k++) pile.step(gap / 4);
        draw();
        // Nothing moving means nothing to draw.
        frame = visible && !pile.asleep() ? requestAnimationFrame(tick) : 0;
      }
      function wake() { if (!frame && visible && !still && !document.hidden) { before = 0; frame = requestAnimationFrame(tick); } }
      function point(e) {
        if (!visible) return;
        const edge = host.current.getBoundingClientRect();
        pile.push(e.clientX - edge.left, e.clientY - edge.top, e.type === "pointerdown");
        wake();
      }
      if (still) { for (let i = 0; i < 2400; i++) pile.step(1 / 240); draw(); }
      const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }, { rootMargin: "0px 0px -120px 0px" });
      watch.observe(host.current);
      if (!still) { window.addEventListener("pointermove", point, { passive: true }); window.addEventListener("pointerdown", point, { passive: true }); }
      document.addEventListener("visibilitychange", wake);
      api.current = { pour() { pile.pour(14); wake(); } };
      stop = () => {
        cancelAnimationFrame(frame);
        watch.disconnect();
        window.removeEventListener("pointermove", point);
        window.removeEventListener("pointerdown", point);
        document.removeEventListener("visibilitychange", wake);
        api.current = null;
        stage.dispose();
        canvas.remove();
        stop = () => {};
      };
    }
    build();
    const resize = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => { if (host.current && last !== `${host.current.clientWidth}x${host.current.clientHeight}`) build(); }, 250);
    });
    resize.observe(host.current);
    return () => { clearTimeout(timer); resize.disconnect(); stop(); };
  }, [host, api]);

  return <div className="pit" ref={box} aria-hidden="true" />;
}
