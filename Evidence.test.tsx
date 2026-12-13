import { expect, open, test } from "nsh/test";

// Popup-spacing evidence for issue #241 P1: the same seven catalog states that
// scripts/screenshots.mjs captures, at the same 1400×1000 viewport, drawn at 2x
// by the macOS host. Each test also asserts the state it opened, so it is a
// real regression test headless; only the PNG writing needs a drawing host.
//
//   nsh test --target macos Evidence.test.tsx     # assertions + PNGs
//   nsh test                                      # assertions only (headless draws nothing)
const OUT = "docs/screenshots/evidence/241-p1-popup-spacing/after";
const viewport = { width: 1400, height: 1000, platform: "macos" } as const;
type App = Awaited<ReturnType<typeof open>>;

const shot = async (app: App, name: string) => {
  await app.wait(350);
  try {
    await app.screenshot(`${OUT}/${name}.png`);
  } catch (error) {
    // Headless runs lay the app out but draw nothing; the assertions above it
    // still hold, so the pair is regenerated with `--target macos`.
    const message = String((error as Error).message ?? error);
    if (!message.includes("needs a real platform")) throw error;
    console.log(`headless: ${name}.png not drawn`);
  }
};

test("06-select-open: select popup lists its role options", async () => {
  const app = await open("./App.tsx", viewport);
  await app.press("Selection");
  await app.wait(300);
  await app.press("label:Role");
  expect(app.texts()).toContain("Administrator");
  await shot(app, "06-select-open");
});

test("08-dialog-open: dialog shows its title and body", async () => {
  const app = await open("./App.tsx", viewport);
  await app.press("Overlays");
  await app.wait(300);
  await app.press("role:button[Project details]");
  expect(app.texts()).toContain("Review the details before continuing.");
  await shot(app, "08-dialog-open");
});

test("09-drawer-open: drawer shows its title and filters", async () => {
  const app = await open("./App.tsx", viewport);
  await app.press("Overlays");
  await app.wait(300);
  await app.press("role:button[Filters]");
  expect(app.texts()).toContain("3 filters active");
  await shot(app, "09-drawer-open");
});

test("10-popover-open: popover shows its description", async () => {
  const app = await open("./App.tsx", viewport);
  await app.press("Overlays");
  await app.wait(300);
  await app.press("role:button[Display options]");
  expect(app.texts()).toContain("Applied to this view only.");
  await shot(app, "10-popover-open");
});

test("11-tooltip-hover: hovering the deploy button shows its tooltip", async () => {
  const app = await open("./App.tsx", viewport);
  await app.press("Overlays");
  await app.wait(300);
  await app.hover("role:button[Deploy]");
  await app.wait(900);
  expect(app.texts()).toContain("Deploy this build");
  await shot(app, "11-tooltip-hover");
});

test("13-menu-open: the actions menu lists its items", async () => {
  const app = await open("./App.tsx", viewport);
  await app.press("Menus & search");
  await app.wait(300);
  await app.press("role:button[Actions]");
  expect(app.texts()).toContain("Duplicate");
  await shot(app, "13-menu-open");
});

test("15-datepicker-open: the date picker opens its calendar", async () => {
  const app = await open("./App.tsx", viewport);
  await app.press("Dates & time");
  await app.wait(300);
  await app.press("label:Due date");
  await app.wait(300);
  // The popup's calendar is the second one; the inline demo calendar is first.
  expect(app.count("text:Su")).toBe(2);
  await shot(app, "15-datepicker-open");
});
