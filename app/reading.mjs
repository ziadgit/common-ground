import assert from "node:assert/strict";
import { chromium } from "playwright";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto(new URL("#checkout",process.argv[2] || "http://127.0.0.1:4173/").href);
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await click("Test readability");
  await click("Show first poster");
  const first = await p.locator(".reading img").getAttribute("src");
  await click("Show second poster");
  assert.notEqual(first, await p.locator(".reading img").getAttribute("src"));
  const field = p.getByLabel("What does this product do?");
  await field.waitFor();
  assert(await field.isDisabled());
  await p.getByRole("checkbox").check();
  assert(await field.isEnabled());
  await click("Skip notes");
  assert.equal(await p.getByText("Download notes").count(), 0);
  await click("Close test");
  await click("Review proofs");
  await p.getByText("Approve proofs").waitFor();
  console.log(
    "Two timed posters, consent gating, skip and approval dialog passed. No participant responses recorded.",
  );
} finally {
  await b.close();
}
