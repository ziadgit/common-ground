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

export function Receipt({shelter=false}:{shelter?:boolean}) {
  const [isJazz,switchTask]=useState(shelter)
  const board=isJazz?jazz:checkout
  const titles = isJazz?["Acceptance criteria","Obstructed date","Checked revision"]:[
    "Brief and acceptance criteria",
    "Factory review and revision",
    "Signed-out check",
    "Proofs sent for review",
  ];
  return (
    <Dialog defaultOpen={new URLSearchParams(location.search).has("handoff")}>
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
        <button aria-pressed={!isJazz} onClick={()=>switchTask(false)}>Checkout</button>
        <button aria-pressed={isJazz} onClick={()=>switchTask(true)}>Midnight Jazz</button>
        </div>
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
      </DialogContent>
    </Dialog>
  );
}
