import { useEffect, useRef, useState } from "react";
import { Eye, X } from "lucide-react";

type Answer = {
  revision: string;
  first: string;
  product: string;
  decision: string;
};
type Phase = "ready" | "first" | "next" | "second" | "questions" | "done";

export function ReadTest({
  custom=false,
  images,
  revision,
}: {
  custom?:boolean;
  images: string[];
  revision: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [phase, set] = useState<Phase>("ready");
  const [first, order] = useState(0);
  const [answers, keep] = useState<Answer[]>([]);
  const [consent, permit] = useState(false);
  const [product, describe] = useState(""),
    [decision, decide] = useState("");
  const active = phase === "first" || phase === "second";
  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(
      () => set(phase === "first" ? "next" : "questions"),
      5000,
    );
    return () => clearTimeout(timer);
  }, [phase, active]);
  function reset() {
    set("ready");
    describe("");
    decide("");
    permit(false);
  }
  function clear() {
    keep([]);
    reset();
  }
  function save() {
    if (!consent || !product.trim() || !decision.trim()) return;
    keep([
      ...answers,
      {
        revision,
        first: first ? "Everyday" : "Developer",
        product: product.trim(),
        decision: decision.trim(),
      },
    ]);
    set("done");
  }
  function download() {
    const a = document.createElement("a");
    a.href =
      "data:application/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(answers, null, 2));
    a.download = "reading-notes.json";
    a.click();
  }
  return (
    <>
      <button
        onClick={() => {
          reset();
          dialog.current?.showModal();
        }}
      >
        <Eye />
        Test readability
      </button>
      <dialog
        className="reading"
        ref={dialog}
        onClose={reset}
        aria-label="Readability test"
      >
        <button
          className="close"
          aria-label="Close test"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        {phase === "ready" && (
          <>
            <code>READABILITY TEST · {revision}</code>
            <h2>What comes across in five seconds?</h2>
            <p>
              Ask a willing participant to look at each poster. Show the first,
              pause, then show the other. Avoid explaining the campaign until
              they answer.
            </p>
            <label className="confirm">
              <input
                type="checkbox"
                checked={first === 1}
                onChange={(e) => order(+e.target.checked)}
              />
              Show the everyday side first
            </label>
            <button className="hot" onClick={() => set("first")}>
              Show first poster
            </button>
          </>
        )}
        {active && (
          <img
            width="100%"
            alt="Campaign poster"
            src={images[phase === "first" ? first : 1 - first]}
          />
        )}
        {phase === "next" && (
          <>
            <h2>Ready for the second poster?</h2>
            <button className="hot" onClick={() => set("second")}>
              Show second poster
            </button>
          </>
        )}
        {phase === "questions" && (
          <>
            <h2>What did you take away?</h2>
            <p>
              Ask these questions aloud. Only record anonymous answers with
              permission. Notes stay in this tab until you download them or
              reload.
            </p>
            <label className="confirm">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => {
                  permit(e.target.checked);
                  describe("");
                  decide("");
                }}
              />
              The participant agreed to anonymous notes.
            </label>
            <label>
              What does this product do?
              <textarea
                disabled={!consent}
                maxLength={500}
                value={product}
                onChange={(e) => describe(e.target.value)}
              />
            </label>
            <label>
              {custom?"What did the other side add?":"Who chooses whether the fix goes live?"}
              <textarea
                disabled={!consent}
                maxLength={500}
                value={decision}
                onChange={(e) => decide(e.target.value)}
              />
            </label>
            <div className="row">
              <button onClick={reset}>Skip notes</button>
              <button
                className="hot"
                onClick={save}
                disabled={!consent || !product.trim() || !decision.trim()}
              >
                Save answers
              </button>
            </div>
          </>
        )}
        {phase === "done" && (
          <>
            <h2>Notes saved in this tab</h2>
            <p>
              Try one copy change, then repeat the test. Each response keeps the
              revision ID and viewing order.
            </p>
            <button
              onClick={() => {
                order(1 - first);
                reset();
              }}
            >
              Test again
            </button>
          </>
        )}
        {!!answers.length && (phase === "ready" || phase === "done") && (
          <div className="row notes">
            <button onClick={download}>
              Download notes ({answers.length})
            </button>
            <button onClick={clear}>Clear notes</button>
          </div>
        )}
      </dialog>
    </>
  );
}
