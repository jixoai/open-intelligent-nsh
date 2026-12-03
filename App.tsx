import { mount, signal } from "nsh";
import { DemoShell, sections, type SectionId } from "./src/demo/shell";
import { FoundationsSection } from "./src/demo/sections-foundations";
import { FormsSection } from "./src/demo/sections-forms";
import { OverlaysSection, SelectionSection, MenusSection } from "./src/demo/sections-menus";
import { DatesSection } from "./src/demo/sections-dates";
import { NavigationSection } from "./src/demo/sections-navigation";
import { DataSection } from "./src/demo/sections-data";
import { MediaSection } from "./src/demo/sections-media";
import { FilesSection } from "./src/demo/sections-files";

const copy: Record<SectionId, { title: string; description: string }> = {
  foundations: {
    title: "Foundations",
    description: "Actions, status, surfaces and the loading/empty vocabulary of the solid-glass system.",
  },
  forms: {
    title: "Form controls",
    description: "Native typing, focus and validation wrapped in the glass field shell.",
  },
  selection: {
    title: "Selection",
    description: "Select, combobox, autocomplete, listbox, segmented control and toolbars.",
  },
  overlays: {
    title: "Overlays",
    description: "Dialog, alert dialog, drawer, popover, tooltip, hover card and toast.",
  },
  menus: {
    title: "Menus & search",
    description: "Menus, menubar, command palette and caret-triggered suggestions.",
  },
  dates: {
    title: "Dates & time",
    description: "Calendar, date picker, typed date and segmented time fields.",
  },
  navigation: {
    title: "Navigation",
    description: "Tabs, accordion, collapsible, pagination, navigation menu and tree.",
  },
  data: {
    title: "Data display",
    description: "A virtualized Rust DataTable, Canvas charts, stats, timeline and waterfall.",
  },
  media: {
    title: "Media & layout",
    description: "Carousel, color picker, resizable panels, scroll area and images.",
  },
  files: {
    title: "Files & preferences",
    description: "File intake, a pixel cropper and preferences that persist across launches.",
  },
};

function App() {
  const section = signal<SectionId>("foundations");
  const current = () => copy[section()];
  return (
    <DemoShell
      section={section()}
      onSection={(id) => section.set(id)}
      title={current().title}
      description={current().description}
    >
      {section() === "foundations" ? <FoundationsSection /> : null}
      {section() === "forms" ? <FormsSection /> : null}
      {section() === "selection" ? <SelectionSection /> : null}
      {section() === "menus" ? <MenusSection /> : null}
      {section() === "overlays" ? <OverlaysSection /> : null}
      {section() === "dates" ? <DatesSection /> : null}
      {section() === "navigation" ? <NavigationSection /> : null}
      {section() === "data" ? <DataSection /> : null}
      {section() === "media" ? <MediaSection /> : null}
      {section() === "files" ? <FilesSection /> : null}
    </DemoShell>
  );
}

mount(App);
