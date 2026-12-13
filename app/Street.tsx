import {postWidth,postX} from "./sightline";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { city } from "./city";
type Plate = { canvas: HTMLCanvasElement };
function renderBoard(
  el: HTMLDivElement,
  plates: Plate[],
  fallback: () => void,
) {
  const n = 48;
  const card=!!plates[1].canvas.dataset.postcard;
  let update = (next: Plate[]) => {
    plates = next;
  };
  let draw: (a: number) => void,
    dispose = () => {};
  try {
    if (location.search.includes("flat")) throw Error();
    const renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(2400, 1080, false);
    el.replaceChildren(renderer.domElement);
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-600, 600, 270, -270, 1, 5000);
    const textures = plates.map(({ canvas }) => {
      const t = new T.CanvasTexture(canvas);
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    });
    update = (next) => {
      textures.forEach((t, j) => {
        if (t.image !== next[j].canvas) {
          t.image = next[j].canvas;
          t.needsUpdate = true;
        }
      });
    };
    for (let side = 0; side < (card?2:3); side++) {
      const pos: number[] = [],
        uv: number[] = [];
      const pitch = 1200 / n;
      for (let i = 0; i < n; i++) {
        const x = i * pitch - 600,
          top = card||side === 2 ? 270 : 176,
          bottom = side === 2 ? 176 : -270;
        const vertices = [
          [x, 0],
          [x + pitch / 2, pitch / 2],
          [x + pitch, 0],
        ];
        const [l, r] =
          side === 2
            ? [
                [x, 0],
                [x + pitch, 0],
              ]
            : vertices.slice(side, side + 2);
        for (const [u, v] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 0],
          [1, 1],
          [0, 1],
        ]) {
          const point = u ? r : l,
            y = v ? top : bottom;
          pos.push(point[0], y, point[1]);
          uv.push((i + u) / n, (y + 270) / 540);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      scene.add(
        new T.Mesh(g, new T.MeshBasicMaterial({ map: textures[side % 2] })),
      );
    }
    draw = (a) => {
      const rad = (a * Math.PI) / 180;
      camera.position.set(2000 * Math.sin(rad), 0, 2000 * Math.cos(rad));
      camera.lookAt(0, 0, 0);
      camera.left = -600 * Math.cos(rad);
      camera.right = -camera.left;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    dispose = () => {
      textures.forEach((t) => t.dispose());
      scene.children.forEach((o) => {
        const m = o as T.Mesh<T.BufferGeometry, T.Material>;
        m.geometry.dispose();
        m.material.dispose();
      });
      renderer.dispose();
    };
  } catch {
    fallback();
    const canvas = document.createElement("canvas");
    canvas.width = 2400;
    canvas.height = 1080;
    el.replaceChildren(canvas);
    const ctx = canvas.getContext("2d")!;
    draw = (a) => {
      const top=card?0:188, height=1080-top
      const split = Math.round(25 * (1 - Math.tan((a * Math.PI) / 180)));
      ctx.drawImage(plates[0].canvas, 0, 0);
      for (let x = 0; x < 2400; x += 50) {
        if (split)
          ctx.drawImage(plates[0].canvas, x, top, 50, height, x, top, split, height);
        if (split < 50)
          ctx.drawImage(
            plates[1].canvas,
            x,
            top,
            50,
            height,
            x + split,
            top,
            50 - split,
            height,
          );
      }
    };
  }
  return { draw, dispose, update };
}
export default function Street({
  plates,
  angle,
  capture,
  obstruction, highlighted,
}: {
  plates: Plate[];
  angle: number;
  obstruction:boolean;highlighted:boolean;
  capture: { current: ((a: number) => HTMLCanvasElement) | null };
}) {
  const sign = useRef<HTMLDivElement>(null),
    bg = useRef<HTMLCanvasElement>(null),
    state = useRef<ReturnType<typeof renderBoard> | null>(null);
  const [flat, fallback] = useState(false);
  useEffect(() => {
    const current = (state.current = renderBoard(sign.current!, plates, () =>
      fallback(true),
    ));
    capture.current = (a) => {
      current.draw(a);
      return sign.current!.querySelector("canvas")!;
    };
    return current.dispose;
  }, []);
  useEffect(() => state.current?.update(plates), [plates]);
  useEffect(() => {
    state.current?.draw(angle);
    const view = bg.current!;
    const paint = () => city(view, angle);
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(view);
    return () => observer.disconnect();
  }, [angle, plates]);
  return (
    <>
      <canvas className="city" ref={bg} />
      <div
        className="mount"
        style={{
          transform:
            "translate(-50%,-50%) perspective(240vw) rotateY(" +
            -angle * 0.31 +
            "deg) rotateX(-3deg)",
        }}
      >
        <div className="sign" ref={sign} />
        <div className="ribs" />
        {obstruction&&<div className={'streetPost'+(highlighted?' highlight':'')} style={{left:(postX(angle)-postWidth/2)*100+'%',width:postWidth*100+'%'}}/>}
        {[12, 37, 63, 88].map((x) => (
          <i key={x} style={{ left: x + "%" }} />
        ))}
      </div>
      {flat && <b className="fallback">Illustrative angle preview</b>}
    </>
  );
}
