import { expect, open, test } from "nsh/test";
import { droppedFileSize } from "./src/ui/file-size";
import { flipCrop } from "./src/ui/cropper";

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

const cropValue = (app: Awaited<ReturnType<typeof open>>): string =>
  app.accessibility("role:adjustable[Crop area]")?.value ?? "";

const cropRatio = (value: string): number => {
  const match = value.match(/(\d+)\s*×\s*(\d+)/);
  return match ? Number(match[1]) / Number(match[2]) : 0;
};

test("crop handles sit on the crop selection, not the viewport", async () => {
  const app = await open("./App.tsx");
  await app.press(fileInputSection);
  await app.waitFor("role:adjustable[Crop area]");
  const selection = app.layout("role:adjustable[Crop area]");
  const handle = app.layout("role:adjustable[Resize crop se]");
  if (selection === null || handle === null) throw new Error("crop selection or handle missing");
  expect(handle.x).toBeGreaterThan(selection.x + selection.width - 24);
  expect(handle.x).toBeLessThan(selection.x + selection.width + 24);
  expect(handle.y).toBeGreaterThan(selection.y + selection.height - 24);
  expect(handle.y).toBeLessThan(selection.y + selection.height + 24);
});

test("rotation and flip keep the requested 16:9 ratio", async () => {
  const app = await open("./App.tsx");
  await app.press(fileInputSection);
  await app.waitFor("role:adjustable[Crop area]");
  expect(Math.abs(cropRatio(cropValue(app)) - 16 / 9)).toBeLessThan(0.02);
  await app.press("role:button[Rotate image 90 degrees]");
  expect(Math.abs(cropRatio(cropValue(app)) - 16 / 9)).toBeLessThan(0.02);
  await app.press("role:button[Flip image horizontally]");
  expect(Math.abs(cropRatio(cropValue(app)) - 16 / 9)).toBeLessThan(0.02);
});

test("picker tooLarge is rejected even when maxSize is unset", async () => {
  const app = await open("./App.tsx", {
    modules: {
      nsh: {
        "Picker.pickFiles": () => [
          { file: null, name: "huge.iso", size: 700 * 1024 * 1024, type: "application/octet-stream", status: "tooLarge" },
        ],
      },
    },
  });
  await app.press(fileInputSection);
  await app.press("Browse files");
  await app.waitFor("huge.iso: too-large");
  expect(app.texts()).toContain("1 file rejected");
  expect(app.shows("huge.iso")).toBe(false);
});

test("a web drop rejects on the file's bytes, not the reported size", () => {
  const bytes = droppedFileSize({ file: { size: 2048 } as File, size: 0 });
  expect(bytes).toBe(2048);
  expect(bytes > 1024).toBe(true);
  expect(droppedFileSize({ file: null, size: 0 })).toBe(0);
});

test("an unreadable clipboard file is rejected, not added", async () => {
  const app = await open("./App.tsx", {
    modules: {
      nsh: {
        "Clipboard.readFiles": () => ["file:///definitely-not-here.png"],
        "Clipboard.readImage": () => null,
      },
    },
  });
  await app.press(fileInputSection);
  await app.press("Paste");
  await app.waitFor("definitely-not-here.png: read-failed");
  expect(app.shows("definitely-not-here.png")).toBe(false);
});

test("reduce motion keeps a stable accessible name", async () => {
  const app = await open("./App.tsx");
  await app.press(fileInputSection);
  await app.waitFor("role:switch[Reduce motion]");
  expect(app.accessibility("role:switch[Reduce motion]")).not.toBeNull();
});

test("flip mirrors the display axis that matches the image-space flip", () => {
  const crop = { x: 84, y: 96, width: 243, height: 432 };
  const natural = { width: 768, height: 432 };
  // No rotation: a horizontal flip mirrors x.
  const unrotated = flipCrop(crop, natural, 0, true);
  expect(unrotated.x).toBe(768 - 84 - 243);
  expect(unrotated.y).toBe(96);
  // 90°: the display is 432×768 and a horizontal image-space flip mirrors y.
  const rotated = flipCrop(crop, natural, 90, true);
  expect(rotated.x).toBe(84);
  expect(rotated.y).toBe(768 - 96 - 432);
  const rotatedVertical = flipCrop(crop, natural, 90, false);
  expect(rotatedVertical.x).toBe(432 - 84 - 243);
  expect(rotatedVertical.y).toBe(96);
});

test("cancelling or rejecting a pick keeps the current attachment", async () => {
  const app = await open("./App.tsx");
  await app.press(fileInputSection);
  await app.waitFor("vendor-contract.pdf");
  app.onPick(() => []);
  await app.press("Browse files");
  expect(app.shows("vendor-contract.pdf")).toBe(true);
  app.onPick(() => [
    { name: "malware.exe", type: "application/x-msdownload", data: new Uint8Array([1, 2, 3]) },
  ]);
  await app.press("Browse files");
  expect(app.shows("vendor-contract.pdf")).toBe(true);
});
