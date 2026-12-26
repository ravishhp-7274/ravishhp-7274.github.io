/* Draws the picture on each project tile. Everything is drawn in code, no image files. */
const COLORS = { chromate: "#d9cc4a", sky: "#8fc3df", oxide: "#d4543a", metal: "#dbe2e1" };
const DARK = "#07161c";

const ART = {
  ticket(c) {
    c.fillRect(-150, -88, 300, 176);
    c.globalCompositeOperation = "destination-out";
    for (const x of [-150, 150]) { c.beginPath(); c.arc(x, 0, 30, 0, 7); c.fill(); }
    c.fillRect(-92, -42, 130, 18); c.fillRect(-92, -8, 184, 18); c.fillRect(-92, 26, 90, 18);
  },
  waves(c) {
    c.lineWidth = 16;
    for (const x of [-120, 120]) {
      c.beginPath(); c.arc(x, 40, 14, 0, 7); c.fill();
      for (const r of [52, 92, 132]) { c.beginPath(); c.arc(x, 40, r, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }
    }
  },
  target(c) {
    c.lineWidth = 14;
    for (const r of [112, 70]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
    c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fill();
    c.beginPath(); c.moveTo(-230, 100); c.lineTo(-90, 100); c.lineTo(-90, 0); c.lineTo(0, 0); c.stroke();
  },
  checks(c) {
    c.lineWidth = 13;
    for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) {
      const X = -186 + x * 100, Y = -112 + y * 78;
      if (x === 3 && y === 2) { c.strokeRect(X + 6, Y + 6, 58, 48); continue; }
      c.beginPath(); c.moveTo(X + 6, Y + 30); c.lineTo(X + 26, Y + 50); c.lineTo(X + 66, Y + 6); c.stroke();
    }
  },
  sheets(c) {
    c.lineWidth = 12;
    for (const [x, y] of [[40, -112], [0, -82]]) c.strokeRect(-120 + x, y, 170, 190);
    c.clearRect(-166, -58, 182, 202); c.fillRect(-160, -52, 170, 190);
    c.globalCompositeOperation = "destination-out";
    for (const y of [-16, 18, 52, 86]) c.fillRect(-134, y, 118, 13);
  },
  steps(c) { for (let i = 0; i < 5; i++) c.fillRect(-190 + i * 78, 90 - i * 46, 66, 24 + i * 46); },
  print(c) {
    c.lineWidth = 13; c.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const r = 22 + i * 25;
      c.beginPath(); c.arc(0, 0, r, Math.PI * (1 - .03 * i), Math.PI * (2 + .05 * i)); c.lineTo(r - i * 3, 50 + i * 14); c.stroke();
    }
  },
  blocks(c) {
    const h = [3, 1, 2, 1, 3, 1];
    h.forEach((n, i) => { for (let k = 0; k < 4; k++) { c.globalAlpha = k < n ? 1 : .22; c.fillRect(-196 + i * 67, 72 - k * 52, 56, 42); } });
  },
  shield(c) {
    c.beginPath(); c.moveTo(0, -130); c.quadraticCurveTo(60, -96, 116, -94); c.quadraticCurveTo(122, 70, 0, 138);
    c.quadraticCurveTo(-122, 70, -116, -94); c.quadraticCurveTo(-60, -96, 0, -130); c.fill();
    c.globalCompositeOperation = "destination-out"; c.lineWidth = 20;
    c.beginPath(); c.moveTo(-50, 0); c.lineTo(-12, 40); c.lineTo(56, -42); c.stroke();
  },
  gate(c) {
    c.lineWidth = 18;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 90, -110); c.lineTo(s * 150, -110); c.lineTo(s * 150, 110); c.lineTo(s * 90, 110); c.stroke(); }
    c.fillRect(-16, -110, 32, 80); c.fillRect(-16, 30, 32, 80);
    c.beginPath(); c.arc(0, 0, 18, 0, 7); c.fill();
  },
  book(c) {
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(s * 6, -40); c.quadraticCurveTo(s * 80, -84, s * 176, -52); c.lineTo(s * 176, 98);
      c.quadraticCurveTo(s * 80, 66, s * 6, 110); c.closePath(); c.fill();
    }
    c.beginPath(); c.moveTo(0, -62); c.bezierCurveTo(-56, -98, -36, -144, 0, -118); c.bezierCurveTo(36, -144, 56, -98, 0, -62); c.fill();
  }
};

function drawArt(canvas, project) {
  const c = canvas.getContext("2d"), w = canvas.width, h = canvas.height;
  const layer = document.createElement("canvas"); layer.width = w; layer.height = h;
  const l = layer.getContext("2d"), k = Math.min(w / 640, h / 380);
  l.translate(w / 2, h / 2); l.scale(k, k); l.fillStyle = l.strokeStyle = DARK;
  (ART[project.art] || ART.blocks)(l);
  c.fillStyle = COLORS[project.color] || COLORS.metal; c.fillRect(0, 0, w, h);
  c.drawImage(layer, 0, 0);
}
