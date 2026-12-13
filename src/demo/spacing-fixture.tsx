// A minimal catalog entry for the spacing tests: the date picker's popup has
// no duplicate inline calendar here, and a right-placed tooltip keeps the
// neighbouring cards out of the measured gap.
import { mount, Text, View } from "nsh";
import { Button, DatePicker, Tooltip } from "../ui";

function SpacingFixture() {
  return (
    <View style={{ flexDirection: "column", gap: 24, padding: 40, alignItems: "flex-start" }}>
      <DatePicker label="Fixture due date" defaultValue="2026-12-03" />
      <Tooltip content="Fixture tooltip" placement="right">
        <Button label="Fixture hover" />
      </Tooltip>
      <Text>Fixture ready</Text>
    </View>
  );
}

mount(SpacingFixture);
