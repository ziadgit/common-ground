import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1360, height: 860 },
    recordVideo: process.env.RECORD
      ? { dir: "../evidence", size: { width: 1360, height: 860 } }
      : undefined,
  });
  page.on("pageerror", (e) => console.error(e));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  await page.goto(new URL("#checkout",process.argv[2] || "http://127.0.0.1:5173").href);
  await page.waitForSelector("article canvas", { timeout: 12000 });
  await page.evaluate(() => document.fonts.ready);
  const snap = async (name) => {
    await page.waitForTimeout(950);
    await page.screenshot({
      path: "../evidence/" + name + ".jpg",
      quality: 88,
      fullPage: name === "left",
    });
  };
  await snap("left");
  await page.getByText("Handoff", { exact: true }).click();
  await snap("board");
  await page.getByLabel("Close handoff").click();
  await page.evaluate(() => scrollTo(0, 0));
  const slider = page.getByRole("slider");
  await slider.press("Home");
  await page.getByRole("button", { name: "Center" }).click();
  await snap("center");
  await slider.press("End");
  await snap("right");
  const first = () =>
    page
      .locator("article canvas")
      .first()
      .evaluate((c) => c.toDataURL());
  const before = await first();
  await page
    .getByLabel("Everyday headline", { exact: true })
    .fill("Maya shouldn't lose a sale to a broken link.");
  if ((await first()) !== before) throw Error("Developer changed");
  await slider.press("Home");
  await page.getByText("Clear both headlines",{exact:true}).click();
  await page.getByText("Review", { exact: true }).click();
  await page.getByText("Approve proofs").click();
  const download = page.waitForEvent("download", { timeout: 5000 });
  await page.getByText("Export PNG").click();
  await (await download).saveAs("../evidence/check.png");
  await page
    .getByLabel("Everyday headline", { exact: true })
    .fill("x".repeat(65));
  await page.getByRole("alert").waitFor();
  if (await page.getByText("Export PNG").count())
    throw Error("approval persisted");
  await page.getByRole("combobox", { name: "Campaign" }).selectOption("1");
  await slider.press("End");
  await snap("bike");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => scrollTo(0, 0));
  await snap("mobile");
  console.log("walkthrough passed");
  await page.close();
} finally {
  await browser.close();
}
