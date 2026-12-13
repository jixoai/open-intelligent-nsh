import { expect, open, test } from "nsh/test";
import { parseStatJson } from "./src/ui/data";

test("parseStatJson accepts the documented plain-JSON face", () => {
  const parsed = parseStatJson({
    label: "Deploys",
    value: "128",
    delta: "+12%",
    detail: "vs last week",
    trend: "up",
    icon: "activity",
    ignored: "extra keys stay out of the component props",
  });
  expect(parsed.ok).toBe(true);
  if (parsed.ok) {
    expect(parsed.props).toEqual({
      label: "Deploys",
      value: "128",
      delta: "+12%",
      detail: "vs last week",
      trend: "up",
      icon: "activity",
    });
  }
});

test("parseStatJson rejects non-objects, missing fields and bad enums", () => {
  expect(parseStatJson(null).ok).toBe(false);
  expect(parseStatJson([]).ok).toBe(false);
  expect(parseStatJson({ value: "1" }).ok).toBe(false);
  expect(parseStatJson({ label: "x", value: 1 }).ok).toBe(false);
  expect(parseStatJson({ label: "x", value: "1", trend: "sideways" }).ok).toBe(false);
  expect(parseStatJson({ label: "x", value: "1", icon: "not-an-icon" }).ok).toBe(false);
});

test("StatFromJson renders valid JSON and degrades invalid JSON readably", async () => {
  const app = await open("./src/json-stat-fixture.tsx");
  expect(app.shows("id:json-stat-valid")).toBe(true);
  expect(app.texts()).toContain("Deploys");
  expect(app.texts()).toContain("128");
  expect(app.texts()).toContain("+12%");
  expect(app.texts()).toContain("vs last week");
  // Two invalid payloads, both rendered by the fallback rather than throwing.
  expect(app.texts()).toContain("JSON 降级：Stat props.value 必须是非空字符串。");
  expect(app.texts()).toContain("JSON 降级：Stat props.icon 不是已知图标：not-an-icon。");
});