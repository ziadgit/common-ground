import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 375, height: 820 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(25000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.toString()));
  await page.goto(new URL("#checkout",process.argv[2] || "http://127.0.0.1:4173/").href);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.context().setOffline(true);
  await page.reload();
  await page.getByRole("slider").press("End");
  await page.getByText("Explore SF in 3D").click();
  await page.locator(".ellis canvas").waitFor();
  await page.getByText("South curb", {exact:true}).click();
  await page.getByText("71% behind corner roof").waitFor();
  await page.getByLabel("Close SF block").click();
  await page.getByText("Studio model").click();
  await page.waitForFunction(
    () => document.querySelector(".stage canvas")?.width > 310,
  );
  await page.getByRole("button", { name: "Close model" }).click();
  await page.getByText("Clear both headlines",{exact:true}).click();
  await page.getByText("Review", { exact: true }).click();
  await page.getByText("Approve proofs").click();
  await page.getByText("Review sheet").scrollIntoViewIfNeeded();
  await page.screenshot({ path: "../evidence/mobile-approved.jpg" });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "horizontal scroll",
  );
  await page
    .getByLabel("Everyday headline", { exact: true })
    .fill("A sale can depend on a single link.");
  await page.reload();
  await page.getByText("Clear both headlines",{exact:true}).click();
  await page.getByText("Review", { exact: true }).waitFor();
  await page.getByText("Factory Droid · Source and revision").click();
  await page
    .getByLabel("Why reject the everyday headline?")
    .fill("Keep the mechanism clear");
  const wait = page.waitForEvent("download");
  await page.getByText("Reject and download revision request").click();
  await wait;
  await page.getByText("Review proofs").click();
  assert(await page.getByText("Approve proofs").isDisabled());
  await page.getByText("Back to editing").click();
  await page
    .getByLabel("Everyday headline", { exact: true })
    .fill("Maya needs a working link to take an order.");
  await page.getByText("Review proofs").click();
  assert(await page.getByText("Approve proofs").isEnabled());
  await page.getByText("Back to editing").click();
  await page
    .getByLabel("Everyday headline", { exact: true })
    .fill("Patchwork automatically ships a fix.");
  await page.getByText("Review proofs").click();
  assert(await page.getByText("Approve proofs").isDisabled());
  await page.getByRole("alert").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "offline reload, local model, mobile layout, rejection and recovery passed",
  );
} finally {
  await browser.close();
}
