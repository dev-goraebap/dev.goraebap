import {
  createContext,
  useContext,
  type ComponentType,
  type ReactNode,
  type SVGProps,
} from "react";
import {
  ArrowRight,
  ArrowUpDown,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleCheck,
  Code2,
  Compass,
  Component,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Grid2x2,
  Info,
  Layers,
  LayoutGrid,
  LoaderCircle,
  Monitor,
  Moon,
  OctagonX,
  Palette,
  PanelLeft,
  Rocket,
  RotateCcw,
  Route as RouteIcon,
  Search,
  Smartphone,
  Sparkles,
  Sun,
  SwatchBook,
  Type,
  TriangleAlert,
  X,
} from "lucide-react";

export type IconSetId = "solar" | "lucide";

export type SystemIconName =
  | "arrowRight"
  | "book"
  | "close"
  | "check"
  | "chevronDown"
  | "chevronLeft"
  | "chevronRight"
  | "chevronUp"
  | "code"
  | "compass"
  | "components"
  | "copy"
  | "desktop"
  | "details"
  | "error"
  | "externalLink"
  | "eye"
  | "file"
  | "font"
  | "info"
  | "layouts"
  | "loading"
  | "moon"
  | "mobile"
  | "stars2"
  | "overview"
  | "palette"
  | "reset"
  | "rocket"
  | "route"
  | "scroll"
  | "search"
  | "sun"
  | "success"
  | "swatch"
  | "transition"
  | "warning"
  | "workspace";

const IconSetContext = createContext<IconSetId>("solar");
export type IconOverrides = Partial<Record<SystemIconName, ComponentType<SvgProps>>>;
const IconOverridesContext = createContext<IconOverrides | undefined>(undefined);

export function IconProvider({
  value,
  overrides,
  children,
}: {
  value: IconSetId;
  overrides?: IconOverrides;
  children: ReactNode;
}) {
  return (
    <IconSetContext.Provider value={value}>
      <IconOverridesContext.Provider value={overrides}>{children}</IconOverridesContext.Provider>
    </IconSetContext.Provider>
  );
}

export function useIconSet(): IconSetId {
  return useContext(IconSetContext);
}

type SvgProps = SVGProps<SVGSVGElement>;

function SolarSvg({ children, ...props }: SvgProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

const SOLAR_ICONS: Record<SystemIconName, (props: SvgProps) => ReactNode> = {
  chevronUp: (props) => (
    <SolarSvg {...props}>
      <path d="m6 15 6-6 6 6" />
    </SolarSvg>
  ),
  error: (props) => (
    <SolarSvg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m9 9 6 6m0-6-6 6" />
    </SolarSvg>
  ),
  info: (props) => (
    <SolarSvg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5m0-8h.01" />
    </SolarSvg>
  ),
  loading: (props) => (
    <SolarSvg {...props}>
      <path d="M12 3a9 9 0 1 0 9 9" />
    </SolarSvg>
  ),
  success: (props) => (
    <SolarSvg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 2.75 2.75L16 9.5" />
    </SolarSvg>
  ),
  warning: (props) => (
    <SolarSvg {...props}>
      <path d="M10.3 4.8a2 2 0 0 1 3.4 0l7.3 12.7a2 2 0 0 1-1.7 3H4.7a2 2 0 0 1-1.7-3Z M12 9v4m0 3h.01" />
    </SolarSvg>
  ),
  arrowRight: (props) => (
    <SolarSvg {...props}>
      <path d="M5 12h14" opacity={0.65} />
      <path d="m13 6 6 6-6 6" />
    </SolarSvg>
  ),
  book: (props) => (
    <SolarSvg {...props}>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" />
      <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 2V5.5Z" opacity={0.55} />
    </SolarSvg>
  ),
  close: (props) => (
    <SolarSvg {...props}>
      <path d="M18 6 6 18M6 6l12 12" />
    </SolarSvg>
  ),
  check: (props) => (
    <SolarSvg strokeWidth={2.2} {...props}>
      <path d="M4.5 12.75 9.5 17.5 19.5 6.5" />
    </SolarSvg>
  ),
  chevronDown: (props) => (
    <SolarSvg {...props}>
      <path d="m19 9-7 6-7-6" />
    </SolarSvg>
  ),
  chevronLeft: (props) => (
    <SolarSvg {...props}>
      <path d="m15 5-6 7 6 7" />
    </SolarSvg>
  ),
  chevronRight: (props) => (
    <SolarSvg {...props}>
      <path d="m9 5 6 7-6 7" />
    </SolarSvg>
  ),
  code: (props) => (
    <SolarSvg {...props}>
      <path d="m8 8-4 4 4 4" />
      <path d="m16 8 4 4-4 4" />
      <path d="m13.5 5-3 14" opacity={0.55} />
    </SolarSvg>
  ),
  compass: (props) => (
    <SolarSvg {...props}>
      <circle cx="12" cy="12" r="9" opacity={0.55} />
      <polygon points="15.5 8.5 13.7 13.7 8.5 15.5 10.3 10.3 15.5 8.5" />
    </SolarSvg>
  ),
  components: (props) => (
    <SolarSvg {...props}>
      <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" opacity={0.45} />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" opacity={0.45} />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
    </SolarSvg>
  ),
  copy: (props) => (
    <SolarSvg {...props}>
      <rect x="8" y="8" width="12" height="12" rx="3" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" opacity={0.55} />
    </SolarSvg>
  ),
  desktop: (props) => (
    <SolarSvg {...props}>
      <rect x="3" y="4" width="18" height="12.5" rx="2.5" />
      <path d="M8.5 20h7M12 16.5V20" opacity={0.55} />
    </SolarSvg>
  ),
  details: (props) => (
    <SolarSvg {...props}>
      <path d="M12 3 14.3 9.7 21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3Z" />
      <circle cx="18.5" cy="5.5" r="1.2" opacity={0.5} />
    </SolarSvg>
  ),
  externalLink: (props) => (
    <SolarSvg {...props}>
      <path d="M14 4h6v6" />
      <path d="M10 14 20 4" />
      <path d="M19 13.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4.5" opacity={0.55} />
    </SolarSvg>
  ),
  eye: (props) => (
    <SolarSvg {...props}>
      <path
        d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"
        opacity={0.65}
      />
      <circle cx="12" cy="12" r="3" />
    </SolarSvg>
  ),
  file: (props) => (
    <SolarSvg {...props}>
      <rect x="5" y="3" width="14" height="18" rx="3" />
      <path d="M9 8.5h6M9 12.5h6M9 16.5h4" opacity={0.55} />
    </SolarSvg>
  ),
  font: (props) => (
    <SolarSvg {...props}>
      <path d="M5 6V4.5h14V6" />
      <path d="M12 4.5v15" />
      <path d="M9 19.5h6" opacity={0.55} />
    </SolarSvg>
  ),
  layouts: (props) => (
    <SolarSvg {...props}>
      <rect x="3" y="3.5" width="18" height="17" rx="3" />
      <path d="M9.5 3.5v17" opacity={0.55} />
      <path d="M9.5 10.5H21" opacity={0.55} />
    </SolarSvg>
  ),
  moon: (props) => (
    <SolarSvg {...props}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
    </SolarSvg>
  ),
  mobile: (props) => (
    <SolarSvg {...props}>
      <rect x="6" y="2.5" width="12" height="19" rx="3" />
      <path d="M10.5 18h3" opacity={0.55} />
    </SolarSvg>
  ),
  stars2: (props) => (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        opacity={0.5}
        d="M10.3312 4.252C11.6467 2.67797 12.3045 1.89095 13.0606 2.01217C13.8167 2.13339 14.1705 3.08257 14.8779 4.98092L15.0609 5.47204C15.262 6.0115 15.3625 6.28122 15.5581 6.47991C15.7537 6.6786 16.0222 6.78376 16.5592 6.99409L17.048 7.18557C18.9378 7.9257 19.8826 8.29576 19.9904 9.05216C20.0982 9.80855 19.2974 10.4503 17.696 11.7339L17.2817 12.066C16.8267 12.4308 16.5991 12.6131 16.4674 12.8628C16.3357 13.1124 16.3147 13.4011 16.2728 13.9783L16.2346 14.5039C16.087 16.5353 16.0132 17.5511 15.3237 17.8973C14.6342 18.2436 13.7856 17.6911 12.0884 16.586L11.6493 16.3001C11.167 15.9861 10.9259 15.8291 10.6489 15.7847C10.3719 15.7403 10.0905 15.8135 9.52753 15.96L9.01504 16.0933C7.0341 16.6087 6.04363 16.8664 5.50972 16.324C4.97581 15.7816 5.25206 14.7983 5.80455 12.8317L5.94749 12.323C6.10449 11.7641 6.18299 11.4847 6.14351 11.2076C6.10404 10.9306 5.95106 10.6872 5.6451 10.2004L5.36654 9.75727C4.28985 8.04433 3.75151 7.18787 4.11106 6.50639C4.4706 5.82491 5.48992 5.76974 7.52857 5.65941L8.05599 5.63086C8.63531 5.59951 8.92497 5.58383 9.17756 5.45699C9.43014 5.33015 9.61705 5.1065 9.99088 4.65922L10.3312 4.252Z"
      />
      <path
        fill="currentColor"
        d="M15.2516 10.689C14.265 9.50847 13.7716 8.91821 13.2045 9.00913C12.6375 9.10004 12.3722 9.81193 11.8416 11.2357L11.7043 11.604C11.5535 12.0086 11.4781 12.2109 11.3314 12.3599C11.1848 12.509 10.9834 12.5878 10.5806 12.7456L10.214 12.8892C8.79667 13.4443 8.08803 13.7218 8.00721 14.2891C7.92639 14.8564 8.52692 15.3378 9.72797 16.3004L10.0387 16.5495C10.38 16.8231 10.5507 16.9599 10.6494 17.1471C10.7482 17.3343 10.7639 17.5508 10.7954 17.9837L10.824 18.3779C10.9347 19.9015 10.9901 20.6633 11.5072 20.923C12.0244 21.1827 12.6608 20.7683 13.9337 19.9395L14.263 19.7251C14.6247 19.4896 14.8056 19.3718 15.0133 19.3385C15.2211 19.3052 15.4322 19.3601 15.8543 19.47L16.2387 19.57C17.7244 19.9565 18.4673 20.1498 18.8677 19.743C19.2681 19.3362 19.061 18.5987 18.6466 17.1238L18.5394 16.7422C18.4216 16.3231 18.3628 16.1135 18.3924 15.9057C18.422 15.6979 18.5367 15.5154 18.7662 15.1503L18.9751 14.818C19.7826 13.5332 20.1864 12.8909 19.9167 12.3798C19.647 11.8687 18.8826 11.8273 17.3536 11.7446L16.958 11.7231C16.5235 11.6996 16.3063 11.6879 16.1168 11.5927C15.9274 11.4976 15.7872 11.3299 15.5068 10.9944L15.2516 10.689Z"
      />
    </svg>
  ),
  overview: (props) => (
    <SolarSvg {...props}>
      <circle cx="7.5" cy="7.5" r="3" />
      <circle cx="16.5" cy="7.5" r="3" opacity={0.45} />
      <circle cx="7.5" cy="16.5" r="3" opacity={0.45} />
      <circle cx="16.5" cy="16.5" r="3" />
    </SolarSvg>
  ),
  palette: (props) => (
    <SolarSvg {...props}>
      <path d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H13a1.5 1.5 0 0 1 0-3h3a5 5 0 0 0 5-5 5 5 0 0 0-9-5Z" />
      <circle cx="7.5" cy="11.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="10.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="7.5" r="1" fill="currentColor" stroke="none" />
    </SolarSvg>
  ),
  reset: (props) => (
    <SolarSvg {...props}>
      <path d="M4 12a8 8 0 1 0 2.34-5.66L4 8.5" />
      <path d="M4 4.5v4h4" />
    </SolarSvg>
  ),
  rocket: (props) => (
    <SolarSvg {...props}>
      <path d="M14.5 9.5 19 5c1 3.5-1 7.5-4.5 10.5L11 19l-1-4-4-1 3.5-3.5C12.5 7 16.5 5 19 5" />
      <circle cx="14" cy="10" r="1.2" opacity={0.55} />
    </SolarSvg>
  ),
  route: (props) => (
    <SolarSvg {...props}>
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <path d="M8.5 18H13a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h4.5" opacity={0.6} />
    </SolarSvg>
  ),
  scroll: (props) => (
    <SolarSvg {...props}>
      <rect x="6.5" y="3" width="11" height="18" rx="5.5" />
      <path d="M12 7.5v3.5" />
    </SolarSvg>
  ),
  search: (props) => (
    <SolarSvg {...props}>
      <circle cx="11.5" cy="11.5" r="8" />
      <path d="M18.5 18.5 21.5 21.5" />
    </SolarSvg>
  ),
  sun: (props) => (
    <SolarSvg {...props}>
      <circle cx="12" cy="12" r="5" />
      <path d="M12 2v2M12 20v2M4 12H2M22 12h-2M19.07 4.93l-1.41 1.41M6.34 17.66l-1.41 1.41M19.07 19.07l-1.41-1.41M6.34 6.34 4.93 4.93" />
    </SolarSvg>
  ),
  swatch: (props) => (
    <SolarSvg {...props}>
      <rect x="4" y="4" width="6.5" height="16" rx="2" />
      <path d="M10.5 7.5 17 5l2.5 6-9 4" opacity={0.55} />
      <path d="M10.5 14h9.5v4a2 2 0 0 1-2 2H10.5" opacity={0.35} />
    </SolarSvg>
  ),
  transition: (props) => (
    <SolarSvg {...props}>
      <rect x="3.5" y="5" width="11" height="14" rx="2.5" opacity={0.45} />
      <rect x="9.5" y="5" width="11" height="14" rx="2.5" />
    </SolarSvg>
  ),
  workspace: (props) => (
    <SolarSvg {...props}>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M9 4v16" opacity={0.55} />
    </SolarSvg>
  ),
};

const LUCIDE_ICONS: Record<SystemIconName, (props: SvgProps) => ReactNode> = {
  chevronUp: (props) => <ChevronUp aria-hidden="true" {...props} />,
  error: (props) => <OctagonX aria-hidden="true" {...props} />,
  info: (props) => <Info aria-hidden="true" {...props} />,
  loading: (props) => <LoaderCircle aria-hidden="true" {...props} />,
  success: (props) => <CircleCheck aria-hidden="true" {...props} />,
  warning: (props) => <TriangleAlert aria-hidden="true" {...props} />,
  arrowRight: (props) => <ArrowRight aria-hidden="true" {...props} />,
  book: (props) => <BookOpen aria-hidden="true" {...props} />,
  close: (props) => <X aria-hidden="true" {...props} />,
  check: (props) => <Check aria-hidden="true" {...props} />,
  chevronDown: (props) => <ChevronDown aria-hidden="true" {...props} />,
  chevronLeft: (props) => <ChevronLeft aria-hidden="true" {...props} />,
  chevronRight: (props) => <ChevronRight aria-hidden="true" {...props} />,
  code: (props) => <Code2 aria-hidden="true" {...props} />,
  compass: (props) => <Compass aria-hidden="true" {...props} />,
  components: (props) => <Component aria-hidden="true" {...props} />,
  copy: (props) => <Copy aria-hidden="true" {...props} />,
  desktop: (props) => <Monitor aria-hidden="true" {...props} />,
  details: (props) => <Sparkles aria-hidden="true" {...props} />,
  externalLink: (props) => <ExternalLink aria-hidden="true" {...props} />,
  eye: (props) => <Eye aria-hidden="true" {...props} />,
  file: (props) => <FileText aria-hidden="true" {...props} />,
  font: (props) => <Type aria-hidden="true" {...props} />,
  layouts: (props) => <LayoutGrid aria-hidden="true" {...props} />,
  moon: (props) => <Moon aria-hidden="true" {...props} />,
  mobile: (props) => <Smartphone aria-hidden="true" {...props} />,
  stars2: (props) => <Sparkles aria-hidden="true" {...props} />,
  overview: (props) => <Grid2x2 aria-hidden="true" {...props} />,
  palette: (props) => <Palette aria-hidden="true" {...props} />,
  reset: (props) => <RotateCcw aria-hidden="true" {...props} />,
  rocket: (props) => <Rocket aria-hidden="true" {...props} />,
  route: (props) => <RouteIcon aria-hidden="true" {...props} />,
  scroll: (props) => <ArrowUpDown aria-hidden="true" {...props} />,
  search: (props) => <Search aria-hidden="true" {...props} />,
  sun: (props) => <Sun aria-hidden="true" {...props} />,
  swatch: (props) => <SwatchBook aria-hidden="true" {...props} />,
  transition: (props) => <Layers aria-hidden="true" {...props} />,
  workspace: (props) => <PanelLeft aria-hidden="true" {...props} />,
};

export function SystemIcon({
  name,
  iconSet,
  ...props
}: SvgProps & { name: SystemIconName; iconSet?: IconSetId }) {
  const ctxSet = useIconSet();
  const overrides = useContext(IconOverridesContext);
  const Override = iconSet ? undefined : overrides?.[name];
  if (Override) return <Override aria-hidden="true" {...props} />;
  const active = iconSet ?? ctxSet;
  const render = active === "lucide" ? LUCIDE_ICONS[name] : SOLAR_ICONS[name];
  return <>{render(props)}</>;
}
