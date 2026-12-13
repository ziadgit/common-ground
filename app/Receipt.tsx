import {Bakery} from "./Bakery"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import { ClipboardList, X, Paperclip } from "lucide-react";
import checkout from "./board.json";
import jazz from "./jazz-board.json";
import {useState} from "react";

type Proof = {
  title: string
  revision: string
  state: string
  checks: string[]
  copy: string[]
  next: string
}
function Current({proof}: {proof:Proof}) {
  const note = [
    "Common Ground · "+proof.title, "Local revision "+proof.revision, proof.state,
    "", ...proof.copy, "", ...proof.checks, "", proof.next, "",
    "Simulated installation. Coverage measures ink only. Review artwork separately.",
    "Browser draft. No update sent to Vercel Board."
  ].join("\n")
  return <>
    <DialogDescription>{proof.title} · Local revision {proof.revision}</DialogDescription>
    <div className="decision"><strong>{proof.state}</strong><span>{proof.next}</span></div>
    <div className="proofReadout">
      {proof.copy.map((line,i)=><div key={i}><h3>{line}</h3><p>{proof.checks[i]}</p></div>)}
    </div>
    <p>Simulated installation. Coverage measures ink only. Review artwork separately.</p>
    <a download={"handoff-"+proof.revision+".txt"} href={"data:text/plain;charset=utf-8,"+encodeURIComponent(note)}>Download review note</a>
    <p>Only you see these edits. Nothing is sent to Vercel Board.</p>
  </>
}
export function Receipt({shelter=false,bakery=false,proof}:{shelter?:boolean,bakery?:boolean,proof:Proof}) {
  const [local,showLocal]=useState(!new URLSearchParams(location.search).has("handoff"))
  const [run,showRun]=useState(bakery)
  const [isJazz,switchTask]=useState(shelter)
  const board=isJazz?jazz:checkout
  const titles = isJazz?["Acceptance criteria","Obstructed date","Checked revision"]:[
    "Brief and acceptance criteria",
    "Factory review and revision",
    "Signed-out check",
    "Proofs sent for review",
  ];
  return (
    <Dialog onOpenChange={open=>{if(open&&bakery){showLocal(false);showRun(true)}}} defaultOpen={new URLSearchParams(location.search).has("handoff")}>
      <DialogTrigger className="receipt">
        <ClipboardList />
        Handoff
      </DialogTrigger>
      <DialogBackdrop className="backdrop" />
      <DialogContent className="receiptBody">
        <div className="row">
          <code>VERCEL BOARD · #{board.channel}</code>
          <div className="grow" />
          <DialogClose aria-label="Close handoff">
            <X />
          </DialogClose>
        </div>
        <DialogTitle>Vercel Board handoff</DialogTitle>
        <div className="row tasks">
        <button aria-pressed={local} onClick={()=>showLocal(true)}>Current proof</button>
        <button aria-pressed={!local&&!run&&!isJazz} onClick={()=>{showLocal(false);showRun(false);switchTask(false)}}>Checkout</button>
        <button aria-pressed={!local&&!run&&isJazz} onClick={()=>{showLocal(false);showRun(false);switchTask(true)}}>Midnight Jazz</button>
        <button aria-pressed={!local&&run} onClick={()=>{showLocal(false);showRun(true)}}>Bakery run</button>
        </div>
        {local?<Current proof={proof}/>:run?<Bakery/>:<>
        <div className="decision">
          <strong>{board.state === "blocked" ? "Awaiting owner approval" : board.state}</strong>
          <span>{isJazz ? "J-1483D735 · Date moved 130 px · 3 clear views" : "1A47A4BA · Shipping stays with the developer"}</span>
        </div>
        <DialogDescription>
          Board snapshot · Dec 13, 2026. Your local
          edits and approvals stay in this browser.
        </DialogDescription>
        <ol>
          {board.items.map((m, i) => (
            <li key={m.date}>
              <time>
                {new Date(m.date).toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                  timeZone: "America/Los_Angeles",
                })}{" "}
                PT
              </time>
              <h3>{titles[i]}</h3>
              <p>{m.text}</p>
              {m.files.length > 0 && (
                <div className="row">
                  <Paperclip />
                  {m.files.join(" · ")}
                </div>
              )}
            </li>
          ))}
        </ol>
        <p>{isJazz ? <><a href="/site/proof.json" download>Download sample proof.json</a> · <a href="/site/cameras.json" download>Camera manifest</a></> : <a href="/droid.txt" download>Download original Droid response</a>}</p>
        </>}
      </DialogContent>
    </Dialog>
  );
}
