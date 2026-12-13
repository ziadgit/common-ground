export const cases = [
  {
    id: "checkout",
    name: "Checkout link",
    sharedLine: "Keep checkout working.",
    originalBrief:
      "Our coding agent drafts a fix for a broken checkout link and a regression test for developer review. A developer decides whether to ship.",
    technicalHeadline: "Broken link. Patch + test ready for review.",
    humanHeadline: "A broken link shouldn't cost Maya a sale.",
  },
  {
    id: "appointment",
    name: "Appointment email",
    sharedLine: "Keep appointments on track.",
    originalBrief:
      "Our coding agent drafts a fix for a missing appointment confirmation email and a test for developer review. A developer decides whether to ship.",
    technicalHeadline: "Missing email. Fix + test ready for review.",
    humanHeadline: "A missed email can leave a bike stand empty.",
  },
];
export type Campaign = (typeof cases)[number];
export const ink = "#151510",
  orange = "#ff5116",
  paper = "#fff1d6";
export function proof(data: Campaign, human: boolean,swap=false) {
  const canvas = document.createElement("canvas");
  canvas.width = 2400;
  canvas.height = 1080;
  const c = canvas.getContext("2d")!;
  c.scale(2, 2);
  const rect = (x: number, y: number, w: number, h: number, color = ink) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  function path(d: string, color = ink, width = 0) {
    const p = new Path2D(d);
    if (width) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke(p);
    } else {
      c.fillStyle = color;
      c.fill(p);
    }
  }
  function dot(x: number, y: number, r: number, color = ink) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  function label(str: string, x: number, y: number, font: string, color = ink) {
    c.font = font;
    c.fillStyle = color;
    c.fillText(str, x, y);
  }
  rect(0, 0, 1200, 540, paper);
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(64, 46);
    c.rotate((Math.PI / 2) * i);
    path("M0 0L-22 -1L-22 -22L0 -12Z", orange);
    c.restore();
  }
  label("Patchwork", 99, 60, "bold 38px Arial");
  c.textAlign = "right";
  label(data.sharedLine, 1158, 59, "bold 32px Arial");
  c.textAlign = "left";
  rect(42, 88, 1116, 3);
  const bike = data.id === "appointment",
    cake = data.id === "pickup";
  const copy = (human ? data.humanHeadline : data.technicalHeadline).trim();
  let lines: string[] = [],
    size = 111;
  for (; size >= 48; size--) {
    c.font = size + "px Anton";
    lines = [""];
    for (const word of copy.split(/\s+/)) {
      const last = lines.length - 1,
        s = (lines[last] + " " + word).trim();
      if (lines[last] && c.measureText(s).width > 645) lines.push(word);
      else lines[last] = s;
    }
    if (
      lines.length * size * 1.13 < 394 &&
      lines.every((l) => c.measureText(l).width <= 645)
    )
      break;
  }
  const overflow = size < 48 || !copy || copy.length > 55;
  const alpha=document.createElement('canvas')
  alpha.width=2400;alpha.height=1080
  const ctx=alpha.getContext('2d')!
  ctx.scale(2,2)
  ctx.fillStyle=ink
  ctx.font=size+'px Anton'
  lines.forEach((line,i)=>ctx.fillText(line,swap?514:40,316+(i-(lines.length-1)/2)*size*1.13+size*.43))
  const pixels=ctx.getImageData(0,0,2400,1080).data
  const columns=new Uint32Array(2400)
  for(let a=3;a<pixels.length;a+=4)if(pixels[a])columns[(a-3)/4%2400]+=pixels[a]
  c.save()
  c.beginPath()
  c.rect(swap?510:32,100,650,428)
  c.clip()
  c.drawImage(alpha,0,0,1200,540)
  c.restore()
  if(swap){
    c.beginPath();c.rect(0,94,500,446);c.clip()
    c.translate(-675,0);c.scale(.983,1)
  }
  c.lineCap = "round";
  c.lineJoin = "round";
  path(
    "M1210 425 C1110 510 1120 300 1005 395S730 555 728 421Q725 357 796 340",
    orange,
    9,
  );
  if (!human) {
    c.save();
    c.translate(931, 273);
    c.rotate(-0.64);
    if (!bike && !cake) {
      for (let i = 0; i < 2; i++) {
        path(
          "M-19 -37 Q-36 -68 -79 -68H-146A68 68 0 0 0 -146 68H-79Q-36 68 -19 37",
          ink,
          42,
        );
        c.rotate(Math.PI);
      }
      for (let i = -1; i <= 1; i++) {
        path("M" + i * 30 + " -102l" + i * 18 + " -42", ink, 10);
      }
    } else {
      rect(-167, -109, 334, 218);
      rect(-149, -91, 298, 182, paper);
      path("M-153 -95L0 21L153 -95M-151 95L-44 -10M151 95L44 -10", ink, 16);
    }
    c.restore();
    path("M831 255L910 333L1083 151", orange, 40);
    c.save();
    c.translate(855, 407);
    c.rotate(-0.055);
    rect(0, 0, 308, 86);
    label(
      cake
        ? "- notify(false)"
        : bike
          ? "- skipConfirmation()"
          : '- href="/chekout"',
      15,
      34,
      "bold 22px monospace",
      "#ff8f66",
    );
    label(
      cake
        ? "+ notify(true)"
        : bike
          ? "+ sendConfirmation()"
          : '+ href="/checkout"',
      15,
      65,
      "bold 22px monospace",
      paper,
    );
    c.restore();
  } else {
    // Portrait and apron
    dot(1017, 195, 68);
    dot(1083, 172, 47);
    path(
      "M980 209L1057 187L1065 271Q1172 282 1187 540H866L896 328Q917 282 985 270Z",
    );
    path(
      "M963 180Q1004 181 1021 149L1044 206Q1067 179 1062 211Q1059 223 1045 224L1051 274L1009 306L980 273L991 250Q960 252 963 224L949 222Z",
      paper,
    );
    dot(980, 202, 4);
    path("M966 234Q979 237 985 228", ink, 3);
    path("M957 283L944 353H1077L1071 277M1013 354V512", paper, 6);
    if (cake) {
      path(
        "M947 163Q896 124 951 117Q974 89 1000 119Q1069 93 1064 149L1060 175L951 181Z",
        orange,
      );
      rect(715, 250, 240, 132, orange);
      rect(707, 373, 260, 13);
      for (let i = 0; i < 7; i++) {
        dot(732 + i * 34, 250, 17);
        dot(732 + i * 34, 260, 11, paper);
      }
      for (let i = 0; i < 4; i++) {
        rect(750 + i * 57, 194, 9, 49);
        dot(754 + i * 57, 174, 11, orange);
      }
      rect(723, 320, 222, 10, paper);
    } else if (bike) {
      path("M931 180Q940 113 1015 114Q1060 121 1071 162L902 193Z", orange);
      dot(854, 449, 139);
      dot(854, 449, 120, paper);
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        path("M854 449l" + Math.sin(a) * 124 + " " + Math.cos(a) * 124, ink, 3);
      }
      path("M854 449L929 269H859M916 303L1100 470", orange, 18);
    } else {
      path("M736 247L951 262L899 520Z", orange);
      path(
        "M809 335Q704 318 707 194Q759 228 809 335M862 306Q856 186 937 168Q946 253 862 306",
      );
      for (const [x, y, r] of [
        [823, 175, 53],
        [760, 225, 44],
        [890, 237, 54],
        [817, 273, 46],
      ]) {
        for (let i = 0; i < 10; i++)
          dot(
            x + r * 0.7 * Math.cos(i * 0.628),
            y + r * 0.7 * Math.sin(i * 0.628),
            r * 0.42,
            orange,
          );
        dot(x, y, r * 0.44);
      }
    }
    path("M1094 337L1044 413L912 383L894 440L1083 487L1150 400", paper, 6);
    path(
      "M917 383L856 352Q837 349 849 369L863 381L799 373Q775 383 803 408L890 443Z",
    );
    path("M818 392L864 403M826 409L859 419", paper, 3);
    c.save();
    c.translate(700, 391);
    c.rotate(-0.14);
    rect(0, 0, 130, 129);
    rect(5, 5, 120, 119, paper);
    label(bike ? "BOOKING" : "ORDER", 14, 33, "bold 21px monospace");
    rect(15, 45, 98, 4);
    rect(15, 56, 66, 4);
    path("M36 88L57 108L94 72", orange, 10);
    c.restore();
  }
  return { canvas, overflow,columns };
}
