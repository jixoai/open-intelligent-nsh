import type { JSX, StyleProp, ViewStyle } from "nsh";
import { Scroll, Text, View } from "nsh";
import { Badge, IconButton, Kbd } from "../ui/primitives";
import { Icon, type IconName } from "../ui/icons";
import { alpha, color, radius, space, typeScale, weight } from "../ui/tokens";
import { glassCard, glassPanel } from "../ui/styles";

export type SectionId =
  | "foundations" | "forms" | "selection" | "overlays" | "menus"
  | "dates" | "navigation" | "data" | "media" | "files";

export const sections: { id: SectionId; label: string; icon: IconName; count: string }[] = [
  { id: "foundations", label: "Foundations", icon: "sparkles", count: "18" },
  { id: "forms", label: "Form controls", icon: "sliders", count: "16" },
  { id: "selection", label: "Selection", icon: "check-circle", count: "7" },
  { id: "overlays", label: "Overlays", icon: "layers", count: "7" },
  { id: "menus", label: "Menus & search", icon: "menu", count: "7" },
  { id: "dates", label: "Dates & time", icon: "calendar", count: "4" },
  { id: "navigation", label: "Navigation", icon: "panel-left", count: "7" },
  { id: "data", label: "Data display", icon: "bar-chart", count: "8" },
  { id: "media", label: "Media & layout", icon: "image", count: "4" },
  { id: "files", label: "Files & preferences", icon: "folder", count: "3" },
];

export function DemoShell(props: {
  section: SectionId;
  onSection: (id: SectionId) => void;
  children: JSX.Element;
  title: string;
  description: string;
}) {
  return (
    <View
      style={{
        flex: 1,
        flexDirection: "row",
        backgroundColor: color.background,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          pointerEvents: "none",
          position: "absolute",
          top: -260,
          left: 120,
          width: 760,
          height: 520,
          borderRadius: radius.pill,
          backgroundImage: `radial-gradient(circle, ${alpha(color.brand, 0.10)} 0%, transparent 68%)`,
        }}
      />
      <View
        style={{
          pointerEvents: "none",
          position: "absolute",
          bottom: -300,
          right: -120,
          width: 720,
          height: 600,
          borderRadius: radius.pill,
          backgroundImage: `radial-gradient(circle, ${alpha(color.chart3, 0.08)} 0%, transparent 68%)`,
        }}
      />
      <Sidebar section={props.section} onSection={props.onSection} />
      <View style={{ flex: 1, minWidth: 0, flexDirection: "column" }}>
        <TopBar title={props.title} description={props.description} section={props.section} />
        <Scroll
          style={{ flex: 1, minHeight: 0 }}
          contentStyle={{ paddingHorizontal: space["3xl"], paddingBottom: space["4xl"], gap: space["2xl"], flexDirection: "column" }}
          scrollbar={{
            mode: "hover",
            vertical: {
              style: { backgroundColor: "transparent", width: 10 },
              thumbStyle: { backgroundColor: alpha(color.foreground, 0.2), borderRadius: radius.pill, width: 6 },
            },
          }}
        >
          {props.children}
        </Scroll>
      </View>
    </View>
  );
}

function Sidebar(props: { section: SectionId; onSection: (id: SectionId) => void }) {
  return (
    <View
      style={{
        width: 236,
        flexDirection: "column",
        borderRightWidth: 1,
        borderRightColor: color.headerBorder,
        backgroundColor: color.sidebar,
        paddingHorizontal: space.md,
        paddingVertical: space.lg,
        gap: space.sm,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm, paddingHorizontal: space.sm, paddingBottom: space.lg }}>
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: 9,
            backgroundImage: `linear-gradient(140deg, ${color.brand}, ${alpha(color.chart3, 0.9)})`,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderColor: alpha("#ffffff", 0.25),
          }}
        >
          <Icon name="sparkles" size={15} tint="#ffffff" />
        </View>
        <View style={{ flexDirection: "column" }}>
          <Text style={{ fontSize: typeScale.sm, fontWeight: weight.semibold, color: color.foreground }}>Open Intelligent</Text>
          <Text style={{ fontSize: typeScale["2xs"], color: color.mutedForeground, letterSpacing: 0.6 }}>NSH COMPONENTS</Text>
        </View>
      </View>
      <Text style={{ fontSize: typeScale["2xs"], color: color.mutedForeground, paddingHorizontal: space.sm, paddingBottom: space.xs, letterSpacing: 0.6 }}>
        CATALOG
      </Text>
      {sections.map((entry) => {
        const active = () => props.section === entry.id;
        return (
          <View
            role="button"
            onPress={() => props.onSection(entry.id)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: space.sm,
              height: 32,
              paddingHorizontal: space.sm,
              borderRadius: radius.sm,
              backgroundColor: active() ? color.glassState : "transparent",
              borderWidth: 1,
              borderColor: active() ? color.glassStateEdge : "transparent",
            }}
            hoverStyle={active() ? undefined : { backgroundColor: color.hoverFaint }}
          >
            <Icon name={entry.icon} size={14} tint={active() ? color.foreground : color.mutedForeground} />
            <Text style={{ flex: 1, fontSize: typeScale.sm, color: active() ? color.foreground : color.mutedForeground, fontWeight: active() ? weight.medium : weight.regular }}>
              {entry.label}
            </Text>
            <Text style={{ fontSize: typeScale["2xs"], color: color.mutedForeground }}>{entry.count}</Text>
          </View>
        );
      })}
      <View style={{ flex: 1 }} />
      <View
        style={{
          borderRadius: radius.md,
          padding: space.sm,
          gap: space.xs,
          ...glassPanel(),
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color.success }} />
          <Text style={{ fontSize: typeScale["2xs"], color: color.mutedForeground }}>NSH 0.8 · solid glass</Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs }}>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
          <Text style={{ fontSize: typeScale["2xs"], color: color.mutedForeground }}>component search</Text>
        </View>
      </View>
    </View>
  );
}

function TopBar(props: { title: string; description: string; section: SectionId }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: space.lg,
        paddingHorizontal: space["3xl"],
        paddingVertical: space.xl,
        borderBottomWidth: 1,
        borderBottomColor: color.headerBorder,
        backgroundColor: alpha(color.background, 0.6),
      }}
    >
      <View style={{ flex: 1, flexDirection: "column", gap: 2 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
          <Text style={{ fontSize: typeScale["2xs"], color: color.mutedForeground, letterSpacing: 0.7 }}>
            OPEN INTELLIGENT UI → NSH
          </Text>
          <Badge variant="success" label="55 / 55 addressed" icon="check" />
        </View>
        <Text style={{ fontSize: typeScale["2xl"], fontWeight: weight.semibold, color: color.foreground }}>{props.title}</Text>
        <Text style={{ fontSize: typeScale.sm, color: color.mutedForeground, maxWidth: 720 }}>{props.description}</Text>
      </View>
      <IconButton icon="search" label="Search components" variant="ghost" />
      <IconButton icon="sun" label="Appearance" variant="ghost" />
      <IconButton icon="external-link" label="Open source repository" variant="ghost" />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: space.xs,
          height: 30,
          paddingHorizontal: space.lg,
          borderRadius: radius.pill,
          ...glassCard(),
        }}
      >
        <Icon name="git-branch" size={12} tint={color.mutedForeground} />
        <Text style={{ fontSize: typeScale.xs, color: color.foreground }}>main</Text>
        <Text style={{ fontSize: typeScale.xs, color: color.mutedForeground }}>v0.1.0</Text>
      </View>
    </View>
  );
}

export function SectionHeader(props: { title: string; description?: string; badge?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: "column", gap: 3 }, props.style ?? null]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
        <Text style={{ fontSize: typeScale.section, fontWeight: weight.semibold, color: color.foreground }}>{props.title}</Text>
        {props.badge !== undefined ? <Badge variant="secondary" label={props.badge} /> : null}
      </View>
      {props.description !== undefined ? (
        <Text style={{ fontSize: typeScale.sm, color: color.mutedForeground, maxWidth: 760 }}>{props.description}</Text>
      ) : null}
    </View>
  );
}

export function DemoCard(props: {
  title: string;
  description?: string;
  children: JSX.Element;
  wide?: boolean;
  badge?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        {
          width: props.wide ? "100%" : "48.5%",
          minWidth: props.wide ? 0 : 340,
          flexDirection: "column",
          gap: space.lg,
          padding: space.xl,
          borderRadius: radius.lg,
          ...glassCard(),
        },
        props.style ?? null,
      ]}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: space.sm }}>
        <View style={{ flex: 1, flexDirection: "column", gap: 2 }}>
          <Text style={{ fontSize: typeScale.base, fontWeight: weight.medium, color: color.foreground }}>{props.title}</Text>
          {props.description !== undefined ? (
            <Text style={{ fontSize: typeScale.xs, color: color.mutedForeground, lineHeight: 16 }}>{props.description}</Text>
          ) : null}
        </View>
        {props.badge !== undefined ? <Badge variant="outline" label={props.badge} /> : null}
      </View>
      <View style={{ flexDirection: "column", gap: space.md }}>{props.children}</View>
    </View>
  );
}

export function StateRow(props: { children?: JSX.Element; label: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", gap: space.md }, props.style ?? null]}>
      <Text style={{ width: 68, fontSize: typeScale["2xs"], color: color.mutedForeground, letterSpacing: 0.4 }}>{props.label.toUpperCase()}</Text>
      <View style={{ flex: 1, flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: space.sm }}>{props.children}</View>
    </View>
  );
}
