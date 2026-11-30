"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import * as THREE from "three";
import { github } from "@/content";
import { CountUp } from "./Motion";

const ease = [0.16, 1, 0.3, 1] as const;
const total = github.languages.reduce((sum, l) => sum + l.count, 0);

// Small seeded generator so the galaxy looks the same on every visit.
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = Math.trunc(a + 0x6d2b79f5);
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function dotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.85)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/**
 * A 3D galaxy where every point is one repository, coloured by its main
 * language. It only shows totals: no organisation or repository names.
 * The points fly in from a loose cloud the first time the section is seen.
 */
function Galaxy() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return; // No WebGL. The numbers beside it still tell the story.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const rand = seeded(42);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
    camera.position.set(0, 0, 9.5);
    const galaxy = new THREE.Group();
    galaxy.rotation.x = 0.82;
    scene.add(galaxy);

    // Each language takes its share of the spiral, biggest share nearest the core.
    const ARMS = 3;
    const home: number[] = [];
    const start: number[] = [];
    const colors: number[] = [];
    const delay: number[] = [];
    let n = 0;
    github.languages.forEach((lang) => {
      const color = new THREE.Color(lang.color);
      for (let k = 0; k < lang.count; k++, n++) {
        const t = (n + 0.5) / total; // 0 at the core, 1 at the rim
        const radius = 0.25 + Math.pow(t, 0.62) * 3.7;
        const angle = (n % ARMS) * ((Math.PI * 2) / ARMS) + radius * 1.5 + (rand() - 0.5) * 0.42;
        home.push(
          Math.cos(angle) * radius + (rand() - 0.5) * 0.3,
          (rand() - 0.5) * 0.5 * (1.2 - t),
          Math.sin(angle) * radius + (rand() - 0.5) * 0.3,
        );
        const v = new THREE.Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1)
          .normalize()
          .multiplyScalar(5 + rand() * 4);
        start.push(v.x, v.y, v.z);
        colors.push(color.r, color.g, color.b);
        delay.push(t * 0.55 + rand() * 0.1);
      }
    });

    const sprite = dotTexture();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute([...start], 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.3,
      map: sprite,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    galaxy.add(new THREE.Points(geo, mat));
    const pos = geo.getAttribute("position") as THREE.BufferAttribute;

    // Faint dust so the spiral reads as a disc.
    const dust: number[] = [];
    for (let k = 0; k < 420; k++) {
      const radius = 0.3 + Math.sqrt(rand()) * 4.4;
      const angle = rand() * Math.PI * 2;
      dust.push(Math.cos(angle) * radius, (rand() - 0.5) * 0.7, Math.sin(angle) * radius);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.Float32BufferAttribute(dust, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.05,
      map: sprite,
      color: "#b9e3ec",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    galaxy.add(new THREE.Points(dustGeo, dustMat));

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let progress = reduce ? 1 : 0; // 0 = loose cloud, 1 = assembled spiral
    let visible = false;
    let seen = false;
    let pointerX = 0;
    let pointerY = 0;
    let tiltX = 0;
    let tiltY = 0;
    let spin = 0;
    let last = 0;
    let raf = 0;

    const draw = (time: number) => {
      const dt = Math.min(64, time - last);
      last = time;
      if (seen && progress < 1) progress = Math.min(1, progress + dt / 2600);

      for (let i = 0; i < total; i++) {
        const local = Math.min(1, Math.max(0, (progress - delay[i]) / 0.35));
        const e = 1 - Math.pow(1 - local, 4);
        pos.setXYZ(
          i,
          start[i * 3] + (home[i * 3] - start[i * 3]) * e,
          start[i * 3 + 1] + (home[i * 3 + 1] - start[i * 3 + 1]) * e,
          start[i * 3 + 2] + (home[i * 3 + 2] - start[i * 3 + 2]) * e,
        );
      }
      pos.needsUpdate = true;
      mat.opacity = Math.min(1, progress * 2.5);
      dustMat.opacity = 0.5 * progress;

      spin += dt * 0.00012;
      tiltX += (pointerX - tiltX) * 0.05;
      tiltY += (pointerY - tiltY) * 0.05;
      galaxy.rotation.y = spin;
      galaxy.rotation.x = 0.82 + tiltY * 0.25;
      galaxy.rotation.z = tiltX * 0.2;
      renderer.render(scene, camera);
    };

    const loop = (time: number) => {
      if (!visible) return;
      raf = requestAnimationFrame(loop);
      draw(time);
    };

    const resize = () => {
      const width = wrap.clientWidth;
      const height = wrap.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      galaxy.scale.setScalar(Math.min(1, camera.aspect * 0.95));
      if (reduce) draw(last);
    };

    const onPointer = (e: PointerEvent) => {
      const box = wrap.getBoundingClientRect();
      pointerX = ((e.clientX - box.left) / box.width) * 2 - 1;
      pointerY = ((e.clientY - box.top) / box.height) * 2 - 1;
    };

    // Only render while the section is on screen.
    const watcher = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          seen = true;
          if (reduce) draw(last);
          else {
            cancelAnimationFrame(raf);
            last = performance.now();
            raf = requestAnimationFrame(loop);
          }
        }
      },
      { threshold: 0.2 },
    );
    watcher.observe(wrap);
    const sizeWatcher = new ResizeObserver(resize);
    sizeWatcher.observe(wrap);
    resize();
    if (!reduce) window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      watcher.disconnect();
      sizeWatcher.disconnect();
      [geo, mat, dustGeo, dustMat, sprite].forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden="true" className="relative aspect-square w-full md:aspect-[5/4]">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
    </div>
  );
}

export default function RepoGalaxy() {
  return (
    <div className="mt-10 grid items-center gap-x-12 gap-y-8 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      <Galaxy />

      <div>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-8">
          {github.stats.map((s) => (
            <div key={s.label} className="border-l border-line pl-5">
              <dd className="font-display text-4xl font-semibold tracking-tight text-amber md:text-5xl">
                <CountUp to={s.value} suffix={s.suffix} />
              </dd>
              <dt className="mt-2 text-sm leading-snug text-mute">{s.label}</dt>
            </div>
          ))}
        </dl>

        <motion.ul
          aria-label="Repositories by main language"
          className="mt-10 space-y-3"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          transition={{ staggerChildren: 0.07 }}
        >
          {github.languages.map((l) => (
            <li key={l.name} className="grid grid-cols-[minmax(0,11rem)_1fr] items-center gap-4 text-sm">
              <span className="flex items-center gap-2.5 text-ink/85">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ background: l.color }}
                />
                {l.name}
              </span>
              <span className="h-1.5 overflow-hidden rounded-full bg-line/60">
                <motion.span
                  className="block h-full origin-left rounded-full"
                  style={{
                    background: l.color,
                    width: `${(l.count / github.languages[0].count) * 100}%`,
                  }}
                  variants={{
                    hidden: { scaleX: 0 },
                    show: { scaleX: 1, transition: { duration: 1.1, ease } },
                  }}
                />
              </span>
            </li>
          ))}
        </motion.ul>
      </div>
    </div>
  );
}
