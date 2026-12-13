export function city(canvas: HTMLCanvasElement, angle: number) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    a = angle / 45;
  const d = Math.min(2, devicePixelRatio);
  canvas.width = w * d;
  canvas.height = h * d;
  const c = canvas.getContext("2d")!;
  c.scale(d, d);
  let seed = 623;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const rect = (
    x: number,
    y: number,
    W: number,
    H: number,
    color: string | CanvasGradient,
  ) => {
    c.fillStyle = color;
    c.fillRect(x, y, W, H);
  };
  function line(
    x: number,
    y: number,
    X: number,
    Y: number,
    color: string,
    width = 1,
  ) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.stroke();
  }
  function glow(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    rect(x - r, y - r, r * 2, r * 2, g);
  }
  const horizon = h * 0.77;
  const sky = c.createLinearGradient(0, 0, 0, horizon);
  ["#192f55", "#435f89", "#8993ab", "#ffc79d"].forEach((color, i) =>
    sky.addColorStop(i / 3, color),
  );
  rect(0, 0, w, h, sky);
  glow(w * 0.82, h * 0.61, h * 0.62, "#ff967349");
  for (let l = 0; l < 4; l++) {
    c.save();
    c.translate(a * (l * 26 + 9), 0);
    const width = 25 + l * 25;
    for (let x = -300; x < w + 300; x += width) {
      const y =
        horizon -
        h * (0.12 + rnd() * 0.32) * (1 - l * 0.14) -
        Math.sin(x / 140) * 28;
      const wall = ["#687993", "#405876", "#233d5b", "#162c46"][l];
      rect(x, y, width + 1, horizon - y, wall);
      rect(x, y, width * 0.3, horizon - y, "#09192f52");
      rect(x + 8, y - 13, width * 0.36, 14, wall);
      rect(x + width * 0.23, y - rnd() * 42, 1, 43, wall);
      for (let u = x + 4; u < x + width - 6; u += 8 + l * 3)
        for (let v = y + 6; v < horizon; v += 11 + l * 4) {
          const lit = rnd() > 0.8;
          rect(
            u,
            v,
            4 + l,
            5 + l * 2,
            lit
              ? ["#f8d1a488", "#ffc48a99", "#ffba7ccc", "#ffdeac"][l]
              : "#0b182c55",
          );
          if (lit && l === 3) glow(u, v, 15, "#ff943f4a");
        }
    }
    c.restore();
  }
  // Storefronts, cornices and fire escapes
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side === 1 ? 0 : w, 0);
    c.scale(side, 1);
    const end = w * 0.14 + side * a * w * 0.045,
      y = h * (side === 1 ? 0.19 : 0.29);
    rect(0, y, end, horizon - y, "#112137");
    rect(end * 0.69, y, end * 0.31, horizon - y, "#243c54");
    for (let j = 0; j < 4; j++)
      rect(0, y - 6 + j * 5, end + 8 - j * 2, 4, j % 2 ? "#0a1426" : "#314962");
    for (let u = end - 32; u > -10; u -= 43) {
      for (let v = y + 30; v < horizon - 100; v += 62) {
        rect(u - 3, v - 3, 29, 43, "#070f20");
        rect(u, v, 23, 37, rnd() < 0.28 ? "#ecad73" : "#30445a");
        rect(u + 10, v, 3, 37, "#101928");
        rect(u, v + 12, 23, 4, "#101928");
        rect(u - 4, v + 38, 31, 3, "#405169");
      }
      rect(u - 8, horizon - 70, 35, 65, "#080e1c");
      rect(u - 6, horizon - 64, 31, 54, "#ce8052");
      for (let k = 0; k < 7; k++)
        rect(u - 6, horizon - 63 + k * 7, 31, 2, "#51291d66");
    }
    rect(0, horizon - 86, end + 5, 26, "#0a1425");
    rect(0, horizon - 64, end + 5, 3, "#ffbc7d");
    for (let v = y + 77; v < horizon - 83; v += 62) {
      line(0, v - 60, 64, v, "#091222", 4);
      rect(0, v, 78, 6, "#080f1d");
      rect(0, v - 22, 78, 2, "#080f1d");
      for (let x = 0; x < 80; x += 7) rect(x, v - 22, 2, 22, "#080f1d");
    }
    c.restore();
  }
  rect(0, horizon, w, h, "#1b283b");
  rect(0, horizon + 2, w, 5, "#5a6375");
  for (let x = -240; x < w + 240; x += 36) {
    const X = x + a * 44;
    for (let j = 0; j < 14; j++)
      rect(
        X + rnd() * 11,
        horizon + rnd() * h * 0.2,
        rnd() * 28,
        1,
        rnd() > 0.77 ? "#ffa87648" : "#64769155",
      );
  }
  for (let x = -500; x < w + 500; x += 72)
    line(x + a * 150, h * 0.82, 2 * x - w / 2 + a * 240, h, "#778092", 13);
  rect(0, h * 0.9, w, h * 0.1, "#101b2d");
  rect(0, h * 0.9, w, 4, "#596379");
  for (let x = -500; x < w + 500; x += 140)
    line(x + a * 200, h * 0.9, x * 1.3 - w * 0.15 + a * 280, h, "#060f20", 2);
  // Structural steel
  for (const s of [-1, 1]) {
    const x = w * 0.5 + s * Math.min(w * 0.235, h * 0.4);
    rect(x - 16, h * 0.4, 31, h * 0.51, "#0b1422");
    rect(x - 13, h * 0.4, 5, h * 0.51, "#384658");
    rect(x + 10, h * 0.4, 3, h * 0.51, "#596272");
    rect(x - 24, h * 0.88, 48, h * 0.034, "#080e18");
    line(x, h * 0.75, x + s * 96, h * 0.51, "#101928", 10);
    line(x, h * 0.76, x - s * 172, h * 0.51, "#0d1624", 11);
    glow(x, h * 0.89, 70, "#04081277");
  }
  for (let k = 0; k < 3; k++) {
    c.beginPath();
    c.moveTo(-10, h * 0.1 + k * 18);
    c.quadraticCurveTo(
      w * 0.38 + a * 120,
      h * 0.33 + k * 16,
      w + 10,
      k * 23 - 32,
    );
    c.strokeStyle = "#101a2d";
    c.lineWidth = k === 1 ? 2 : 1;
    c.stroke();
  }
  for (const side of [-1, 1]) {
    const x = (side === 1 ? 0.93 : 0.065) * w + a * w * 0.038,
      y = h * (side === 1 ? 0.37 : 0.43);
    rect(x - 5, y, 10, h * 0.94 - y, "#080f19");
    rect(x - 10, h * 0.79, 20, h * 0.15, "#0b111b");
    line(x, y, x - side * 42, y - 16, "#111925", 6);
    rect(x - side * 50 - 20, y - 21, 40, 10, "#101724");
    rect(x - side * 50 - 15, y - 12, 30, 4, "#ffedbf");
    glow(x - side * 50, y - 10, 86, "#ff9c4580");
    glow(x - side * 50, y - 10, 24, "#ffcd8eaa");
  }
  const shade = c.createLinearGradient(0, h * 0.67, 0, h);
  shade.addColorStop(0, "#04091400");
  shade.addColorStop(1, "#030612b0");
  rect(0, 0, w, h, shade);
}
