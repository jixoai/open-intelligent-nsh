import { expect, open, test } from "nsh/test";

const fileInputSection = "Files & preferences";

test("file input accepts a picked file and rejects the wrong type", async () => {
  const app = await open("./App.tsx");
  await app.press(fileInputSection);
  app.onPick(() => [
    { name: "brief.pdf", type: "application/pdf", data: new Uint8Array([37, 80, 68, 70]) },
    { name: "malware.exe", type: "application/x-msdownload", data: new Uint8Array([1, 2, 3]) },
  ]);
  await app.press("Browse files");
  await app.waitFor("brief.pdf");
  expect(app.texts()).toContain("brief.pdf");
  expect(app.texts()).toContain("1 file rejected");
  expect(app.texts()).toContain("malware.exe: file-type");
  await app.press("Remove brief.pdf");
  expect(app.shows("brief.pdf")).toBe(false);
});

test("file input removes an initial attachment and keeps the count honest", async () => {
  const app = await open("./App.tsx");
  await app.press(fileInputSection);
  await app.waitFor("vendor-contract.pdf");
  await app.press("Remove vendor-contract.pdf");
  expect(app.shows("vendor-contract.pdf")).toBe(false);
  expect(app.texts().some((text) => text.includes("2 / 5 files"))).toBe(true);
});

test("image cropper reports a crop and changes it on rotate", async () => {
  const app = await open("./App.tsx");
  await app.press(fileInputSection);
  await app.waitFor("role:adjustable[Crop area]");
  const before = app.accessibility("role:adjustable[Crop area]")?.value ?? "";
  expect(before.length).toBeGreaterThan(0);
  await app.press("role:button[Rotate image 90 degrees]");
  const after = app.accessibility("role:adjustable[Crop area]")?.value ?? "";
  expect(after).not.toBe(before);
  await app.drag("role:adjustable[Crop area]", { x: -24, y: 0 });
  const moved = app.accessibility("role:adjustable[Crop area]")?.value ?? "";
  expect(moved).not.toBe(after);
});

test("preferences restore, persist appearance and persist the file view", async () => {
  const key = "open-intelligent.preferences";
  const app = await open("./App.tsx", {
    storage: {
      [key]: JSON.stringify({ appearance: "dark", view: "grid", density: "compact", reduceMotion: false }),
    },
  });
  await app.press(fileInputSection);
  await app.waitFor("Live preview · grid · compact");
  await app.press("List");
  await app.waitUntil(() => app.storage()[key]?.includes('"view":"list"') === true);
  await app.waitFor("Live preview · list · compact");
  await app.press("Light");
  await app.waitUntil(() => app.storage()[key]?.includes('"appearance":"light"') === true);
  expect(app.storage()[key]).toContain('"appearance":"light"');
});

test("file input accepts a file dropped from the desktop", async () => {
  const app = await open("./App.tsx", { platform: "macos" });
  await app.press(fileInputSection);
  await app.dropFiles("role:button[File drop area. Drop files here or use Browse files.]", [
    "docs/screenshots/01-foundations.png",
  ]);
  await app.waitFor("01-foundations.png");
  expect(app.texts()).toContain("01-foundations.png");
});
