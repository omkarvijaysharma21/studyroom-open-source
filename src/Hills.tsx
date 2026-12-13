import { memo, useEffect, useRef } from "react";
export const Hills = memo(function Hills() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    let seed = 284;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    c.scale(2, 2);
    const sky = c.createLinearGradient(0, 0, 0, 300);
    sky.addColorStop(0, "#e4e9dc");
    sky.addColorStop(0.46, "#ffe7be");
    sky.addColorStop(1, "#fbf4db");
    c.fillStyle = sky;
    c.fillRect(0, 0, 800, 300);
    c.fillStyle = "#fffcde";
    c.beginPath();
    c.arc(562, 90, 38, 0, 7);
    c.fill();
    function pine(x: number, y: number, h: number) {
      c.fillRect(x, y - h, 1, h + 2);
      for (let k = 0; k < 18; k++) {
        const w = h * (0.012 + k * 0.009),
          t = y - h + k * h * 0.045;
        for (const s of [-1, 1]) {
          c.beginPath();
          c.moveTo(x, t);
          c.lineTo(
            x + s * w * (0.55 + random() * 0.65),
            t + h * (0.05 + random() * 0.09),
          );
          c.lineTo(x, t + h * 0.09);
          c.fill();
        }
      }
    }
    [
      "#dfd6b3",
      "#bec6aa",
      "#9eaf93",
      "#749384",
      "#4c7364",
      "#285649",
      "#163d37",
    ].forEach((color, i) => {
      const g = c.createLinearGradient(0, 80 + i * 30, 0, 200 + i * 30);
      g.addColorStop(0, color);
      g.addColorStop(1, i >= 5 ? color : "#f4ead1");
      c.fillStyle = g;
      let jitter = 0;
      for (let x = 0; x < 800; x++) {
        jitter = jitter * 0.94 + random() * 3 - 1.5;
        const y =
          109 +
          i * 32 +
          Math.sin(x / 64 + i * 2) * 23 +
          Math.sin(x / 26 + i * 7) * 6 +
          jitter -
          Math.max(0, x - 615) * (0.22 + i * 0.023);
        c.fillRect(x, y, 1.1, 320);
        if (i > 2 && random() < 0.52)
          pine(x, y + 2, random() * [0, 0, 0, 6, 12, 26, 58][i] + 3);
      }
    });
    for (const [x, y, w] of [
      [450, 82, 8],
      [477, 66, 10],
      [510, 80, 5],
      [466, 99, 5],
      [422, 94, 4],
    ]) {
      c.strokeStyle = "#435c4f";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(x - w, y - 4);
      c.quadraticCurveTo(x - 2, y - 3, x, y);
      c.quadraticCurveTo(x + 2, y - 5, x + w, y - 6);
      c.stroke();
    }
    const pixels = c.getImageData(0, 0, 1600, 600);
    for (let j = 0; j < pixels.data.length; j += 4) {
      const n = random() * 15 - 7;
      for (let k = 0; k < 3; k++) pixels.data[j + k] += n;
    }
    c.putImageData(pixels, 0, 0);
  }, []);
  return <canvas aria-hidden ref={ref} width="1600" height="600" />;
});
