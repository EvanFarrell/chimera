const colors = {
  ink: "#143d38",
  paper: "#fff3d1",
  gold: "#efb449",
  orange: "#ef774b",
  emerald: "#167660",
  leaf: "#2d9c66",
  night: "#082e31",
  coral: "#e85e55",
};

const singers = [
  { x: 0.5, scale: 1.08, skin: "#e8a472", hair: "#b94c2d", jacket: "#167660", vest: "#efb449", hat: "top", tilt: 0 },
  { x: 0.245, scale: 0.84, skin: "#d98f63", hair: "#552f22", jacket: "#ef774b", vest: "#fff3d1", hat: "tam", tilt: -1 },
  { x: 0.755, scale: 0.86, skin: "#f0b37e", hair: "#e4b048", jacket: "#1b5b73", vest: "#efb449", hat: "bowler", tilt: 1 },
];

function path(context, commands) {
  context.beginPath();
  for (const command of commands) {
    if (command[0] === "M") context.moveTo(command[1], command[2]);
    if (command[0] === "L") context.lineTo(command[1], command[2]);
    if (command[0] === "C") context.bezierCurveTo(command[1], command[2], command[3], command[4], command[5], command[6]);
    if (command[0] === "Q") context.quadraticCurveTo(command[1], command[2], command[3], command[4]);
    if (command[0] === "Z") context.closePath();
  }
}

function fillPath(context, commands, fill, stroke = colors.ink, width = 2) {
  path(context, commands);
  context.fillStyle = fill;
  context.fill();
  if (stroke) {
    context.strokeStyle = stroke;
    context.lineWidth = width;
    context.stroke();
  }
}

function ellipse(context, x, y, rx, ry, fill, stroke = colors.ink, width = 2) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  context.fillStyle = fill;
  context.fill();
  if (stroke) {
    context.strokeStyle = stroke;
    context.lineWidth = width;
    context.stroke();
  }
}

function line(context, x1, y1, x2, y2, stroke, width = 2) {
  context.beginPath();
  context.moveTo(x1, y1);
  context.lineTo(x2, y2);
  context.strokeStyle = stroke;
  context.lineWidth = width;
  context.stroke();
}

function shamrock(context, x, y, size, fill) {
  context.save();
  context.translate(x, y);
  for (let leaf = 0; leaf < 3; leaf += 1) {
    context.save();
    context.rotate((leaf * Math.PI * 2) / 3);
    ellipse(context, 0, -size * 0.36, size * 0.27, size * 0.38, fill, null);
    context.restore();
  }
  line(context, 0, size * 0.1, size * 0.1, size * 0.72, fill, Math.max(1, size * 0.1));
  context.restore();
}

function hat(context, kind, size) {
  const dark = colors.night;
  if (kind === "top") {
    fillPath(
      context,
      [
        ["M", -size * 0.58, 0],
        ["L", -size * 0.43, -size * 1.1],
        ["Q", 0, -size * 1.28, size * 0.43, -size * 1.1],
        ["L", size * 0.58, 0],
        ["Z"],
      ],
      colors.emerald,
      dark,
      3,
    );
    fillPath(
      context,
      [
        ["M", -size * 0.68, -size * 0.24],
        ["Q", 0, -size * 0.02, size * 0.68, -size * 0.24],
        ["L", size * 0.65, size * 0.02],
        ["Q", 0, size * 0.26, -size * 0.65, size * 0.02],
        ["Z"],
      ],
      dark,
      dark,
      2,
    );
    fillPath(
      context,
      [
        ["M", -size * 0.49, -size * 0.42],
        ["Q", 0, -size * 0.27, size * 0.49, -size * 0.42],
        ["L", size * 0.47, -size * 0.2],
        ["Q", 0, -size * 0.05, -size * 0.47, -size * 0.2],
        ["Z"],
      ],
      colors.gold,
      dark,
      1.5,
    );
    shamrock(context, 0, -size * 0.68, size * 0.24, colors.paper);
  } else if (kind === "tam") {
    ellipse(context, 0, -size * 0.34, size * 0.72, size * 0.42, colors.coral, dark, 3);
    fillPath(
      context,
      [
        ["M", -size * 0.76, -size * 0.22],
        ["Q", 0, -size * 0.03, size * 0.76, -size * 0.22],
        ["L", size * 0.7, size * 0.04],
        ["Q", 0, size * 0.21, -size * 0.7, size * 0.04],
        ["Z"],
      ],
      colors.gold,
      dark,
      2,
    );
    ellipse(context, size * 0.42, -size * 0.57, size * 0.13, size * 0.13, colors.paper, dark, 1.5);
    shamrock(context, -size * 0.18, -size * 0.4, size * 0.17, colors.emerald);
  } else {
    ellipse(context, 0, -size * 0.32, size * 0.69, size * 0.41, colors.gold, dark, 3);
    fillPath(
      context,
      [
        ["M", -size * 0.56, -size * 0.32],
        ["Q", 0, -size * 0.72, size * 0.56, -size * 0.32],
        ["L", size * 0.48, size * 0.04],
        ["Q", 0, size * 0.21, -size * 0.48, size * 0.04],
        ["Z"],
      ],
      colors.emerald,
      dark,
      2,
    );
    fillPath(
      context,
      [
        ["M", -size * 0.78, -size * 0.04],
        ["Q", 0, size * 0.15, size * 0.78, -size * 0.04],
        ["Q", 0, size * 0.34, -size * 0.78, -size * 0.04],
        ["Z"],
      ],
      colors.night,
      dark,
      2,
    );
    shamrock(context, 0, -size * 0.34, size * 0.14, colors.paper);
  }
}

function note(context, x, y, scale, color, phase) {
  context.save();
  context.translate(x, y + Math.sin(phase) * 5);
  context.rotate(Math.sin(phase * 1.7) * 0.12);
  ellipse(context, 0, 0, scale * 0.3, scale * 0.21, color, null);
  line(context, scale * 0.23, 0, scale * 0.23, -scale * 1.2, color, scale * 0.12);
  context.beginPath();
  context.moveTo(scale * 0.23, -scale * 1.2);
  context.quadraticCurveTo(scale * 0.75, -scale * 1.04, scale * 0.68, -scale * 0.74);
  context.strokeStyle = color;
  context.lineWidth = scale * 0.1;
  context.stroke();
  context.restore();
}

let portraits, loading, wire;
function face(context, singer, loudness, beat, time, scale) {
  if (portraits && wire) {
    context.save();
    if (singer.tilt === 1) context.scale(-1, 1);
    ellipse(context, 0, 0, scale * 0.75, scale * 1.05, "#041414", null);
    context.globalCompositeOperation = "screen";
    context.drawImage(
      portraits[singer.tilt ? 1 : 0][Math.round(loudness * 8)],
      -1.32 * scale,
      -1.18 * scale,
      2.64 * scale,
      2.64 * scale,
    );
    context.restore();
    context.save();
    context.translate(0, -scale * 0.92);
    hat(context, singer.hat, scale * 1.02);
    context.restore();
    return;
  }
  const skinGradient = context.createRadialGradient(
    -scale * 0.23,
    -scale * 0.42,
    scale * 0.03,
    0,
    -scale * 0.12,
    scale * 1.08,
  );
  skinGradient.addColorStop(0, "#ffe0a1");
  skinGradient.addColorStop(0.58, singer.skin);
  skinGradient.addColorStop(1, "#c86f4e");
  fillPath(
    context,
    [
      ["M", 0, -scale * 1.18],
      ["C", scale * 0.8, -scale * 1.14, scale * 0.86, -scale * 0.32, scale * 0.72, scale * 0.35],
      ["C", scale * 0.61, scale * 0.86, scale * 0.24, scale * 1.1, 0, scale * 1.15],
      ["C", -scale * 0.52, scale * 1.03, -scale * 0.77, scale * 0.58, -scale * 0.78, -scale * 0.2],
      ["C", -scale * 0.76, -scale * 0.83, -scale * 0.39, -scale * 1.17, 0, -scale * 1.18],
      ["Z"],
    ],
    skinGradient,
    colors.ink,
    scale * 0.055,
  );
  ellipse(context, -scale * 0.78, scale * 0.05, scale * 0.16, scale * 0.23, singer.skin, colors.ink, scale * 0.035);
  ellipse(context, scale * 0.75, scale * 0.05, scale * 0.15, scale * 0.22, singer.skin, colors.ink, scale * 0.035);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      ellipse(
        context,
        side * scale * (0.66 - i * 0.065),
        scale * (-0.46 - i * 0.123),
        scale * 0.105,
        scale * 0.143,
        singer.hair,
        null,
      );
    ellipse(context, side * scale * 0.46, scale * 0.22, scale * 0.115, scale * 0.061, "#d46b51", null);
  }
  const browY = -scale * 0.34 - Math.min(0.12, loudness * 0.13) * scale;
  fillPath(
    context,
    [
      ["M", -scale * 0.55, browY],
      ["Q", -scale * 0.3, browY - scale * 0.15, -scale * 0.04, browY - scale * 0.03],
    ],
    singer.hair,
    colors.ink,
    scale * 0.036,
  );
  fillPath(
    context,
    [
      ["M", scale * 0.08, browY - scale * 0.02],
      ["Q", scale * 0.35, browY - scale * 0.16, scale * 0.6, browY],
    ],
    singer.hair,
    colors.ink,
    scale * 0.036,
  );
  const blink = Math.abs(Math.sin(time * 1.13 + singer.tilt * 4)) > 0.985;
  for (const eye of [-1, 1]) {
    const ex = eye * scale * 0.31;
    if (blink) {
      line(context, ex - scale * 0.14, -scale * 0.19, ex + scale * 0.14, -scale * 0.19, colors.ink, scale * 0.035);
    } else {
      ellipse(context, ex, -scale * 0.19, scale * 0.16, scale * 0.105, colors.paper, colors.ink, scale * 0.032);
      ellipse(context, ex + eye * scale * 0.014, -scale * 0.19, scale * 0.06, scale * 0.068, colors.night, null);
      ellipse(context, ex - scale * 0.02, -scale * 0.214, scale * 0.017, scale * 0.021, "#ffffff", null);
    }
  }
  fillPath(
    context,
    [
      ["M", 0, -scale * 0.17],
      ["L", -scale * 0.12, scale * 0.25],
      ["Q", 0, scale * 0.34, scale * 0.14, scale * 0.24],
    ],
    "#c47658",
    colors.ink,
    scale * 0.028,
  );
  line(context, -scale * 0.15, scale * 0.39, scale * 0.16, scale * 0.39, "#9f4739", scale * 0.036);
  const open = 0.012 + loudness * 0.42 + Math.max(0, Math.sin(beat * Math.PI * 2)) * 0.035;
  fillPath(
    context,
    [
      ["M", -scale * 0.42, scale * 0.54],
      ["Q", 0, scale * (0.45 - open * 0.18), scale * 0.43, scale * 0.54],
      ["Q", scale * 0.12, scale * (0.54 + open), 0, scale * (0.56 + open)],
      ["Q", -scale * 0.17, scale * (0.55 + open), -scale * 0.42, scale * 0.54],
      ["Z"],
    ],
    colors.night,
    colors.ink,
    scale * 0.04,
  );
  if (open > 0.16) {
    fillPath(
      context,
      [
        ["M", -scale * 0.27, scale * 0.54],
        ["Q", 0, scale * 0.5, scale * 0.27, scale * 0.54],
        ["L", scale * 0.18, scale * 0.62],
        ["Q", 0, scale * 0.65, -scale * 0.18, scale * 0.62],
        ["Z"],
      ],
      colors.paper,
      null,
    );
  }
  context.save();
  context.globalAlpha = 0.13;
  for (let arc = 0; arc < 3; arc += 1) {
    context.beginPath();
    context.ellipse(0, scale * 0.68, scale * (0.25 + arc * 0.14), scale * 0.15, 0, Math.PI * 1.06, Math.PI * 1.94);
    context.strokeStyle = colors.paper;
    context.lineWidth = scale * 0.025;
    context.stroke();
  }
  context.restore();
  context.save();
  context.translate(0, -scale * 1.04);
  context.rotate(singer.tilt * 0.15 - 0.08);
  hat(context, singer.hat, scale * 1.05);
  context.restore();
}

function singer(context, config, index, state, width, height) {
  const level = Math.max(0, Math.min(1, state.levels?.[index] ?? (index === 0 ? 0.55 : 0.25)));
  const base = Math.min(width / (wire ? 4.55 : 4.1), height / 3.94) * config.scale;
  const downbeat = Math.pow((Math.sin(state.beat * Math.PI * 2) + 1) * 0.5, 7);
  const bob = state.playing ? Math.sin(state.beat * Math.PI * 2 + index * 1.7) * base * 0.055 + downbeat * base * 0.035 : 0;
  const x = width * config.x;
  const y = Math.max(height * 0.686, height - base * 2.02) + bob;
  context.save();
  context.translate(x, y);
  context.rotate((Math.sin(state.time * 2.2 + index * 2) * 0.038 + config.tilt * 0.017) * (state.playing ? 1 : 0.25));
  const shoulder = base * 0.95;
  const jacket = context.createLinearGradient(-shoulder, 0, shoulder, base * 2.2);
  jacket.addColorStop(0, config.jacket);
  jacket.addColorStop(0.55, colors.night);
  jacket.addColorStop(1, config.jacket);
  fillPath(
    context,
    [
      ["M", -shoulder, base * 1.55],
      ["Q", -shoulder * 0.9, base * 0.42, -base * 0.42, base * 0.26],
      ["Q", 0, base * 0.08, base * 0.42, base * 0.26],
      ["Q", shoulder * 0.9, base * 0.42, shoulder, base * 1.55],
      ["L", shoulder, base * 2.1],
      ["L", -shoulder, base * 2.1],
      ["Z"],
    ],
    jacket,
    colors.ink,
    base * 0.052,
  );
  fillPath(
    context,
    [
      ["M", -base * 0.35, base * 0.34],
      ["L", 0, base * 0.57],
      ["L", base * 0.35, base * 0.34],
      ["L", base * 0.45, base * 1.6],
      ["Q", 0, base * 1.78, -base * 0.45, base * 1.6],
      ["Z"],
    ],
    config.vest,
    colors.ink,
    base * 0.035,
  );
  for (let button = 0; button < 3; button += 1)
    ellipse(context, 0, base * (0.75 + button * 0.25), base * 0.045, base * 0.045, colors.gold, colors.ink, base * 0.018);
  const armLift = state.playing ? Math.sin(state.beat * Math.PI + index * 1.2) * base * 0.24 : 0;
  line(context, -shoulder * 0.7, base * 0.7, -shoulder * 1.08, base * (1.3 - armLift / base), config.jacket, base * 0.21);
  line(context, shoulder * 0.7, base * 0.7, shoulder * 1.08, base * (1.3 + armLift / base), config.jacket, base * 0.21);
  ellipse(
    context,
    -shoulder * 1.1,
    base * (1.31 - armLift / base),
    base * 0.13,
    base * 0.16,
    config.skin,
    colors.ink,
    base * 0.027,
  );
  ellipse(
    context,
    shoulder * 1.1,
    base * (1.31 + armLift / base),
    base * 0.13,
    base * 0.16,
    config.skin,
    colors.ink,
    base * 0.027,
  );
  fillPath(
    context,
    [
      ["M", -base * 0.31, base * 0.37],
      ["L", -base * 0.2, -base * 0.22],
      ["Q", 0, -base * 0.38, base * 0.2, -base * 0.22],
      ["L", base * 0.31, base * 0.37],
      ["Z"],
    ],
    config.skin,
    colors.ink,
    base * 0.035,
  );
  context.save();
  for (const side of [-1, 1])
    fillPath(
      context,
      [["M", 0, base * 0.45], ["L", side * base * 0.25, base * 0.34], ["L", side * base * 0.24, base * 0.6], ["Z"]],
      config.hair,
      colors.ink,
      base * 0.025,
    );
  ellipse(context, 0, base * 0.46, base * 0.07, base * 0.075, config.vest, colors.ink, base * 0.022);
  context.translate(0, -base * 0.57);
  face(context, config, level, state.beat, state.time, base * 0.72);
  context.restore();
  if (state.playing && (index === 0 || level > 0.34)) {
    const notes = index === 0 ? 3 : 1;
    for (let n = 0; n < notes; n += 1)
      note(
        context,
        (n - (notes - 1) / 2) * base * 0.6,
        -base * (1.96 + n * 0.13),
        base * 0.16,
        n % 2 ? colors.orange : colors.gold,
        state.time * 2 + n + index * 3,
      );
  }
  context.restore();
}

export async function createCast(canvas) {
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) throw new Error("The cast needs a 2D canvas context");
  let pixelWidth = 0;
  let pixelHeight = 0;
  return ({ time = 0, beat = 0, levels = [0.65, 0.28, 0.28], scene = "pub", playing = false } = {}) => {
    wire = scene === "wire";
    if (wire && !loading) {
      loading = import("./portraits.js")
        .then((m) => m.portraits())
        .then((images) => {
          portraits = images;
          canvas.dataset.faces = "ready";
        })
        .catch(
          () =>
            (document.getElementById("notice").textContent = "3D unavailable on this device. Showing illustrated faces."),
        );
    }
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const nextWidth = Math.max(1, Math.round(bounds.width * ratio));
    const nextHeight = Math.max(1, Math.round(bounds.height * ratio));
    if (nextWidth !== pixelWidth || nextHeight !== pixelHeight) {
      pixelWidth = nextWidth;
      pixelHeight = nextHeight;
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, bounds.width, bounds.height);
    const state = { time, beat, levels, scene, playing };
    if (scene === "hills") {
      context.globalAlpha = 0.34;
      for (let star = 0; star < 12; star += 1) {
        const x = bounds.width * (0.06 + ((star * 0.271) % 0.88));
        const y = bounds.height * (0.08 + ((star * 0.173) % 0.31));
        ellipse(context, x, y, 1.6, 1.6, colors.gold, null);
      }
      context.globalAlpha = 1;
    }
    singers.forEach((config, index) => singer(context, config, index, state, bounds.width, bounds.height));
  };
}
