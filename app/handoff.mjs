import { chromium } from "playwright";
import fs from "node:fs";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 1360, height: 900 },
    recordVideo: { dir: "../evidence", size: { width: 1360, height: 900 } },
  });
  p.setDefaultTimeout(9000);
  p.on("pageerror", console.error);
  await p.goto(new URL("#checkout",process.argv[2] || "http://127.0.0.1:5173").href);
  await p.getByText("Import a campaign").click();
  await p.getByLabel("Campaign JSON").fill("{}");
  await p.getByText("Import draft").click();
  await p.getByRole("alert").waitFor();
  await p
    .getByLabel("Campaign JSON")
    .fill(fs.readFileSync("../evidence/pickup.json", "utf8"));
  await p.getByText("Import draft").click();
  await p.getByText("Imported draft · Source and revision").click();
  const before = await p
    .getByLabel("Developer headline", { exact: true })
    .inputValue();
  await p.getByText("Imported draft · Source and revision").click();
  await p.getByRole("tab", { name: "Everyday" }).click();
  await p.waitForTimeout(1100);
  await p
    .getByLabel("Everyday headline", { exact: true })
    .fill("The cake is ready. Did anyone tell Dad?");
  await p.getByRole("tab", { name: "Both" }).click();
  if (
    (await p.getByLabel("Developer headline", { exact: true }).inputValue()) !==
    before
  )
    throw Error("changed");
  await p.getByText("Review proofs").click();
  await p.waitForTimeout(1500);
  await p.screenshot({ path: "../evidence/handoff.jpg" });
  await p.close();
  console.log("Bakery imported, only everyday changed. Stopped at approval.");
} finally {
  await b.close();
}
