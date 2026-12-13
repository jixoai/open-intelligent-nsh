import { expect, open, test } from "nsh/test";
import { density, space } from "./src/ui/tokens";
import { menuRow } from "./src/ui/styles";

// The Open Intelligent popup spacing, measured through real layout instead of
// restated style objects: every assertion fails if the matching value is
// reverted. The +1s are the popup's 1px rim border in the glass finish.
const desktop = { width: 1400, height: 1000, platform: "macos" } as const;
const phone = { width: 390, height: 844, platform: "macos" } as const;
const fixture = { width: 900, height: 700, platform: "macos" } as const;
type App = Awaited<ReturnType<typeof open>>;

const box = (app: App, selector: string) => {
  const value = app.layout(selector);
  if (value === null) throw new Error(`missing layout: ${selector}`);
  return value;
};
const right = (rect: { x: number; width: number }) => rect.x + rect.width;
const bottom = (rect: { y: number; height: number }) => rect.y + rect.height;

test("popover keeps 16px padding and 8px content gaps", async () => {
  const app = await open("./App.tsx", desktop);
  await app.press("Overlays");
  await app.press("role:button[Display options]");
  const trigger = box(app, "role:button[Display options]");
  const title = box(app, "text:Display");
  const description = box(app, "text:Applied to this view only.");
  const checkbox = box(app, "role:checkbox[Show archived]");
  // minWidth 220 with 16px padding and a 1px border each side.
  expect(title.width).toBe(220 - 2 * (space.xl + 1));
  expect(title.y - bottom(trigger)).toBe(space.xl + 1);
  expect(description.y - bottom(title)).toBe(space.md);
  expect(checkbox.y - bottom(description)).toBe(space.md);
});

test("hover card keeps 16px padding and 8px gaps", async () => {
  const app = await open("./App.tsx", desktop);
  await app.press("Overlays");
  await app.hover("role:link[@hollis]");
  await app.wait(500);
  const trigger = box(app, "role:link[@hollis]");
  const title = box(app, "text:Hollis Grant");
  const subtitle = box(app, "text:Design engineer on the payments team");
  const body = box(app, "text:Works on billing and onboarding. Usually replies within an hour.");
  const message = box(app, "role:button[Message]");
  // width 280 with 16px padding and a 1px border each side.
  expect(title.width).toBe(280 - 2 * (space.xl + 1));
  expect(title.y - bottom(trigger)).toBe(space.xl + 1);
  expect(subtitle.y - bottom(title)).toBe(space.md);
  expect(body.y - bottom(subtitle)).toBe(space.md);
  expect(message.y - bottom(body)).toBe(space.md);
});

test("tooltip keeps 8px horizontal padding", async () => {
  const app = await open("./src/demo/spacing-fixture.tsx", fixture);
  await app.hover("role:button[Fixture hover]");
  await app.wait(900);
  const trigger = box(app, "role:button[Fixture hover]");
  const label = box(app, "text:Fixture tooltip");
  // Side placement: the native 4px gap, the 1px border, then the 8px padding.
  expect(label.x - right(trigger)).toBe(space.md + 5);
});

test("menu, autocomplete and trigger menu rows keep 30px height and 8px inset", async () => {
  expect(menuRow()).toMatchObject({ height: density.rowHeight, paddingHorizontal: space.md });

  const menus = await open("./App.tsx", desktop);
  await menus.press("Menus & search");
  await menus.press("role:button[Actions]");
  const item = box(menus, "role:menuitem[Rename]");
  const itemText = box(menus, "text:Rename");
  expect(item.height).toBe(density.rowHeight);
  // 8px row inset, a 14px icon, then the row's 6px gap.
  expect(itemText.x - item.x).toBe(space.md + 14 + space.sm);

  const autocomplete = await open("./App.tsx", desktop);
  await autocomplete.press("Selection");
  await autocomplete.type("label:City", "o");
  const sanFrancisco = box(autocomplete, "text:San Francisco");
  const newYork = box(autocomplete, "text:New York");
  const tokyo = box(autocomplete, "text:Tokyo");
  // The suggestion stack keeps its own 1px separator gap between the rows.
  expect(newYork.y - sanFrancisco.y).toBe(density.rowHeight + 1);
  expect(tokyo.y - newYork.y).toBe(density.rowHeight + 1);

  const trigger = await open("./App.tsx", desktop);
  await trigger.press("Menus & search");
  await trigger.type("label:Message", "@");
  const ada = box(trigger, "text:Ada Lovelace");
  const grace = box(trigger, "text:Grace Hopper");
  const alan = box(trigger, "text:Alan Turing");
  expect(grace.y - ada.y).toBe(density.rowHeight);
  expect(alan.y - grace.y).toBe(density.rowHeight);
});

test("command search keeps 40px height and rows keep 30px", async () => {
  const app = await open("./App.tsx", desktop);
  await app.press("Menus & search");
  const search = box(app, "text:Search commands…");
  const group = box(app, "text:Create");
  const first = box(app, "text:New file");
  const second = box(app, "text:New folder");
  expect(search.height).toBe(space["4xl"]);
  // The search text starts after the 12px bar inset, the 14px icon and the 6px
  // gap; the group label after the list's 4px inset and its own 6px header inset.
  expect(search.x - group.x).toBe(space.lg + 14 + space.sm - (space.xs + space.sm));
  expect(second.y - first.y).toBe(density.rowHeight);
});

test("dialog, alert dialog and drawer keep 16px content gaps", async () => {
  const dialog = await open("./App.tsx", phone);
  await dialog.press("Overlays");
  await dialog.press("role:button[Project details]");
  const dialogDescription = box(dialog, "text:Review the details before continuing.");
  const dialogBody = box(dialog, "text:Name");
  expect(dialogBody.y - bottom(dialogDescription)).toBe(space.xl);

  const alert = await open("./App.tsx", phone);
  await alert.press("Overlays");
  await alert.press("role:button[Delete this project?]");
  const alertDescription = box(alert, "text:The project and its files will be deleted for everyone. This action cannot be undone.");
  const cancel = box(alert, "role:button[Cancel]");
  expect(cancel.y - bottom(alertDescription)).toBe(space.xl);

  const drawer = await open("./App.tsx", phone);
  await drawer.press("Overlays");
  await drawer.press("role:button[Filters]");
  const drawerDescription = box(drawer, "text:Narrow down the results. Changes apply immediately.");
  const filter = box(drawer, "role:checkbox[Only failing runs]");
  expect(filter.y - bottom(drawerDescription)).toBe(space.xl);
});

test("date picker popup keeps 12px padding", async () => {
  const app = await open("./src/demo/spacing-fixture.tsx", fixture);
  await app.press("label:Fixture due date");
  await app.wait(300);
  const trigger = box(app, "label:Fixture due date");
  const weekday = box(app, "text:Su");
  // The calendar's own inset plus the popup's 12px padding and 1px border.
  expect(weekday.x - trigger.x).toBe(space.lg + 5);
  expect(weekday.y - bottom(trigger)).toBe(space.lg * 3 + 3);
});

test("toast keeps 10px by 14px padding", async () => {
  const app = await open("./App.tsx", desktop);
  await app.press("Overlays");
  const toast = box(app, "role:alert[Settings saved]");
  const title = box(app, "text:Settings saved");
  // 14px inline, then the 24px tone badge and the 8px row gap, less the text's
  // own 3px lead: the 10px block padding plus the 1px rim border, inside the
  // 24px badge's 60px row.
  expect(title.x - toast.x).toBe(density.toastPaddingX + 24 + space.md + 1);
  expect(title.y - toast.y).toBe(density.toastPaddingY + 1);
  expect(toast.height).toBe(60);
});

test("navigation menu popup tightens to 4px", async () => {
  const app = await open("./App.tsx", desktop);
  await app.press("Navigation");
  await app.press("role:button[Guides]");
  const link = box(app, "text:Introduction");
  const tokens = box(app, "text:Design tokens");
  // width 300 with the 4px padding, a 1px border, the row's 6px inset and a
  // 34px icon column; 244 is 4px wider than the 240 the old 6px padding gave.
  expect(link.width).toBe(300 - 2 * (space.xs + 1 + space.sm) - 34);
  expect(link.width).toBe(244);
  expect(tokens.x).toBe(link.x);
});