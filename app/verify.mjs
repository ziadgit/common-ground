import { chromium } from "playwright";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1360, height: 850 } });
  p.setDefaultTimeout(45000);
  p.on("pageerror", console.error);
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  const url = process.argv[2] || "http://127.0.0.1:5173/";
  await p.goto(new URL("#checkout",url).href);
  await p.getByText("Studio model").click();
  await p.locator(".stage canvas").waitFor();
  await p.waitForFunction(
    () => document.querySelector(".stage canvas")?.width > 500,
  );
  await p.waitForTimeout(1600);
  await p.screenshot({ path: "../evidence/model.jpg" });
  await p.getByRole("button", { name: "Close model" }).click();
  await p.getByText("Clear both headlines",{exact:true}).click();
  await p.getByText("Review", { exact: true }).click();
  await p.getByText("Approve proofs").click();
  const sheet = p.waitForEvent("download");
  await p.getByText("Review sheet").click();
  await (await sheet).saveAs("../evidence/sheet.png");
  await p.goto(url + "?flat#appointment");
  await p.getByText("Illustrative angle preview").waitFor();
  await p.getByRole("slider").press("End");
  await p.screenshot({ path: "../evidence/flat.jpg" });
  await p.context().setOffline(true);
  await p.getByRole("slider").press("Home");
  await p.getByRole("tab", { name: "Everyday" }).click();
  await p
    .getByLabel("Everyday headline", { exact: true })
    .fill("Where is the appointment email?");
  await p.getByText("Review proofs").click();
  await p.getByText("Approve proofs").waitFor();
  console.log("Model, sheet, fallback and offline editing OK");
} finally {
  await b.close();
}
