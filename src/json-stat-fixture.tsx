// Test fixture for the JSON-safe Stat face: a valid plain-JSON payload and
// two invalid ones. It exists so the NSH test host can prove the component
// renders from JSON and that bad payloads degrade to readable text.
import { mount, Text, View } from "nsh";
import { StatFromJson } from "./ui";
import { color } from "./ui/tokens";

const valid = {
  label: "Deploys",
  value: "128",
  delta: "+12%",
  detail: "vs last week",
  trend: "up",
  icon: "activity",
};

const invalidFallback = (reason: string) => (
  <Text testID="json-stat-error" style={{ color: color.mutedForeground }}>
    {`JSON 降级：${reason}`}
  </Text>
);

function Fixture() {
  return (
    <View style={{ flexDirection: "column", gap: 16, padding: 24 }}>
      <View testID="json-stat-valid">
        <StatFromJson json={valid} />
      </View>
      <StatFromJson json={{ label: "Broken", value: 7 }} fallback={invalidFallback} />
      <StatFromJson json={{ label: "Bad icon", value: "1", icon: "not-an-icon" }} fallback={invalidFallback} />
    </View>
  );
}

mount(Fixture);