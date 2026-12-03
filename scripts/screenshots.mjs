// Real screenshots of the packaged web build. Requires playwright-core and a
// Chromium/Chrome binary; see README "Evidence".
//
//   nsh package --target web -o dist/web
//   (cd "dist/web/Open Intelligent NSH" && python3 -m http.server 13691 --bind 127.0.0.1)
//   NODE_PATH=<dir with playwright-core> node scripts/screenshots.mjs
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const base = process.env.BASE_URL ?? "http://127.0.0.1:13691";
const out = new URL("../docs/screenshots/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1.5 });
page.on("pageerror", (error) => console.log("pageerror:", error.message));
await page.goto(base, { waitUntil: "networkidle" });
await page.waitForTimeout(1000);

const shot = async (name) => {
  await page.screenshot({ path: `${out}${name}.png` });
  console.log("saved", `${name}.png`);
};
const section = async (name) => {
  await page.getByText(name, { exact: true }).first().click();
  await page.waitForTimeout(650);
};
const wheel = async (delta) => {
  await page.mouse.move(900, 720);
  await page.mouse.wheel(0, delta);
  await page.waitForTimeout(500);
};
const clickText = async (text) => {
  const box = await page.getByText(text, { exact: true }).first().boundingBox();
  if (!box) throw new Error(`no box for ${text}`);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};

// 1. Foundations, then a real hover state on an outline button.
await shot("01-foundations");
const outline = page.getByRole("button", { name: "Outline", exact: true }).first();
await outline.hover();
await page.waitForTimeout(450);
await shot("02-foundations-hover");

// 2. Forms, top and lower half.
await section("Form controls");
await shot("03-forms");
await wheel(820);
await shot("04-forms-lower");

// 3. Selection with an open select popup.
await section("Selection");
await shot("05-selection");
const selectValue = page.getByText("Editor", { exact: true }).first();
await selectValue.click();
await page.waitForTimeout(500);
await shot("06-select-open");
await page.keyboard.press("Escape");
await page.waitForTimeout(300);

// 4. Overlays: dialog, drawer, popover, tooltip.
await section("Overlays");
await shot("07-overlays");
await clickText("Open dialog");
await page.waitForTimeout(700);
await shot("08-dialog-open");
await page.keyboard.press("Escape");
await page.waitForTimeout(500);
await clickText("Delete project");
await page.waitForTimeout(700);
await shot("08b-alert-open");
await page.keyboard.press("Escape");
await page.waitForTimeout(500);
await clickText("Open drawer");
await page.waitForTimeout(700);
await shot("09-drawer-open");
await page.keyboard.press("Escape");
await page.waitForTimeout(500);
await page.getByRole("button", { name: "Display options", exact: true }).first().click();
await page.waitForTimeout(600);
await shot("10-popover-open");
await page.keyboard.press("Escape");
await page.waitForTimeout(400);
const deploy = page.getByRole("button", { name: "Deploy", exact: true }).first();
await deploy.hover();
await page.waitForTimeout(900);
await shot("11-tooltip-hover");

// 5. Menus: an open menu and the command palette.
await section("Menus & search");
await shot("12-menus");
await page.getByRole("button", { name: "Actions", exact: true }).first().click();
await page.waitForTimeout(600);
await shot("13-menu-open");
await page.keyboard.press("Escape");
await page.waitForTimeout(300);

// 6. Dates: an open date picker.
await section("Dates & time");
await shot("14-dates");
await clickText("2026-12-03");
await page.waitForTimeout(700);
await shot("15-datepicker-open");
await page.keyboard.press("Escape");
await page.waitForTimeout(300);

// 7. Navigation, then the tree at the lower end.
await section("Navigation");
await shot("16-navigation");
await wheel(780);
await shot("17-tree");

// 8. Data: top table and lower charts/waterfall.
await section("Data display");
await shot("18-data");
await wheel(760);
await shot("19-data-lower");

// 9. Media, then files, the cropper and preferences.
await section("Media & layout");
await shot("20-media");
await section("Files & preferences");
await page.waitForTimeout(1400);
await shot("21-files");
await page.getByRole("button", { name: "Crop image", exact: true }).click();
await page.waitForTimeout(1400);
await shot("21b-cropper-result");
await page.getByRole("button", { name: "Rotate image 90 degrees", exact: true }).click();
await page.getByRole("button", { name: "Flip image horizontally", exact: true }).click();
await page.waitForTimeout(400);
await page.getByRole("button", { name: "Crop image", exact: true }).click();
await page.waitForTimeout(3000);
await shot("21d-cropper-rotate-flip");
await page.getByRole("button", { name: "Grid", exact: true }).first().click();
await page.getByRole("button", { name: "Compact", exact: true }).first().click();
await page.waitForTimeout(400);
await wheel(620);
await shot("21c-preferences-grid");

// The small FileInput caps at 1 KB. Dispatch a real browser drop with a 4 KB
// File so the regression proves the bytes, not the reported size, are used.
const smallDrop = page.getByRole("button", { name: "Small file drop area. Drop one image up to 1 KB." });
await smallDrop.evaluate((el) => {
  const data = new DataTransfer();
  data.items.add(new File([new Uint8Array(4096)], "web-drop.png", { type: "image/png" }));
  el.dispatchEvent(new DragEvent("dragenter", { bubbles: true, cancelable: true, dataTransfer: data }));
  el.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: data }));
  el.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: data }));
});
await page.waitForTimeout(700);
if ((await page.getByText("web-drop.png: too-large", { exact: true }).count()) === 0) {
  throw new Error("web drop did not reject the 4 KB file against the 1 KB cap");
}
await smallDrop.scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await shot("21e-web-drop-reject");

// 10. Narrow viewport (responsive shell).
await page.setViewportSize({ width: 900, height: 1000 });
await section("Foundations");
await page.waitForTimeout(500);
await shot("22-narrow");

await browser.close();
console.log("done");
