// node droid-review.mjs input.txt new-review.json
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
const [, , input, output] = process.argv;
if (!input || !output)
  throw Error("Pass a text brief and a new output JSON path.");
const brief = readFileSync(input, "utf8").trim();
const prompt =
  readFileSync("evidence/prompt.txt", "utf8").split("\n")[0] +
  '\nReturn plain JSON only {"campaigns":[...],"reviewNote":"..."}. This is one fictional Patchwork concept. Copy only the content between tags literally into originalBrief.\n<brief>' +
  brief +
  "</brief>";
const run = spawnSync(process.env.DROID || "droid", ["exec", prompt], {
  encoding: "utf8",
  timeout: 180000,
});
if (run.status !== 0) throw Error(run.stderr || run.error);
writeFileSync(output + ".raw", run.stdout, { flag: "wx" });
const result = JSON.parse(run.stdout);
if (result.campaigns.length !== 1) throw Error("Expected a single campaign.");
const d = result.campaigns[0];
for (const key of [
  "id",
  "originalBrief",
  "sharedLine",
  "technicalHeadline",
  "humanHeadline",
  "visualMotif",
  "humanScene",
  "sourceClaim",
]) {
  if (typeof d[key] !== "string" || !d[key].trim())
    throw Error("Missing " + key);
}
if (
  d.originalBrief !== brief ||
  !Array.isArray(d.unsupportedClaims) ||
  typeof d.reviewRequired !== "boolean" ||
  [d.humanHeadline, d.technicalHeadline].some((h) => h.length > 55)
)
  throw Error(
    "Source, flags or headline length check failed. Inspect the raw draft.",
  );
writeFileSync(output, JSON.stringify(result, null, 2), { flag: "wx" });
console.log(
  "Validated structure. Review claims and fit in the studio before approval.",
);
