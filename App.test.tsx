import { expect, open, test } from "nsh/test";

test("renders the foundations catalog", async () => {
  const app = await open("./App.tsx");
  const texts = app.texts();
  expect(texts).toContain("Foundations");
  expect(texts).toContain("Solid");
  expect(texts).toContain("Badge");
  expect(texts).toContain("Deployment");
});

test("presses a button and updates its state", async () => {
  const app = await open("./App.tsx");
  expect(app.texts()).toContain("Pressed 0 times");
  await app.press("Solid");
  expect(app.texts()).toContain("Pressed 1 times");
});

test("opens the dialog from its trigger", async () => {
  const app = await open("./App.tsx");
  await app.press("Overlays");
  await app.press("role:button[Project details]");
  expect(app.texts()).toContain("Project details");
  expect(app.texts()).toContain("Review the details before continuing.");
});

test("opens the select and lists its options", async () => {
  const app = await open("./App.tsx");
  await app.press("Selection");
  await app.press("label:Role");
  expect(app.texts()).toContain("Administrator");
});
