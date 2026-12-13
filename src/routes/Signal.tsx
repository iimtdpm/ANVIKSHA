import { useEffect, useRef } from 'react';

// A twisted ring of sampled points. Precompute the surface so the entry animation only composites layers.
export default function Signal() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 640, 450);
    ctx.clearRect(-320, -225, 640, 450);
    ctx.globalCompositeOperation = 'lighter';
    let seed = 381;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const tau = Math.PI * 2;
    for (let i = 0; i < 2000; i++) {
      const x = random() * 640 - 320,
        y = random() * 450 - 225;
      ctx.fillStyle = 'rgba(136,165,255,' + random() * 0.6 + ')';
      ctx.fillRect(x, y, random() * 1.65, 1);
    }
    for (let j = 0; j < 112; j++) {
      const v = (tau * j) / 112;
      for (let i = 0; i < 424; i++) {
        const u = (tau * i) / 424;
        const phase = v + 0.48 * Math.sin(3 * u + v) + u * 2;
        const r = 151 + Math.cos(phase) * (53 + 16 * Math.sin(u * 3)) + 13 * Math.sin(3 * u);
        const x = r * Math.cos(u),
          z = 68 * Math.sin(phase) + 39 * Math.sin(2 * u + 0.4),
          y = 0.7 * r * Math.sin(u) + z * 0.69;
        const xx = x * 0.93 + y * 0.37,
          yy = y * 0.93 - x * 0.37;
        const a = (0.48 + 0.42 * Math.cos(v * 2 + u * 3)) * (0.7 + 0.3 * Math.cos(u + v));
        const c = (1 + Math.cos(u + v * 0.18 + 0.8)) / 2;
        const size = 0.6 + 1.45 * a;
        ctx.fillStyle =
          'rgba(' +
          Math.floor(41 + 128 * c) +
          ',' +
          Math.floor(218 - 122 * c) +
          ',255,' +
          (0.16 + a * 0.78) +
          ')';
        ctx.fillRect(xx, yy, size, size);
        if (random() < 0.065) {
          const f = random() * 1.6 + 0.45;
          ctx.fillRect(xx * f, yy * f, size * 0.85, size * 0.85);
        }
      }
    }
  }, []);
  return <canvas ref={ref} width="1280" height="900" aria-hidden="true" className="signal" />;
}
