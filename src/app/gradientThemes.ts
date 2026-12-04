export const GRADIENT_THEME_IDS = [
  "ultraviolet",
  "rose",
  "dusk",
  "sunset",
  "tangerine",
  "amber",
  "candy",
  "blush",
  "reef",
  "lagoon",
  "neon",
  "ember",
  "peach",
  "sky",
  "mint",
  "horizon",
  "lime",
  "orchid",
  "citrus",
  "absinthe",
] as const;

export type GradientThemeId = (typeof GRADIENT_THEME_IDS)[number];

export interface GradientThemeTokens {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  border: string;
  input: string;
  ring: string;
  income: string;
  incomeSurface: string;
  incomeForeground: string;
  incomeSoft: string;
  expense: string;
  expenseSurface: string;
  expenseForeground: string;
  expenseSoft: string;
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
}

export interface GradientThemeDefinition {
  id: GradientThemeId;
  name: string;
  colorScheme: "light" | "dark";
  stops: readonly [string, string, string, string];
  tokens: GradientThemeTokens;
}

function makeDarkTokens(
  stops: readonly [string, string, string, string],
  overrides: {
    background: string;
    card: string;
    muted: string;
    foreground: string;
    mutedForeground: string;
    primary: string;
    primaryForeground: string;
    secondary: string;
    secondaryForeground: string;
    border: string;
  },
): GradientThemeTokens {
  return {
    background: overrides.background,
    foreground: overrides.foreground,
    card: overrides.card,
    cardForeground: overrides.foreground,
    popover: overrides.card,
    popoverForeground: overrides.foreground,
    primary: overrides.primary,
    primaryForeground: overrides.primaryForeground,
    secondary: overrides.secondary,
    secondaryForeground: overrides.secondaryForeground,
    muted: overrides.muted,
    mutedForeground: overrides.mutedForeground,
    accent: overrides.secondary,
    accentForeground: overrides.secondaryForeground,
    border: overrides.border,
    input: overrides.border,
    ring: overrides.primary,
    income: "#4ADE80",
    incomeSurface: "#1E6B3D",
    incomeForeground: "#F2F4F3",
    incomeSoft: "#1E6B3D40",
    expense: "#FBBF24",
    expenseSurface: "#B87514",
    expenseForeground: "#F2F4F3",
    expenseSoft: "#B8751438",
    chart1: stops[2],
    chart2: stops[3],
    chart3: stops[1],
    chart4: "#4ADE80",
    chart5: "#FBBF24",
  };
}

function makeLightTokens(
  stops: readonly [string, string, string, string],
  overrides: {
    background: string;
    card: string;
    muted: string;
    foreground: string;
    mutedForeground: string;
    primary: string;
    primaryForeground: string;
    secondary: string;
    secondaryForeground: string;
    border: string;
  },
): GradientThemeTokens {
  return {
    background: overrides.background,
    foreground: overrides.foreground,
    card: overrides.card,
    cardForeground: overrides.foreground,
    popover: overrides.card,
    popoverForeground: overrides.foreground,
    primary: overrides.primary,
    primaryForeground: overrides.primaryForeground,
    secondary: overrides.secondary,
    secondaryForeground: overrides.secondaryForeground,
    muted: overrides.muted,
    mutedForeground: overrides.mutedForeground,
    accent: overrides.secondary,
    accentForeground: overrides.secondaryForeground,
    border: overrides.border,
    input: overrides.border,
    ring: overrides.primary,
    income: "#166534",
    incomeSurface: "#166534",
    incomeForeground: "#FFFFFF",
    incomeSoft: "#16653420",
    expense: "#B45309",
    expenseSurface: "#B45309",
    expenseForeground: "#FFFFFF",
    expenseSoft: "#B4530920",
    chart1: stops[0],
    chart2: stops[1],
    chart3: stops[2],
    chart4: "#166534",
    chart5: "#B45309",
  };
}

export const GRADIENT_THEMES: ReadonlyArray<GradientThemeDefinition> = [
  {
    id: "ultraviolet",
    name: "Ultraviolet",
    colorScheme: "dark",
    stops: ["#1C023E", "#6307AD", "#8327EA", "#E551C2"],
    tokens: makeDarkTokens(["#1C023E", "#6307AD", "#8327EA", "#E551C2"], {
      background: "#16032F",
      card: "#220A45",
      muted: "#2D1157",
      foreground: "#F7EEFF",
      mutedForeground: "#D3B9F0",
      primary: "#E551C2",
      primaryForeground: "#1C023E",
      secondary: "#4D1787",
      secondaryForeground: "#F7EEFF",
      border: "#5E259E",
    }),
  },
  {
    id: "rose",
    name: "Rose",
    colorScheme: "dark",
    stops: ["#0B0B1E", "#3A2A8C", "#E0577E", "#FFC58F"],
    tokens: makeDarkTokens(["#0B0B1E", "#3A2A8C", "#E0577E", "#FFC58F"], {
      background: "#0B0B1E",
      card: "#171535",
      muted: "#221E4A",
      foreground: "#FFF3EC",
      mutedForeground: "#D5CBE8",
      primary: "#FFC58F",
      primaryForeground: "#0B0B1E",
      secondary: "#3A2A8C",
      secondaryForeground: "#FFF3EC",
      border: "#4A3A9C",
    }),
  },
  {
    id: "dusk",
    name: "Dusk",
    colorScheme: "dark",
    stops: ["#0D1B4C", "#6D4CE8", "#FF7A59", "#FFD29D"],
    tokens: makeDarkTokens(["#0D1B4C", "#6D4CE8", "#FF7A59", "#FFD29D"], {
      background: "#0D1B4C",
      card: "#162661",
      muted: "#1F3275",
      foreground: "#FFF6EB",
      mutedForeground: "#C8D3F5",
      primary: "#FFD29D",
      primaryForeground: "#0D1B4C",
      secondary: "#3B2F8F",
      secondaryForeground: "#FFF6EB",
      border: "#4A4699",
    }),
  },
  {
    id: "sunset",
    name: "Sunset",
    colorScheme: "dark",
    stops: ["#14002E", "#5A189A", "#FF6D00", "#FFD60A"],
    tokens: makeDarkTokens(["#14002E", "#5A189A", "#FF6D00", "#FFD60A"], {
      background: "#14002E",
      card: "#230747",
      muted: "#300F5C",
      foreground: "#FFF9E6",
      mutedForeground: "#DFC8F7",
      primary: "#FFD60A",
      primaryForeground: "#14002E",
      secondary: "#5A189A",
      secondaryForeground: "#FFF9E6",
      border: "#6C2BB0",
    }),
  },
  {
    id: "tangerine",
    name: "Tangerine",
    colorScheme: "light",
    stops: ["#FE4801", "#FB6001", "#FDAE01", "#FEDB91"],
    tokens: makeLightTokens(["#FE4801", "#FB6001", "#FDAE01", "#FEDB91"], {
      background: "#FFF7E6",
      card: "#FFFFFF",
      muted: "#FCE8C5",
      foreground: "#421400",
      mutedForeground: "#6E2B0D",
      primary: "#B83400",
      primaryForeground: "#FFFFFF",
      secondary: "#FEDB91",
      secondaryForeground: "#421400",
      border: "#E6B473",
    }),
  },
  {
    id: "amber",
    name: "Amber",
    colorScheme: "dark",
    stops: ["#691502", "#FEA403", "#FECA2B", "#F8FAEE"],
    tokens: makeDarkTokens(["#691502", "#FEA403", "#FECA2B", "#F8FAEE"], {
      background: "#240B03",
      card: "#361306",
      muted: "#471B0A",
      foreground: "#F8FAEE",
      mutedForeground: "#E8D5C0",
      primary: "#FECA2B",
      primaryForeground: "#240B03",
      secondary: "#691502",
      secondaryForeground: "#F8FAEE",
      border: "#7D3114",
    }),
  },
  {
    id: "candy",
    name: "Candy",
    colorScheme: "light",
    stops: ["#A18CD1", "#FBC2EB", "#FF9A9E", "#FAD0C4"],
    tokens: makeLightTokens(["#A18CD1", "#FBC2EB", "#FF9A9E", "#FAD0C4"], {
      background: "#FFF6FA",
      card: "#FFFFFF",
      muted: "#F7E4F0",
      foreground: "#2B1B42",
      mutedForeground: "#584273",
      primary: "#6947A8",
      primaryForeground: "#FFFFFF",
      secondary: "#F5D0EB",
      secondaryForeground: "#2B1B42",
      border: "#D9B8D5",
    }),
  },
  {
    id: "blush",
    name: "Blush",
    colorScheme: "light",
    stops: ["#4250D8", "#4096E4", "#CDD7E0", "#FDA5F0"],
    tokens: makeLightTokens(["#4250D8", "#4096E4", "#CDD7E0", "#FDA5F0"], {
      background: "#F7F5FD",
      card: "#FFFFFF",
      muted: "#E8EBF5",
      foreground: "#1A2054",
      mutedForeground: "#454D7D",
      primary: "#3945C4",
      primaryForeground: "#FFFFFF",
      secondary: "#E0D7FA",
      secondaryForeground: "#1A2054",
      border: "#C3CBE0",
    }),
  },
  {
    id: "reef",
    name: "Reef",
    colorScheme: "light",
    stops: ["#015C88", "#02C4A1", "#91E0F7", "#F0C0FD"],
    tokens: makeLightTokens(["#015C88", "#02C4A1", "#91E0F7", "#F0C0FD"], {
      background: "#F0FAFD",
      card: "#FFFFFF",
      muted: "#DFF2F8",
      foreground: "#01354F",
      mutedForeground: "#235770",
      primary: "#015C88",
      primaryForeground: "#FFFFFF",
      secondary: "#BBEBF7",
      secondaryForeground: "#01354F",
      border: "#9CD2E3",
    }),
  },
  {
    id: "lagoon",
    name: "Lagoon",
    colorScheme: "dark",
    stops: ["#03045E", "#0077B6", "#00B4D8", "#CAF0F8"],
    tokens: makeDarkTokens(["#03045E", "#0077B6", "#00B4D8", "#CAF0F8"], {
      background: "#040836",
      card: "#0A1452",
      muted: "#12216B",
      foreground: "#ECF9FC",
      mutedForeground: "#B7E2F0",
      primary: "#48CAE4",
      primaryForeground: "#040836",
      secondary: "#005F94",
      secondaryForeground: "#ECF9FC",
      border: "#1A4D80",
    }),
  },
  {
    id: "neon",
    name: "Neon",
    colorScheme: "dark",
    stops: ["#0A0A12", "#7C3AED", "#EC4899", "#22D3EE"],
    tokens: makeDarkTokens(["#0A0A12", "#7C3AED", "#EC4899", "#22D3EE"], {
      background: "#0A0A12",
      card: "#141426",
      muted: "#1F1F38",
      foreground: "#F4F6FF",
      mutedForeground: "#C2C6E3",
      primary: "#22D3EE",
      primaryForeground: "#0A0A12",
      secondary: "#5B21B6",
      secondaryForeground: "#F4F6FF",
      border: "#3B326B",
    }),
  },
  {
    id: "ember",
    name: "Ember",
    colorScheme: "dark",
    stops: ["#5A0104", "#FE0102", "#FD9503", "#FDE9D6"],
    tokens: makeDarkTokens(["#5A0104", "#FE0102", "#FD9503", "#FDE9D6"], {
      background: "#210506",
      card: "#330B0D",
      muted: "#451214",
      foreground: "#FDE9D6",
      mutedForeground: "#E8C3B0",
      primary: "#FD9503",
      primaryForeground: "#210506",
      secondary: "#6E1115",
      secondaryForeground: "#FDE9D6",
      border: "#7A2528",
    }),
  },
  {
    id: "peach",
    name: "Peach",
    colorScheme: "light",
    stops: ["#9D8189", "#F4ACB7", "#FFCAD4", "#FFE5D9"],
    tokens: makeLightTokens(["#9D8189", "#F4ACB7", "#FFCAD4", "#FFE5D9"], {
      background: "#FFF6F2",
      card: "#FFFFFF",
      muted: "#FBE5DE",
      foreground: "#3B222A",
      mutedForeground: "#694752",
      primary: "#784C59",
      primaryForeground: "#FFFFFF",
      secondary: "#FCD5DC",
      secondaryForeground: "#3B222A",
      border: "#E0BAC2",
    }),
  },
  {
    id: "sky",
    name: "Sky",
    colorScheme: "light",
    stops: ["#2A5CE6", "#5B83EB", "#8EAAF0", "#FFFFFF"],
    tokens: makeLightTokens(["#2A5CE6", "#5B83EB", "#8EAAF0", "#FFFFFF"], {
      background: "#F4F7FF",
      card: "#FFFFFF",
      muted: "#E4ECFD",
      foreground: "#122459",
      mutedForeground: "#3C5085",
      primary: "#2A5CE6",
      primaryForeground: "#FFFFFF",
      secondary: "#D5E2FC",
      secondaryForeground: "#122459",
      border: "#B7CBF5",
    }),
  },
  {
    id: "mint",
    name: "Mint",
    colorScheme: "dark",
    stops: ["#04140F", "#0B3D2E", "#2DD4A3", "#E6FFF7"],
    tokens: makeDarkTokens(["#04140F", "#0B3D2E", "#2DD4A3", "#E6FFF7"], {
      background: "#04140F",
      card: "#0A241C",
      muted: "#11362A",
      foreground: "#E6FFF7",
      mutedForeground: "#AEDBCE",
      primary: "#2DD4A3",
      primaryForeground: "#04140F",
      secondary: "#124D3A",
      secondaryForeground: "#E6FFF7",
      border: "#1E6650",
    }),
  },
  {
    id: "horizon",
    name: "Horizon",
    colorScheme: "dark",
    stops: ["#0A0D14", "#0C3A78", "#2F8FD8", "#EFC794"],
    tokens: makeDarkTokens(["#0A0D14", "#0C3A78", "#2F8FD8", "#EFC794"], {
      background: "#0A0D14",
      card: "#121C2E",
      muted: "#1A2942",
      foreground: "#F3F6FA",
      mutedForeground: "#BDD0E8",
      primary: "#EFC794",
      primaryForeground: "#0A0D14",
      secondary: "#15478A",
      secondaryForeground: "#F3F6FA",
      border: "#264B7A",
    }),
  },
  {
    id: "lime",
    name: "Lime",
    colorScheme: "dark",
    stops: ["#0B0B0B", "#1C2A06", "#C9F31D", "#F6FFD9"],
    tokens: makeDarkTokens(["#0B0B0B", "#1C2A06", "#C9F31D", "#F6FFD9"], {
      background: "#0B0B0B",
      card: "#161C0B",
      muted: "#222E0F",
      foreground: "#F6FFD9",
      mutedForeground: "#C8D99A",
      primary: "#C9F31D",
      primaryForeground: "#0B0B0B",
      secondary: "#2E450B",
      secondaryForeground: "#F6FFD9",
      border: "#415E14",
    }),
  },
  {
    id: "orchid",
    name: "Orchid",
    colorScheme: "light",
    stops: ["#704495", "#FE2785", "#FE687D", "#CFD1DD"],
    tokens: makeLightTokens(["#704495", "#FE2785", "#FE687D", "#CFD1DD"], {
      background: "#FAF5FB",
      card: "#FFFFFF",
      muted: "#EFE4F2",
      foreground: "#2D1542",
      mutedForeground: "#5B3E73",
      primary: "#704495",
      primaryForeground: "#FFFFFF",
      secondary: "#EEDAF5",
      secondaryForeground: "#2D1542",
      border: "#D2B8DC",
    }),
  },
  {
    id: "citrus",
    name: "Citrus",
    colorScheme: "light",
    stops: ["#2B3378", "#0278C2", "#F0FEA6", "#FFED03"],
    tokens: makeLightTokens(["#2B3378", "#0278C2", "#F0FEA6", "#FFED03"], {
      background: "#FAFEEA",
      card: "#FFFFFF",
      muted: "#ECF4C9",
      foreground: "#1B2152",
      mutedForeground: "#3C467A",
      primary: "#2B3378",
      primaryForeground: "#FFFFFF",
      secondary: "#E4F29B",
      secondaryForeground: "#1B2152",
      border: "#C3D184",
    }),
  },
  {
    id: "absinthe",
    name: "Absinthe",
    colorScheme: "dark",
    stops: ["#024516", "#06D4CB", "#D1E77D", "#F6CCE9"],
    tokens: makeDarkTokens(["#024516", "#06D4CB", "#D1E77D", "#F6CCE9"], {
      background: "#041F0E",
      card: "#093018",
      muted: "#104224",
      foreground: "#F2FFF6",
      mutedForeground: "#BCE0C8",
      primary: "#06D4CB",
      primaryForeground: "#041F0E",
      secondary: "#13522D",
      secondaryForeground: "#F2FFF6",
      border: "#1F6E42",
    }),
  },
];

const GRADIENT_THEME_MAP = new Map<string, GradientThemeDefinition>(
  GRADIENT_THEMES.map((theme) => [theme.id, theme]),
);

export function isGradientThemeId(value: string | null): value is GradientThemeId {
  return value !== null && GRADIENT_THEME_MAP.has(value);
}

export function getGradientTheme(id: string | null): GradientThemeDefinition | undefined {
  if (!id) return undefined;
  return GRADIENT_THEME_MAP.get(id);
}

export const GRADIENT_TOKEN_CSS_MAP: ReadonlyArray<readonly [keyof GradientThemeTokens, string]> = [
  ["background", "--background"],
  ["foreground", "--foreground"],
  ["card", "--card"],
  ["cardForeground", "--card-foreground"],
  ["popover", "--popover"],
  ["popoverForeground", "--popover-foreground"],
  ["primary", "--primary"],
  ["primaryForeground", "--primary-foreground"],
  ["secondary", "--secondary"],
  ["secondaryForeground", "--secondary-foreground"],
  ["muted", "--muted"],
  ["mutedForeground", "--muted-foreground"],
  ["accent", "--accent"],
  ["accentForeground", "--accent-foreground"],
  ["border", "--border"],
  ["input", "--input"],
  ["ring", "--ring"],
  ["income", "--income"],
  ["incomeSurface", "--income-surface"],
  ["incomeForeground", "--income-foreground"],
  ["incomeSoft", "--income-soft"],
  ["expense", "--expense"],
  ["expenseSurface", "--expense-surface"],
  ["expenseForeground", "--expense-foreground"],
  ["expenseSoft", "--expense-soft"],
  ["chart1", "--chart-1"],
  ["chart2", "--chart-2"],
  ["chart3", "--chart-3"],
  ["chart4", "--chart-4"],
  ["chart5", "--chart-5"],
];
