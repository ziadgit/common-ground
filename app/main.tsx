import Intro,{Replay} from "./Intro"
import {Create} from "./Create"
import {bakery} from "./Bakery"
import batch from "./bakery.json"
import {postcard,greeting} from "./postcard"
import Ellis from "./Ellis"
import {coverage,percentage} from "./sightline";
import Jazz from "./Jazz";
import { ReadTest } from "./ReadTest";
import { Receipt } from "./Receipt";
import { sheet } from "./sheet";
import Model from "./Model";
import pickup from "./pickup.json";
import { Importer, type Source } from "./importer";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import factory from "./factory.json";
import {
  Slider,
  SliderControl,
  SliderTrack,
  SliderIndicator,
  SliderThumb,
} from "@ui-sdk/react/slider";
import { useEffect, useMemo, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Check,
  Download,
  RotateCcw,
  ChevronDown,
  Footprints,
  Code2,
  Store,
  Layers,
  Maximize2,
} from "lucide-react";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import { cases, proof,type Campaign } from "./poster";
import Street from "./Street";

const catalog:Campaign[]=[...cases,bakery]
const batchIndex=cases.length
function App() {
  const [replaying,replay]=useState(false)
  const [making,make]=useState<"new"|"edit"|null>(new URLSearchParams(location.search).has("new")?"new":null)
  function closeMaker(){
    make(null)
    const u=new URL(location.href);u.searchParams.delete('new');if(!u.search&&!u.hash)u.hash='checkout';history.replaceState(null,'',u)
  }
  const [i, select] = useState(new URLSearchParams(location.search).has("bakery")?batchIndex:location.hash === "#appointment" ? 1 : 0);
  const [cards,setCards]=useState<Record<number,{active:boolean,text:string,right:boolean}>>(()=>new URLSearchParams(location.search).has("postcard")?{[i]:{active:true,text:greeting,right:true}}:{})
  const card=cards[i]??{active:false,text:greeting,right:true}
  const quiet=card.active
  const [drafts, save] = useState(catalog);
  const [sources, store] = useState<Source[]>([...factory.campaigns,batch.draft]);
  const [initial, remember] = useState(catalog);
  const [rejections, reject] = useState<
    Record<number, { headline: string; reason: string }>
  >({});
  const pending = rejections[i]?.headline;
  const capture = useRef<((a: number) => HTMLCanvasElement) | null>(null);
  const [signed, sign] = useState("");
  const [reason, explain] = useState("");
  const [view, focus] = useState("Both");
  const data = quiet?{...drafts[i],humanHeadline:card.text}:drafts[i],
    source = sources[i];
  const custom=!!data.brand
  const company=data.brand||'Patchwork'
  const imported = i >= cases.length
  function build(d:Campaign){
    const n=making==='edit'?i:drafts.length
    const src:Source={...d,sourceClaim:d.technicalHeadline,humanScene:d.humanHeadline,visualMotif:d.id,reviewRequired:true,unsupportedClaims:[]}
    const put=<T,>(items:T[],item:T)=>{const next=[...items];next[n]=item;return next}
    store(put(sources,src));save(put(drafts,d));remember(put(initial,d))
    layout({...layouts,[n]:[false,false]})
    setCards({...cards,[n]:{active:false,text:greeting,right:true}})
    const updated={...rejections};delete updated[n];reject(updated)
    closeMaker();choose(n);shareMode(false);inspect(true);mask(false);siteUrl(sf,true);walk(-45,true)
    window.scrollTo(0,0)
  }
  function shareMode(active:boolean){
    const url=new URL(location.href)
    if(active)url.searchParams.set("postcard","1");else url.searchParams.delete("postcard")
    history.replaceState(null,"",url)
  }
  function toggleCard(){
    setCards({...cards,[i]:{...card,active:!quiet}})
    shareMode(!quiet);approve(false);walk(45)
    if(view==="Developer")focus("Everyday")
  }
  function choose(n: number) {
    shareMode(!!cards[n]?.active)
    const page=new URL(location.href)
    if(n===batchIndex)page.searchParams.set('bakery','1');else page.searchParams.delete('bakery')
    page.searchParams.delete('handoff')
    history.replaceState(null,"",page)
    select(n);
    history.replaceState(null, "", n === 1 ? "#appointment" : n===batchIndex?"#bakery":"#checkout");
    walk(cards[n]?.active?45:-45, true);
    approve(false);
    focus("Both");
    explain("");
  }
  function request() {
    const message =
      (quiet?"Write a warm note to San Francisco without product or company copy. ":"")+"Revise only the everyday headline under 55 characters. Preserve originalBrief and the technical headline exactly. Return one complete JSON object. Reviewer feedback: " +
      reason +
      "\n" +
      JSON.stringify({
        ...source,
        humanHeadline: data.humanHeadline,
        technicalHeadline: data.technicalHeadline,
      });
    const a = document.createElement("a");
    a.download = "revision-" + revision + ".txt";
    a.href = "data:text/plain;charset=utf-8," + encodeURIComponent(message);
    a.click();
    approve(false);
    reject({ ...rejections, [i]: { headline: data.humanHeadline, reason } });
  }

  const [sf,photograph]=useState(new URLSearchParams(location.search).has("sf"))
  function siteUrl(photo:boolean,checked:boolean){
    const u=new URL(location.href)
    if(photo)u.searchParams.set('sf','1');else u.searchParams.delete('sf')
    if(checked)u.searchParams.delete('studio');else u.searchParams.set('studio','1')
    history.replaceState(null,'',u)
  }
  const [inspection,inspect]=useState(!location.search.includes("studio"))
  const [showMask,mask]=useState(false)
  const [layouts,layout]=useState<Record<number,boolean[]>>({[batchIndex]:[true,true]})
  const normal=layouts[i]??[false,false]
  const swaps=quiet?[normal[0],card.right]:normal
  function reposition(side:number){
    const next=swaps.map((v,j)=>side===j?!v:side===2?true:v)
    layout({...layouts,[i]:[next[0],quiet?normal[1]:next[1]]})
    if(quiet)setCards({...cards,[i]:{...card,right:next[1]}})
    approve(false)
  }
  const [angle, set] = useState(quiet?45:-45);
  const [ok, approve] = useState(false);
  const [ready, loaded] = useState(false);
  const frame = useRef(0);
  const [ellis,setEllis]=useState(()=>new URLSearchParams(location.search).has("ellis") || (!location.search && !location.hash))
  const [facade,setFacade]=useState(false)
  function visit(open:boolean) {
    const url=new URL(location.href)
    if(open) url.searchParams.set("ellis","1")
    else {
      setFacade(false)
      url.searchParams.delete("ellis")
      if(!url.hash) url.hash="checkout"
    }
    history.replaceState(null,"",url)
    setEllis(open)
  }
  const [model, show] = useState(false);
  const [full, expand] = useState(false);
  useEffect(() => {
    document.fonts.load("100px Anton").then(() => loaded(true));
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") expand(false);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  function walk(end: number, instant = false) {
    cancelAnimationFrame(frame.current);
    if (instant || matchMedia("(prefers-reduced-motion:reduce)").matches)
      return set(end);
    const t = performance.now();
    function step(now: number) {
      const f = Math.min(1, (now - t) / 750);
      set(
        Math.round(angle + (end - angle) * (0.5 - 0.5 * Math.cos(Math.PI * f))),
      );
      if (f < 1) frame.current = requestAnimationFrame(step);
    }
    frame.current = requestAnimationFrame(step);
  }
  const dev = useMemo(
    () => proof(data, false,swaps[0]),
    [swaps[0],data.technicalHeadline, data.id, data.brand, data.sharedLine, ready],
  );
  const human = useMemo(
    () => quiet?postcard(data.humanHeadline,swaps[1],custom):proof(data, true,swaps[1]),
    [quiet,swaps[1],data.humanHeadline, data.id, data.brand, data.sharedLine, ready],
  );
  const plates = useMemo(() => [dev, human], [dev, human]);
  const images = useMemo(
    () => plates.map((p) => p.canvas.toDataURL()),
    [plates],
  );
  const hits=plates.map((p,j)=>coverage(p.columns,j,j?45:-45))
  const live=plates.map((p,j)=>coverage(p.columns,j,angle))
  const obscured=inspection&&hits.some(n=>n!==0)
  const revision = Array.from(JSON.stringify(data)+(quiet?"|postcard":"")+(inspection?"|post":"")+(swaps.some(Boolean)?JSON.stringify(swaps):""))
    .reduce(
      (a, b) => Math.imul(a ^ b.charCodeAt(0), 16777619) >>> 0,
      2166136261,
    )
    .toString(16)
    .toUpperCase();
  function change(d: typeof data) {
    if(quiet)setCards({...cards,[i]:{...card,text:d.humanHeadline}})
    save(drafts.map((x, j) => (j === i ? (quiet?{...d,humanHeadline:x.humanHeadline}:d) : x)));
    approve(false);
  }
  function download() {
    const out = document.createElement("canvas");
    out.width = 2560;
    out.height = 2480;
    const ctx = out.getContext("2d")!;
    ctx.fillStyle = "#161619";
    ctx.fillRect(0, 0, 2560, 2480);
    ctx.fillStyle = "white";
    ctx.font = "36px monospace";
    plates.forEach((p, j) => {
      ctx.fillText(
        company.toUpperCase()+"   /   " +
          (j ? "EVERYDAY" : "DEVELOPER") +
          "   /   CONCEPT   /   " +
          revision,
        80,
        85 + j * 1200,
      );
      ctx.drawImage(p.canvas, 80, 120 + j * 1200);
    });
    const a = document.createElement("a");
    a.download = (custom?"Billboard-":"Patchwork-") + revision + ".png";
    a.href = out.toDataURL();
    a.click();
  }
  const blocked = !!pending && pending === data.humanHeadline;
  const invalid = plates.some((x) => x.overflow) || blocked||obscured;
  const risky = !custom &&
    /\b(guarantee[sd]?|automatically (ships?|deploys?|fixes?)|always works|never fails|no review|without review|zero downtime)\b|100%/i.test(
      [data.sharedLine, data.technicalHeadline, data.humanHeadline].join(" "),
    );
  const [ack, attest] = useState(false);
  function review() {
    attest(false);
    document.querySelector<HTMLDialogElement>("#approval")?.showModal();
  }
  return (
    <>
      <header className="studioNav">
        <div className="brand">
          <svg width="34" height="32" viewBox="0 0 34 32" fill="#ff602d">
            {[1, 12, 23].map((x) => (
              <path key={x} d={"M" + x + " 7l9 -6v24l-9 6Z"} />
            ))}
          </svg>
          Common Ground
        </div>
        <button className="introTrigger" onClick={()=>replay(true)}>Intro</button>
        <button className="createButton" onClick={()=>make("new")}><span aria-hidden="true">+</span>New billboard</button>
        <div className="choose">
          <select
            aria-label="Campaign"
            value={i}
            onChange={(e) => {
              if(e.target.value==="jazz"){window.open("?obstruction","_blank","noopener");return}choose(+e.target.value);
            }}
          >
            {drafts.map((d, j) => (
              <option key={j} value={j}>
                {d.brand?"My billboard / "+d.brand:j===batchIndex?"Board / Bakery pickup":"Patchwork / "+d.name}
              </option>
            ))}
            <optgroup label="Other installations"><option value="jazz">Midnight Jazz / Bus shelter</option></optgroup>
          </select>
          <ChevronDown size={15} />
        </div>
        <div className="grow" />
        <Receipt bakery={i===batchIndex} proof={{
          title:company+" / "+(custom?"Custom billboard":i===batchIndex?"Bakery pickup":data.name)+(quiet?" · SF postcard":""),revision,
          state:invalid?"Needs revision":ok?"Approved locally":"Ready for review",
          copy:[data.technicalHeadline,data.humanHeadline],
          checks:hits.map((n,j)=>(j?"Everyday · +45°":"Developer · −45°")+" · "+(plates[j].overflow?"Check copy length":inspection?percentage(n):"Post disabled")),
          next:blocked?"Revise the rejected headline.":plates.some(p=>p.overflow)?"Shorten the copy to fit.":obscured?"Move the obstructed headlines and recheck both endpoints.":ok?"Export the approved artwork." :quiet?"Review the local greeting and developer claim.":"Review both illustrations and the shared promise."
        }}/>
        <button
          onClick={() => document.querySelector("main")?.scrollIntoView()}
        >
          <Layers />
          Proofs
        </button>
        <button className="hot" onClick={() => (ok ? download() : review())}>
          {ok ? <Download /> : <Check />}
          {ok ? "Export PNG" : "Review"}
        </button>
      </header>
      <section className={(full?"full ":"")+(sf?"sf":"")}>
        {sf&&<div className="photoBase"><img src="/sentinel.jpg" alt="Columbus Tower at blue hour in San Francisco"/></div>}
        <Street key={String(quiet)} obstruction={inspection} highlighted={showMask} capture={capture} plates={plates} angle={angle} />
        <div className="siteNav">
          <button className="visitSF" onClick={()=>visit(true)}>Explore SF in 3D · Ellis &amp; Larkin ↗</button>
          <button className="cardToggle" aria-pressed={quiet} onClick={toggleCard}>SF postcard</button>
        </div>
        {sf&&<div className="credit">Fixed photo · <a href="https://commons.wikimedia.org/wiki/File:Sentinel_Building_San_Francisco_at_night.jpg" target="_blank" rel="noreferrer">Dllu</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a> · Simulated sign and post</div>}
        <button
          className="zoom"
          aria-label={full ? "Close expanded view" : "Expand preview"}
          onClick={() => expand(!full)}
        >
          <Maximize2 />
        </button>
        <div className="panel">
          <div className="row">
            <Footprints color="#ff6837" />
            Walk past the billboard <div className="grow" />
            <output>
              {angle > 0 ? "+" : ""}
              {angle}°
            </output>
          </div>
          <Slider
            min={-45}
            max={45}
            value={angle}
            onValueChange={(v) => walk(Number(v), true)}
          >
            <SliderControl className="control">
              <SliderTrack className="track">
                <SliderIndicator className="fill" />
                <SliderThumb
                  className="thumb"
                  aria-label="Walk past the billboard"
                />
              </SliderTrack>
            </SliderControl>
          </Slider>
          <div className="row">
            {["Left", "Center", "Right"].map((s, j) => (
              <button
                key={s}
                aria-pressed={angle === j * 45 - 45}
                onClick={() => walk(j * 45 - 45)}
              >
                {s}
                {j === 0 ? " · Developer" : j === 2 ? " · Everyday" : ""}
              </button>
            ))}
          </div>
        </div>
      </section>
      <div className="inspection">
      <button className="obLink" aria-pressed={inspection} onClick={()=>{inspect(!inspection);approve(false);siteUrl(sf,!inspection)}}>Obstruction review</button>
      {custom&&<button onClick={()=>make("edit")}>Edit brief</button>}
      {inspection&&<>
      <div className="readings">
      {live.map((n,j)=><button key={j} onClick={()=>walk(j?45:-45)} aria-pressed={angle===(j?45:-45)}>
        <b>{j?"Everyday":"Developer"}</b><em>{percentage(n)}</em></button>)}
      </div>
      <button aria-pressed={showMask} onClick={()=>mask(!showMask)}>{showMask?"Hide mask":"Highlight post"}</button>
      <button className="hot" disabled={!obscured||plates.some(p=>p.overflow)} onClick={()=>reposition(2)}>{obscured?"Clear both headlines":"Both endpoints clear"}</button>
      </>}
      </div>
      {making&&<Create seed={making==="edit"?drafts[i]:undefined} build={build} close={closeMaker}/>}
      <main>
        <div className="siteOptions">
          <button onClick={()=>visit(true)}>Ellis &amp; Larkin · 3D street</button>
          <button onClick={()=>{setFacade(true);visit(true)}}>710 Ellis · Photo textures</button>
          <button aria-pressed={sf} onClick={()=>{photograph(!sf);siteUrl(!sf,inspection)}}>{sf?"Studio street":"Kearny St · Fixed photo"}</button>
          <button onClick={()=>show(true)}>Studio model</button>
        </div>
        {i===batchIndex&&!quiet&&<div className="runNote">
          <div><strong>Board / Bakery pickup</strong><p>Factory suggested “{batch.audit.suggestion}”. Check the claim against the brief before approving.</p></div>
          <button onClick={()=>{change({...data,technicalHeadline:data.technicalHeadline===batch.audit.suggestion?bakery.technicalHeadline:batch.audit.suggestion});walk(-45);focus("Both")}}>{data.technicalHeadline===batch.audit.suggestion?"Restore checked copy":"Try SDK wording"}</button>
        </div>}
        {quiet&&<p className="cardNote">SF postcard · Only the logo appears on the everyday side. Edit the greeting below or turn off SF postcard to restore your original copy.</p>}
        {sf&&<p className="photoNote">San Francisco · Sentinel Building, 916 Kearny Street. The photograph stays fixed. Viewing angles and obstruction measurements refer to the simulated installation. Exports use the studio street.</p>}
        <div className="row">
          <h1>Campaign proofs</h1>
          <span>Concept work</span>
          <div className="grow" />

          <button onClick={() => {save(drafts.map((x,j)=>i===j?initial[i]:x));setCards({...cards,[i]:{active:false,text:greeting,right:true}});shareMode(false);approve(false);layout({...layouts,[i]:i===batchIndex?[true,true]:[false,false]})}}>
            <RotateCcw />
            Reset
          </button>
        </div>
        <p>
          <b className="fiction">{custom?"Your brief":"Fictional brief"} · </b>
          {data.originalBrief}
        </p>
        {inspection&&<details><summary>How headline obstruction is measured</summary><p>One simulated street post crosses both readings. The figures under the street show how much of each visible headline the post covers at the current angle. The flat proofs check the two end views separately. The center mixes the artwork. Moving a headline exchanges its position with the illustration at the same type size. Approval checks headline ink only, so review the illustration and brand separately.</p></details>}
        <Importer
          sample={pickup.campaigns[0]}
          apply={(src, d) => {
            const n = drafts.length;
            store([...sources, src]);
            save([...drafts, d]);
            remember([...initial, d]);
            choose(n);
          }}
        />
        <details key={i}>
          <summary>
            {custom?"Your copy":imported ? "Imported draft" : "Factory Droid"} · Source and
            revision
          </summary>
          <p>{source.sourceClaim}</p>
          <p>{source.humanScene}</p>
          <div className="grid">
            {(["technicalHeadline", "humanHeadline"] as const).map((k) => (
              <div key={k}>
                <code>
                  {imported ? "SOURCE" : "DROID"} DRAFT · {source[k].length}/55
                </code>
                <p>{source[k]}</p>
                <code>STUDIO REVISION</code>
                <p>{data[k]}</p>
                <button onClick={() => change({ ...data, [k]: source[k] })}>
                  Use {k === "technicalHeadline" ? "developer" : "everyday"}{" "}
                  draft
                </button>
              </div>
            ))}
          </div>
          {!imported && (
            <p>
              Rejected wording from the first round — “fixes” implied that the
              agent could ship a change. The developer decides what goes live.
            </p>
          )}
          <ul>
            {source.unsupportedClaims.map((claim) => (
              <li key={claim}>{claim}</li>
            ))}
          </ul>
          {!imported && (
            <details>
              <summary>Original review note</summary>
              <p>{factory.reviewNote}</p>
            </details>
          )}
          <label>
            Why reject the everyday headline?
            <input value={reason} onChange={(e) => explain(e.target.value)} />
          </label>
          <button disabled={!reason.trim()} onClick={request}>
            Reject and download revision request
          </button>
        </details>
        {pending && (
          <p role="status">
            Rejected “{pending}” · {rejections[i].reason}. Edit the everyday
            headline or import a revised draft.
          </p>
        )}
        <Tabs
          value={view}
          onValueChange={(v) => {
            focus(String(v));
            if (v !== "Both") walk(v === "Developer" ? -45 : 45);
          }}
        >
          <TabsList aria-label="Proof editor">
            {["Both", "Developer", "Everyday"].map((v) => (
              <TabsTab key={v} value={v}>
                {v}
              </TabsTab>
            ))}
          </TabsList>
          <TabsPanel value={view}>
            <div className={view === "Both" ? "grid" : "grid one"}>
              {plates.map(({ canvas, overflow }, j) => {
                if (view !== "Both" && view !== (j ? "Everyday" : "Developer"))
                  return null;
                const k = j ? "humanHeadline" : "technicalHeadline";
                return (
                  <article key={j}>
                    <h2>
                      {j ? <Store /> : <Code2 />}
                      {j ? "Everyday" : "Developer"} face
                    </h2>
                    {j===1&&<button className="cardChoice" aria-pressed={quiet} onClick={toggleCard}>{quiet?"Restore everyday story":"Try SF postcard · Logo only"}</button>}
                    {inspection&&<div className="row proofCheck"><code>{j?"+45°":"−45°"} · {percentage(hits[j])}</code><div className="grow"/><button onClick={()=>reposition(j)}>{quiet&&j&&swaps[j]?"Move headline left":swaps[j]?"Restore layout":"Move headline right"}</button></div>}
                    <div
                      ref={(el) => {
                        el?.replaceChildren(canvas);
                      }}
                    />
                    <label>
                      {j ? "Everyday" : "Developer"} headline
                      <textarea
                        aria-label={
                          j ? "Everyday headline" : "Developer headline"
                        }
                        className="headline"
                        rows={2}
                        value={data[k]}
                        onChange={(e) =>
                          change({ ...data, [k]: e.target.value })
                        }
                      />
                    </label>
                    {overflow && (
                      <strong role="alert">
                        Enter a headline that fits within 55 characters.
                      </strong>
                    )}
                  </article>
                );
              })}
            </div>
          </TabsPanel>
        </Tabs>
        <p>
          Angled ridges show different artwork from each side. Both images mix
          in the middle. Anyone can see either side.
        </p>
        <div className="row actions">
          <code>
            {revision} · {ok ? "Approved locally" : "Needs review"}
          </code>
          <div className="grow" />
          {ok && (
            <button onClick={download}>
              <Download />
              Save PNG
            </button>
          )}
          {ok && (
            <button
              onClick={() =>
                sheet(data, revision, plates, signed, capture.current!, angle,inspection)
              }
            >
              Review sheet
            </button>
          )}
          <button className="hot" onClick={review}>
            Review proofs
          </button>
        </div>
        <footer>
          <ReadTest custom={custom} images={images} revision={revision} />
        </footer>
      </main>
      <dialog id="approval">
        <form method="dialog">
          <h2>Review {company} · {revision}</h2>
          <p>{data.originalBrief}</p>
          <div className="grid">
            {plates.map((p, j) => (
              <img
                key={j}
                width="100%"
                src={images[j]}
                alt={j ? data.humanHeadline : data.technicalHeadline}
              />
            ))}
          </div>
          <p>
            {obscured?"A street post covers headline ink. Move the affected headline or clear both before approval.":blocked
              ? "Revise the rejected headline before approval."
              : invalid
                ? "Fix headline length before approval."
                : quiet?"Confirm the developer claim and the logo-only greeting to San Francisco. Approval stays in this tab.": "Confirm both headlines match the brief. The scene is fictional. Approval stays in this tab and resets after edits."}
          </p>
          {risky && (
            <strong role="alert">
              Check this claim against the source. The agent can only draft a
              fix for review. Remove any guarantee or automatic release claim.
            </strong>
          )}
          {imported && (
            <label className="confirm">
              <input
                type="checkbox"
                checked={ack}
                onChange={(e) => attest(e.target.checked)}
              />
              {custom?"I checked both messages and illustrations against my brief.":"I checked the fictional situation, illustration and developer decision against the original brief."}
            </label>
          )}
          <div className="row">
            <button>Back to editing</button>
            <div className="grow" />
            <button
              disabled={invalid || risky || (imported && !ack)}
              className="hot"
              onClick={() => {
                approve(true);
                sign(new Date().toISOString());
              }}
            >
              Approve proofs
            </button>
          </div>
        </form>
      </dialog>
      {ellis&&ready&&<Ellis replay={()=>replay(true)} facade={facade} key={String(quiet)} toggleCard={toggleCard} plates={plates} close={()=>visit(false)} create={()=>{visit(false);make("new")}}/>}
      {replaying&&<Replay back={()=>replay(false)} enter={mode=>{
        replay(false)
        if(mode==="ellis"){if(!ellis)visit(true);return}
        if(ellis)visit(false)
        if(mode==="new")make("new")
      }}/>}
      {model && <Model explore={()=>{show(false);visit(true)}} obstruction={inspection} plates={plates} close={() => show(false)} />}
    </>
  );
}
function Entry(){
  const [intro,show]=useState(!location.search&&!location.hash)
  return intro?<Intro enter={mode=>{
    history.replaceState(null,"",mode==="checkout"?"#checkout":"?"+mode+(mode==="ellis"?"&postcard&intersection":""))
    show(false)
  }}/>:<App/>
}
createRoot(document.getElementById("root")!).render(new URLSearchParams(location.search).has("obstruction")?<Jazz/>:<Entry />);
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("/sw.js")
    .catch(() => console.warn("Offline cache unavailable"));
}
