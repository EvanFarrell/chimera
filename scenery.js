const palette = {
  ink: "#18252a",
  cream: "#f4dfad",
  brass: "#d8a93e",
  amber: "#e8782e",
  red: "#a53532",
  green: "#155844",
  darkGreen: "#0d372e",
  sky: "#f5c875",
  moss: "#4b8c52",
  hill: "#2f7048",
  sea: "#377a86",
};

const cache = new WeakMap();

function resize(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    cache.delete(canvas);
  }
  return { width, height, dpr };
}

function curve(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let index = 1; index < points.length - 1; index += 1) {
    const point = points[index];
    const next = points[index + 1];
    ctx.quadraticCurveTo(point[0], point[1], (point[0] + next[0]) / 2, (point[1] + next[1]) / 2);
  }
  ctx.lineTo(...points.at(-1));
}

function paper(ctx, width, height) {
  const texture = ctx.createLinearGradient(0, 0, width, height);
  texture.addColorStop(0, "#f9e5b2");
  texture.addColorStop(0.48, "#e7b75d");
  texture.addColorStop(1, "#b85c32");
  ctx.fillStyle = texture;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 0.08;
  for (let x = 0; x < width; x += 5) {
    for (let y = (x % 11) * 0.35; y < height; y += 7) {
      ctx.fillStyle = (x + y) % 4 ? palette.ink : palette.cream;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.globalAlpha = 1;
}

function arch(ctx, width, height) {
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = Math.max(2, width * 0.006);
  ctx.fillStyle = "#2c2b29";
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, height * 0.16);
  ctx.quadraticCurveTo(width * 0.5, -height * 0.38, width, height * 0.16);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth *= 0.42;
  ctx.strokeStyle = palette.brass;
  ctx.beginPath();
  ctx.moveTo(width * 0.03, height * 0.5);
  ctx.quadraticCurveTo(width * 0.5, -height * 0.12, width * 0.97, height * 0.5);
  ctx.stroke();
}

function pub(ctx, width, height) {
  paper(ctx, width, height);
  arch(ctx, width, height);
  const room = ctx.createLinearGradient(0, 0, 0, height);
  room.addColorStop(0, "#70442e");
  room.addColorStop(1, "#1c3630");
  ctx.fillStyle = room;
  ctx.fillRect(width * 0.055, height * 0.2, width * 0.89, height * 0.74);

  ctx.fillStyle = "#3d271e";
  for (let x = width * 0.065; x < width * 0.94; x += width * 0.055) {
    ctx.fillRect(x, height * 0.2, width * 0.018, height * 0.75);
  }
  for (let y = height * 0.3; y < height * 0.9; y += height * 0.18) {
    ctx.fillRect(width * 0.06, y, width * 0.88, height * 0.014);
  }

  for (const side of [0.075, 0.825]) {
    ctx.fillStyle = "#1e241f";
    ctx.fillRect(width * side, height * 0.31, width * 0.11, height * 0.43);
    ctx.fillStyle = "#bb7938";
    ctx.fillRect(width * side, height * 0.31, width * 0.11, height * 0.018);
    for (let row = 0; row < 3; row += 1) {
      const y = height * (0.39 + row * 0.105);
      ctx.fillStyle = "#8d522e";
      ctx.fillRect(width * side, y, width * 0.11, height * 0.01);
      for (let bottle = 0; bottle < 4; bottle += 1) {
        const x = width * (side + 0.012 + bottle * 0.024);
        ctx.fillStyle = [palette.green, palette.amber, palette.red, palette.cream][(row + bottle) % 4];
        ctx.fillRect(x, y - height * 0.048, width * 0.013, height * 0.045);
        ctx.fillRect(x + width * 0.003, y - height * 0.062, width * 0.007, height * 0.014);
      }
    }
  }

  const garlandY = height * 0.245;
  ctx.strokeStyle = palette.cream;
  ctx.lineWidth = Math.max(1, width * 0.0025);
  curve(ctx, [
    [width * 0.06, garlandY],
    [width * 0.28, garlandY + height * 0.06],
    [width * 0.5, garlandY],
    [width * 0.72, garlandY + height * 0.06],
    [width * 0.94, garlandY],
  ]);
  ctx.stroke();
  for (let index = 0; index < 10; index += 1) {
    const x = width * (0.1 + index * 0.085);
    const y = garlandY + Math.sin(index * Math.PI * 0.75) * height * 0.04;
    ctx.fillStyle = [palette.green, palette.cream, palette.amber, palette.red][index % 4];
    ctx.beginPath();
    ctx.moveTo(x - width * 0.019, y);
    ctx.lineTo(x + width * 0.019, y);
    ctx.lineTo(x, y + height * 0.06);
    ctx.closePath();
    ctx.fill();
  }

  for (const x of [width * 0.17, width * 0.5, width * 0.83]) {
    const glow = ctx.createRadialGradient(x, height * 0.27, 0, x, height * 0.27, width * 0.14);
    glow.addColorStop(0, "rgba(255,236,147,0.8)");
    glow.addColorStop(1, "rgba(255,172,58,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - width * 0.14, height * 0.12, width * 0.28, height * 0.35);
    ctx.fillStyle = palette.brass;
    ctx.beginPath();
    ctx.arc(x, height * 0.27, width * 0.009, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#241a17";
  ctx.fillRect(0, height * 0.88, width, height * 0.12);
  ctx.fillStyle = palette.brass;
  ctx.fillRect(0, height * 0.875, width, height * 0.024);
}

function hills(ctx, width, height, beat) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#e8754b");
  sky.addColorStop(0.42, "#f6d277");
  sky.addColorStop(1, "#83a66e");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  const sunX = width * 0.76;
  const sunY = height * 0.24;
  ctx.fillStyle = "#fff0ae";
  ctx.beginPath();
  ctx.arc(sunX, sunY, Math.min(width, height) * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.25;
  ctx.strokeStyle = palette.red;
  ctx.lineWidth = Math.max(2, width * 0.005);
  for (let radius = 0.17; radius < 0.46; radius += 0.06) {
    ctx.beginPath();
    ctx.arc(sunX, sunY, width * radius, Math.PI * 1.05, Math.PI * 1.78);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#9eb36b";
  curve(ctx, [
    [0, height * 0.56],
    [width * 0.15, height * 0.34],
    [width * 0.35, height * 0.57],
    [width * 0.56, height * 0.38],
    [width * 0.75, height * 0.57],
    [width, height * 0.38],
  ]);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = palette.hill;
  curve(ctx, [
    [0, height * 0.7],
    [width * 0.2, height * 0.45],
    [width * 0.43, height * 0.69],
    [width * 0.66, height * 0.49],
    [width, height * 0.68],
  ]);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = palette.darkGreen;
  curve(ctx, [
    [0, height * 0.83],
    [width * 0.17, height * 0.59],
    [width * 0.41, height * 0.78],
    [width * 0.69, height * 0.58],
    [width, height * 0.79],
  ]);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f1df93";
  curve(ctx, [
    [width * 0.65, height],
    [width * 0.59, height * 0.82],
    [width * 0.67, height * 0.68],
    [width * 0.61, height * 0.58],
    [width * 0.55, height * 0.48],
  ]);
  ctx.lineTo(width * 0.68, height * 0.47);
  ctx.lineTo(width * 0.79, height);
  ctx.closePath();
  ctx.fill();
  const castleX = width * 0.16;
  const castleY = height * 0.47;
  ctx.fillStyle = "#253d37";
  ctx.fillRect(castleX, castleY, width * 0.11, height * 0.1);
  for (const tower of [0, 0.045, 0.09]) {
    ctx.fillRect(castleX + width * tower, castleY - height * 0.06, width * 0.025, height * 0.12);
    ctx.fillStyle = palette.cream;
    ctx.fillRect(castleX + width * (tower + 0.009), castleY - height * 0.033, width * 0.006, height * 0.016);
    ctx.fillStyle = "#253d37";
  }
  for (let index = 0; index < 16; index += 1) {
    const x = (index * 0.073 + 0.04) * width;
    const y = height * (0.12 + (((index * 37) % 100) / 100) * 0.34) + Math.sin(beat * 1.5 + index) * height * 0.005;
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = Math.max(1, width * 0.0015);
    ctx.beginPath();
    ctx.arc(x, y, width * 0.012, Math.PI * 1.12, Math.PI * 1.88);
    ctx.arc(x + width * 0.024, y, width * 0.012, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.1;
  paper(ctx, width, height);
  ctx.globalAlpha = 1;
}

export function drawScenery(canvas, { time = 0, beat = 0, scene = "pub", playing = false } = {}) {
  const { width, height, dpr } = resize(canvas);
  const ctx = canvas.getContext("2d");
  let previous = cache.get(canvas);
  if (previous?.scene !== scene) {
    const layer = document.createElement("canvas");
    layer.width = width;
    layer.height = height;
    const paint = layer.getContext("2d");
    paint.scale(dpr, dpr);
    if (scene === "hills") hills(paint, width / dpr, height / dpr, 0);
    else pub(paint, width / dpr, height / dpr);
    previous = { scene, layer };
    cache.set(canvas, previous);
  }
  ctx.drawImage(previous.layer, 0, 0);
  if (scene !== "hills") {
    for (let i = 0; i < 68; i++) {
      const x = width * ((i * 0.61803 + 0.02 * Math.sin(time * 0.6 + i) + 1) % 1);
      const y = height * ((i * 0.236 - ((time * 0.024) % 1) + 1) % 1);
      ctx.fillStyle = "rgba(255,220,158," + (0.23 + 0.2 * Math.sin(i + time * 2)) + ")";
      ctx.beginPath();
      ctx.arc(x, y, dpr * (0.7 + (i % 4) * 0.34), 0, 2 * Math.PI);
      ctx.fill();
    }
  }
}
