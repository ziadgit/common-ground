import {postWidth,postX} from "./sightline";
import { city } from "./city";
import type { Campaign } from "./poster";

export function sheet(
  data: Campaign,
  revision: string,
  plates: { canvas: HTMLCanvasElement }[],
  signed: string,
  render: (angle: number) => HTMLCanvasElement,
  angle: number,
  inspection=false,
) {
  const out = document.createElement("canvas");
  out.width = 2480;
  const ctx = out.getContext("2d")!;
  ctx.font = "40px Arial";
  const lines = [""];
  for (const word of data.originalBrief.split(/\s+/)) {
    const index = lines.length - 1,
      next = (lines[index] + " " + word).trim();
    if (ctx.measureText(next).width > 2240) lines.push(word);
    else lines[index] = next;
  }
  const start = 410 + lines.length * 56;
  out.height = start + 2160;
  ctx.fillStyle = "#15171d";
  ctx.fillRect(0, 0, out.width, out.height);
  function label(
    text: string,
    y: number,
    font = "40px Arial",
    x = 96,
    color = "#fff4e5",
  ) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y, 2270);
  }
  label(
    "COMMON GROUND     /     CONCEPT REVIEW     /     " + revision,
    118,
    "bold 35px monospace",
    96,
    "#ff7944",
  );
  label((data.brand||"Patchwork")+"   /   " + data.sharedLine, 250, "bold 90px Arial");
  lines.forEach((s, i) => label(s, 355 + 56 * i));
  const street = document.createElement("canvas");
  street.style.cssText = "width:1200px;height:720px;position:fixed;top:-2000px";
  document.body.append(street);
  try {
    plates.forEach(({ canvas }, i) => {
      const x = 96 + 1164 * i,
        a = i ? 45 : -45;
      label(
        i ? "02   EVERYDAY   /   +45°" : "01   DEVELOPER   /   −45°",
        start,
        "bold 36px monospace",
        x,
      );
      ctx.drawImage(canvas, x, start + 48, 1124, 506);
      city(street, a);
      const y = start + 610;
      ctx.drawImage(street, x, y, 1124, 675);
      ctx.fillStyle = "#111722";
      ctx.fillRect(x + 157, y + 76, 810, 372);
      ctx.drawImage(render(a), x + 162, y + 81, 800, 360);
      if(inspection){
        ctx.fillStyle='#162338'
        ctx.fillRect(x+162+800*(postX(a)-postWidth/2),y+144,800*postWidth,435)
      }
    });
  } finally {
    street.remove();
    render(angle);
  }
  label(
    document.querySelector(".fallback")
      ? "Illustrative angle preview"
      : "Simulated installation   /   48 ridges",
    start + 1375,
  );
  label(inspection?"PROOF CHECKS   /   BOTH ENDPOINT HEADLINES CLEAR":"PROOF CHECKS", start + 1550, "bold 35px monospace", 96, "#ff7944");
  label(
    "Headline fit checked    /    Developer " +
      data.technicalHeadline.length +
      " of 55    /    Everyday " +
      data.humanHeadline.length +
      " of 55",
    start + 1635,
  );
  label("Approved locally   /   " + signed, start + 1730);
  label(
    "Fictional illustration. This approval covers the creative only.",
    start + 1890,
  );
  label(data.brand?"Review your messages at the intended site before printing.":"A developer decides whether to ship the proposed fix.", start + 1960);
  const a = document.createElement("a");
  a.download = "Review-" + revision + ".png";
  a.href = out.toDataURL();
  a.click();
}
