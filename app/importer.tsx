import { useState } from "react";
import factory from "./factory.json";
import { proof, type Campaign } from "./poster";
export type Source = (typeof factory.campaigns)[number];
export function validate(value: unknown): Source {
  if (!value || typeof value !== "object")
    throw Error("Paste one JSON campaign object.");
  const d = value as Source;
  for (const key of [
    "id",
    "originalBrief",
    "sharedLine",
    "technicalHeadline",
    "humanHeadline",
    "visualMotif",
    "humanScene",
    "sourceClaim",
  ] as const) {
    if (typeof d[key] !== "string" || !d[key].trim() || d[key].length > 2000)
      throw Error("Supply a short text value for " + key + ".");
  }
  if (
    !Array.isArray(d.unsupportedClaims) ||
    d.unsupportedClaims.some((x) => typeof x !== "string") ||
    typeof d.reviewRequired !== "boolean"
  )
    throw Error(
      "Expected unsupportedClaims as a list of strings and reviewRequired as a boolean.",
    );
  if ([d.technicalHeadline, d.humanHeadline].some((x) => x.length > 55))
    throw Error("Limit each headline to 55 characters.");
  if (d.sharedLine.replace(/^Patchwork\. /, "").length > 36)
    throw Error("Shorten the shared line to 36 characters.");
  return d;
}
export function Importer({
  sample,
  apply,
}: {
  sample: Source;
  apply: (source: Source, d: Campaign) => void;
}) {
  const [raw, paste] = useState(""),
    [error, warn] = useState(""),
    [template, set] = useState("pickup");
  function run() {
    try {
      const item = JSON.parse(raw);
      const d = validate(
        item.campaigns?.length === 1 ? item.campaigns[0] : item,
      );
      const poster = {
        id: template,
        name: "Imported " + d.id.slice(0, 20),
        technicalHeadline: d.technicalHeadline,
        humanHeadline: d.humanHeadline,
        sharedLine: d.sharedLine.replace(/^Patchwork\. /, ""),
        originalBrief: d.originalBrief,
      };
      if ([true, false].some((h) => proof(poster, h).overflow))
        throw Error("One headline cannot fit. Shorten the longest word.");
      apply(d, poster);
      warn("");
      paste("");
    } catch (e) {
      warn(
        e instanceof SyntaxError
          ? "Invalid JSON. Check the quotes and braces."
          : String(e),
      );
    }
  }
  return (
    <details>
      <summary>Import a campaign</summary>
      <p>
        Paste one Droid object. Choose a matching illustration and review the
        story against your source. Imported copy stays in this tab.
      </p>
      <button
        onClick={() => {
          paste(JSON.stringify(sample, null, 2));
          set("pickup");
          warn("");
        }}
      >
        Load bakery example
      </button>
      <label>
        Campaign JSON
        <textarea
          value={raw}
          onChange={(e) => paste(e.target.value)}
          maxLength={20000}
        />
      </label>
      <div className="row">
        <select
          aria-label="Illustration"
          value={template}
          onChange={(e) => set(e.target.value)}
        >
          <option value="pickup">Bakery</option>
          <option value="checkout">Florist</option>
          <option value="appointment">Bike shop</option>
        </select>
        <button className="hot" onClick={run}>
          Import draft
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </details>
  );
}
