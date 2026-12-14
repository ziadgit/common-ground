# Common Ground

**[Start the demo](https://common-ground-patchwork.vercel.app/) · [Ellis & Larkin, San Francisco](https://common-ground-patchwork.vercel.app/?ellis) · [Make a billboard](https://common-ground-patchwork.vercel.app/?new) · [Open the studio](https://common-ground-patchwork.vercel.app/#checkout) · [Try the bus shelter](https://common-ground-patchwork.vercel.app/?obstruction) · [Watch the 2:41 walkthrough](evidence/Common-Ground-demo.mp4)**

Choose **Intro** in the studio or street navigation to replay the walkthrough. **Back** or Escape returns to your draft or camera view. The three-slide introduction shows the intersection, both faces of the billboard and the obstructed view. Choose **Skip to 3D** to go straight to **Ellis & Larkin**, a 3D reconstruction of a real San Francisco billboard site. Choose **South curb** to see the roof block the sign, then **Play sweep** to reveal both messages. Select **Open studio** to edit them. From any billboard preview, choose **Explore SF in 3D** to see your artwork on Ellis. Below the preview, **710 Ellis · Photo textures** takes you directly to the photo-mapped facade.

[![Ellis and Larkin intersection in the live 3D demo](evidence/ellis-start.jpg)](https://common-ground-patchwork.vercel.app/?ellis)

One street post can hide a different word from each end of the sidewalk. Common Ground lets outdoor designers catch that problem before printing, move the affected copy, and take a specific revision into human review.

![The same street post crosses the developer side of Patchwork’s simulated billboard](evidence/dual-first.jpg)

## Start your own billboard

Choose **New billboard** or [open the builder directly](https://common-ground-patchwork.vercel.app/?new). Try Ferry, Sunshine, Live music or Start blank. Supply a brand, one promise and two headlines. Both illustrated proofs update as you type. Build the sign, check the post, revise and review. Export before reloading. The builder runs locally and never submits visitor text to the private sponsor accounts.

![Building the two faces for a ferry service](evidence/new-builder.jpg)

## Follow one real production run

[Compare the proofs](https://common-ground-patchwork.vercel.app/?bakery&handoff) · [Open the checked revision](https://common-ground-patchwork.vercel.app/?bakery) · [Run the worker locally](workflow/README.md)

We created a dedicated bakery task on Vercel Board. Our local worker claimed that exact task and passed its source text to Factory Droid Exec. The first response included part of the prompt in the source. Exact matching rejected it. After we corrected the prompt, Chrome imported the draft into the deployed studio, edited one face and checked the rendered result. The developer canvas hashes matched across the copy edit.

Naming Sam and the missing email raised the everyday headline obstruction from 11.6% to 12.8%. Changing placement brought both endpoints to zero. The worker attached the results and blocked the task for owner review. A separate Factory Droid SDK run caught an error in the previous critique and introduced another. We annotated both on Board. The public Handoff shows this saved run. **Try SDK wording** lets visitors test the alternative without changing the recorded proof.

[Board snapshot](app/bakery.json) · [Factory draft](app/public/bakery/response.json) · [Browser report](app/public/bakery/report.json) · [SDK audit](app/public/bakery/audit.json)

## Try it in a minute

1. **Walk past the billboard.** Use the slider, arrow keys, or endpoint buttons. One fictional coding agent drafts a checkout fix and a regression test. A developer decides whether to ship. The other side shows why the same broken link matters to a florist. The two images mix in the middle. Everyone can explore both readings.
2. **Check the obstruction.** The simulated post covers part of both headlines. Choose **Proofs** and move only the everyday headline. The developer artwork stays intact. **Clear both headlines** moves the copy beside the illustration at the same type size. Check the illustrations too, since the post remains in place.
3. **Review the claim.** Expand **Factory Droid · Source and revision**. Compare the original brief, draft and edited copy. Reject a headline to download a targeted revision request. Approve locally and export the PNG or review sheet. Any edit invalidates approval.
4. **Try a harder case.** Use the campaign picker to open [Midnight Jazz](https://common-ground-patchwork.vercel.app/?obstruction), reveal the post mask and find a clear date position. Switch to **DEC 18–20**. The wider date needs a design decision.

| Left approach | Right approach after moving the headline |
| --- | --- |
| ![Developer proof with the obstruction](evidence/dual-first.jpg) | ![Everyday headline clear while the bouquet remains partially obscured](evidence/dual-fixed.jpg) |

## A quieter everyday face

[SF postcard in the studio](https://common-ground-patchwork.vercel.app/?postcard) · [See it on the Ellis wall](https://common-ground-patchwork.vercel.app/?ellis&postcard)

“San Francisco, you look good in fog.” The postcard pairs an original Golden Gate illustration with a small Patchwork symbol. It leaves out the wordmark and product copy. This optional art direction extends the ridges through the usual brand strip so each side controls the full panel. The developer artwork stays intact. The other everyday story and the greeting retain their own edits for the session. Switching resets local approval.

![SF postcard on the everyday side](evidence/postcard-studio.jpg)

## A real billboard site in San Francisco

[Open Ellis & Larkin](https://common-ground-patchwork.vercel.app/?ellis). Switch from **Intersection** to **South curb** to see the corner roof cut across the panel. Raise the camera, then pick **Rooftops** to see the two buildings. Choose **Play sweep** to move the camera around the proposed 48-ridge panel at sign height. The two live campaign images occupy opposite faces and mix in the middle. The **Flat** toggle compares individual designs in the documented format. You can edit in the studio and reopen **Explore SF in 3D · Ellis & Larkin**.

![3D model of the intersection looking west on Ellis](evidence/ellis-start.jpg)

[Clear Channel unit 001149](https://cco.my.salesforce-sites.com/slickspdf?ids=169980) faces east on the south side of Ellis, listed 87 feet west of Larkin. The face measures 24′6″ × 12′3″. The reference photograph places it on the east wall above the shorter corner building. The location refers to the documented site. Patchwork artwork is a simulation.

| Developer angle | Everyday angle |
| --- | --- |
| ![Developer design projected onto the ridged sign](evidence/ellis-Developer.jpg) | ![Everyday design from the other side](evidence/ellis-Everyday.jpg) |

**Photo mapping.** Choose **710 Ellis** to see the brick building on the opposite corner. [Archcast’s 2006 street photo](https://commons.wikimedia.org/wiki/File:Automobile_accident_at_Ellis_and_Larkin_Street,_San_Francisco.jpg) supplies the window bay, fire escape, awning, brick and window samples. The [710 Ellis leasing sheet](https://images1.showcase.com/d2/ok9pLCiaStnQEDQxa-d-ONQDQhZ35jE4tbnHDcL3KgY/document.pdf) helped identify the building. We cropped, straightened, rescaled and repeated parts of the image. The adapted photo textures and their rendered adaptations are available under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Some samples repeat elsewhere on the block. This is a historic visual reference. Current tenants and facade details may differ.

![Historic photo details on the opposite corner](evidence/ellis-710.jpg)

Other materials use [Poly Haven CC0](https://polyhaven.com/license) scans of [asphalt](https://polyhaven.com/a/asphalt_02), [plaster](https://polyhaven.com/a/white_plaster_02) and [concrete](https://polyhaven.com/a/concrete_wall_004). To rebuild the textures, save the original Archcast image as `ellis47674799.jpg` and the 1K diffuse JPGs as `asphalt_02.jpg`, `white_plaster_02.jpg` and `concrete_wall_004.jpg` in a source directory. Run `python3 tools/ellis-textures.py /path/to/source`. [Three.js texture mapping and panel geometry](app/ellisMaterials.ts) keep the materials fixed to surfaces as the camera moves.

The [Blender script](tools/ellis.py) builds 64 masses from [DataSF Building Footprints](https://data.sf.gov/d/ynuv-fyni) using exterior rings and median heights. The local axes follow [city street centerlines](https://data.sf.gov/d/3psu-pn9h) at 37.784235739, −122.41770675. The wall is roughly 27 m west of the Larkin frontage. We estimated a center height of 18.2 m from the photo. Street details, facades, traffic, distant skyline and lighting are illustrative. The city data includes older geometry and does not establish present conditions.

The [viewer](app/Ellis.tsx) checks 40 × 20 rays from the camera against a box approximating the 8.9 m corner building. The estimated share of total panel area hidden by that building changes from 0% at Intersection to 71% at South curb. Trees, fixtures and other buildings are excluded from this calculation. The studio's headline checks are separate. No field survey or installation approval is implied.

The [local geometry subset](tools/ellis.json) is derived from the city’s public domain footprint dataset. Run `python3 tools/ellis.py` in the Blender Python environment from the project root to regenerate the GLB. [The optional data refresh](tools/ellis-data.py) uses the city's live endpoint and may return different geometry.

## How we used the sponsor tools

Built for [Sleigh the Backlog](https://community.vercel.com/hackathons/sleigh-the-backlog), San Francisco, December 13, 2026.

| Resource | What actually ran | Evidence |
| --- | --- | --- |
| **Vercel Board** | We created and claimed three project-specific tasks through the CLI. We recorded the rejected claim, attached the Droid output, camera manifest, site proofs and independent results, then put the work on hold for owner review. | [Public-safe checkout history](app/board.json) · [Jazz history](app/jazz-board.json) · [Snapshot tool](board-snapshot.mjs) · walkthrough 1:24 |
| **Factory Primitives** | Factory Droid Exec drafted and critiqued campaign copy. The TypeScript SDK audited the bakery proof. A separate Droid run wrote a standalone Pillow checker. We ran it locally against the browser’s exported alpha images and Blender masks. | [Prompt](evidence/prompt.txt) · [Droid response](evidence/droid.txt) · [Checker source](tools/check-proof.py) · [Report](evidence/jazz/proof.json) · 0:50, 1:43 and 2:13 |
| **UI SDK** | React Slider drives the angle and movable concert date. Tabs select proof editors and camera approaches. Dialog manages focus in the Board history. Chrome automation used these labeled controls to revise just one face and stop at approval. | [Studio](app/main.tsx) · [Shelter](app/Jazz.tsx) · [Handoff](app/Receipt.tsx) · [Agent test](app/handoff.mjs) · 0:35 and 0:57 |
| **Vercel deployment** | Vercel serves a Vite production build from app/. All poster rendering, measurements, local approvals and exports run in the browser. | [Deployment](https://common-ground-patchwork.vercel.app/#checkout) · [Configuration](app/vercel.json) |

Open **Handoff** in the studio header. **Current proof** shows your local revision, copy, measured coverage and next step. Download a review note to pass those results to a teammate. The other tabs show saved Board tasks. Jump to the [checkout history](https://common-ground-patchwork.vercel.app/?handoff) or [shelter history](https://common-ground-patchwork.vercel.app/?obstruction&handoff). Download the original Droid response, camera manifest or independent proof from the corresponding history.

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

**Real-world reference.** The optional [Kearny Street fixed photo](https://common-ground-patchwork.vercel.app/?sf=1) is [Sentinel Building San Francisco at night](https://commons.wikimedia.org/wiki/File:Sentinel_Building_San_Francisco_at_night.jpg) by Dllu, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The studio uses a resized copy, crops and darkens it for display, and overlays a simulated sign and post. The photo and its displayed adaptation are offered under that license. The photograph stays fixed. The sign placement and measurements are illustrative.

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
node ellis-test.mjs
node postcard-test.mjs
node bakery-test.mjs
node create-test.mjs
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
