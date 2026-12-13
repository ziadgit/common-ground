# Board to bakery proof

[Inspect the saved run](https://common-ground-patchwork.vercel.app/?bakery&handoff) or [edit the checked layout](https://common-ground-patchwork.vercel.app/?bakery).

The local operator runs one job for a specific bakery brief. The published app serves a reviewed snapshot, not an endpoint for anonymous model calls. The recorded job used Droid Exec for drafting and the Factory Droid TypeScript SDK for a separate structured audit. Board holds the proof pending human review. No Workstream, webhook, persistent listener, or cloud sandbox is required by this implementation.

## Run from the repository root

Use Node 24, Chrome, the authenticated Vercel CLI with Board access, and Factory Droid on PATH. The SDK audit needs a Factory API key in the ignored file `workflow/.env.local` under `FACTORY_API_KEY`. The CLI can use an existing Factory terminal login for drafting. Keep all credentials out of the public app.

```sh
npm ci --prefix app
npm ci --prefix workflow --ignore-scripts
node workflow/test.mjs
export VERCEL_TEAM=your-team-slug
CG_DRAFT_ENGINE=cli node workflow/pipeline.mjs --submit
```

The last command creates a private Board task under common-ground with external sync disabled, uses Factory, opens the deployed studio in Chrome, attaches the check results, places an owner hold and runs the SDK audit locally. It uses the configured accounts and may consume credits. Run only for a brief intended for those services. To recheck the same job, omit `--submit`. Existing holds are preserved. To use a different fictional bakery scenario set `CG_BRIEF` to a UTF-8 file that still features Sam, a cake pickup email, a draft fix and developer review. The validation rules and illustration are specific to that scenario.

The run is keyed by the complete task text. Inputs must match the local brief, Board channel, thread, label and no-sync flag. A conflicting claim epoch or unexpected reply stops delivery. Intermediate reports in `workflow/runs/` are ignored by Git. If validation rejects a draft, keep the raw result for inspection and move that job's response.json aside before retrying. Check the current Board lease first.

## What ran for the submitted example

We invoked the steps individually while validating the integration. The first draft accidentally included prompt text in the original brief. Exact matching caught the error. We corrected the prompt boundary and repeated the same task. Droid Exec wrote two versions of the everyday line. Chrome imported the first, edited only that line through UI SDK Tabs and hashed the developer canvas before and after. The original and edited layouts had different coverage. Repositioning both headlines cleared the endpoints. The worker stopped with the acknowledgement unchecked.

The SDK audit correctly caught a mistaken claim about the cake and incorrectly said the developer draft omitted “draft fix.” Both observations are documented. We attached the audit with a human-readable correction. The audit never updates the artwork automatically. The two scripts return-audit.mjs and snapshot.mjs are specific to this reviewed run. Inspect all results before sharing a new run. The public snapshot includes only selected fields and exhibits.
