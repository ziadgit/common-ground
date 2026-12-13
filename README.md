# Common Ground

**[Open the studio](https://common-ground-patchwork.vercel.app) · [Try the bus shelter](https://common-ground-patchwork.vercel.app/?obstruction) · [Watch the 2:22 walkthrough](evidence/Common-Ground-review.mp4)**

One street post can hide a different word from each end of the sidewalk. Common Ground lets outdoor designers catch that problem before printing, move the affected copy, and take a specific revision into human review.

![The same street post crosses the developer side of Patchwork’s simulated billboard](evidence/dual-first.jpg)

## Try it in a minute

1. **Walk past the billboard.** Use the slider, arrow keys, or endpoint buttons. One fictional coding agent drafts a checkout fix and a regression test. A developer decides whether to ship. The other side shows why the same broken link matters to a florist. The two images mix in the middle. Everyone can explore both readings.
2. **Check the obstruction.** The simulated post covers part of both headlines. Choose **Proofs** and move only the everyday headline. The developer artwork stays intact. **Clear both headlines** moves the copy beside the illustration at the same type size. Check the illustrations too, since the post remains in place.
3. **Review the claim.** Expand **Factory Droid · Source and revision**. Compare the original brief, draft and edited copy. Reject a headline to download a targeted revision request. Approve locally and export the PNG or review sheet. Any edit invalidates approval.
4. **Try a harder case.** Open [Midnight Jazz](https://common-ground-patchwork.vercel.app/?obstruction), reveal the post mask and find a clear date position. Switch to **DEC 18–20**. The wider date needs a design decision.

| Left approach | Right approach after moving the headline |
| --- | --- |
| ![Developer proof with the obstruction](evidence/dual-first.jpg) | ![Everyday headline clear while the bouquet remains partially obscured](evidence/dual-fixed.jpg) |

## How we used the sponsor tools

Built for [Sleigh the Backlog](https://community.vercel.com/hackathons/sleigh-the-backlog), San Francisco, December 13, 2026.

| Resource | What actually ran | Evidence |
| --- | --- | --- |
| **Vercel Board** | We created and claimed two project-specific tasks through the CLI. We recorded the rejected claim, attached the Droid output, camera manifest, site proofs and independent results, then put the work on hold for owner review. | [Public-safe checkout history](app/board.json) · [Jazz history](app/jazz-board.json) · [Snapshot tool](board-snapshot.mjs) · walkthrough 1:15 |
| **Factory Primitives** | Factory Droid Exec critiqued and revised three campaign briefs. A separate Droid run wrote a standalone Pillow checker. We ran it locally against the browser’s exported alpha images and Blender masks. | [Prompt](evidence/prompt.txt) · [Droid response](evidence/droid.txt) · [Checker source](tools/check-proof.py) · [Report](evidence/jazz/proof.json) · 0:32 and 1:59 |
| **UI SDK** | React Slider drives the angle and movable concert date. Tabs select proof editors and camera approaches. Dialog manages focus in the Board history. Chrome automation used these labeled controls to revise just one face and stop at approval. | [Studio](app/main.tsx) · [Shelter](app/Jazz.tsx) · [Handoff](app/Receipt.tsx) · [Agent test](app/handoff.mjs) · 0:11 and 0:40 |
| **Vercel deployment** | Vercel serves a Vite production build from app/. All poster rendering, measurements, local approvals and exports run in the browser. | [Deployment](https://common-ground-patchwork.vercel.app) · [Configuration](app/vercel.json) |

Open **Handoff** in the studio header. **Current proof** shows your local revision, copy, measured coverage and next step. Download a review note to pass those results to a teammate. The two other tabs show saved Board tasks. Jump to the [checkout history](https://common-ground-patchwork.vercel.app/?handoff) or [shelter history](https://common-ground-patchwork.vercel.app/?obstruction&handoff). Download the original Droid response, camera manifest or independent proof from the corresponding history.

**Where the person steps in.** The original wording implied that the agent could ship a fix. The studio preserves the developer’s decision. Board tracks that handoff separately from local demo approvals. The public timeline is a saved CLI snapshot. A visitor cannot write to the team’s account. The sample drafts are real, saved Droid outputs. No model or Board credentials are sent to the browser.

## What we measured

| Sample | Original | Revised |
| --- | --- | --- |
| Checkout link | Developer 10.2%, everyday 9.1% of headline ink hidden at their endpoints | 0% on both |
| [Appointment email](https://common-ground-patchwork.vercel.app/#appointment) | Developer 7.4%, everyday 8.3% | 0% on both |
| Midnight Jazz, DEC 18 | Left 40.36%, center and right 0% | 0% at all three saved cameras after moving 130 poster pixels |
| Midnight Jazz, DEC 18–20 | Left 16.26%, center and right 0% | No valid clear placement in the reserved strip |

These are geometric estimates for simulated sites. Font rasterization can vary by browser. The measurements do not establish readability, actual site clearance, customer outcomes or attitude change.

![Midnight Jazz at the left approach with the projected post highlighted](evidence/jazz/overlay.jpg)

**Billboard.** Three.js projects two Canvas posters onto 48 triangular ridges. Each angled face receives the same horizontal interval in its own poster. The app calculates how much visible headline alpha falls under the projected post at the current angle. The brand strip stays fixed. The two endpoints are the approval checks.

**Bus shelter.** Blender Cycles produced three fixed views. Camera projection maps a rectangular approximation of the post into 800 × 1200 poster space. The browser sums date opacity behind that mask, divides by all date opacity and searches for the nearest zero-overlap position inside the strip. The independent checker matched all nine raw browser ratios. The free camera provides extra visual context and does not alter the measured cameras.

**Real-world reference.** The optional [SF photo](https://common-ground-patchwork.vercel.app/?sf=1) is [Sentinel Building San Francisco at night](https://commons.wikimedia.org/wiki/File:Sentinel_Building_San_Francisco_at_night.jpg) by Dllu, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The studio uses a resized copy, crops and darkens it for display, and overlays a simulated sign and post. The photo and its displayed adaptation are offered under that license. The photograph stays fixed. The sign placement and measurements are illustrative.

## Run locally

Use Node 24 and npm. No account or environment variables are required for the studio.

```sh
cd app
npm ci
npm run dev
```

For production checks, build the application and start a preview.

```sh
npm run build
npx vite preview --host 127.0.0.1 --port 4173
```

With Chrome installed, run these from app/ in a second terminal. The scripts use isolated browser contexts and write local test artifacts to evidence/.

```sh
npx playwright install ffmpeg
sh checks.sh
node dual.mjs
node axes.mjs
node obstruction-test.mjs http://127.0.0.1:4173/
node reading.mjs
node photo.mjs
node board-test.mjs
```

The checks exercise camera and keyboard controls, independent headline placement, approval reset, downloads, invalid input, offline reload and mobile layout. The first page load requires a network connection. Draft edits and approvals reset on reload.

From the repository root, run the independent checker with Python and Pillow.

```sh
python3 -m pip install Pillow
python3 tools/test-proof.py
```

[The tests](tools/test-proof.py) cover fully obscured and clear fixtures, missing masks, empty ink, wrong dimensions and out-of-bounds text. The committed sample images are sufficient. Rebuilding Blender is optional. Use Python 3.11 with bpy 4.2.0, numpy 1.26.4 and Pillow, then run build_corner.py, tools/site.py and tools/export-shelter.py from the repository root.

## Repeat the handoff

With an authenticated Factory CLI, run `node droid-review.mjs brief.txt new-review.json` from the root. It keeps the raw response, validates the source text and required fields, and checks headline lengths. Paste the result under **Import a campaign**, select one of the illustrated templates and review the proposed human situation. A [third saved example](evidence/pickup.json) is available without signing in.

The video shows a test approval and a separate Board hold. Only the designated owner can make the actual signoff decision for this project.
