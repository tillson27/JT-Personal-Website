import { Activity, Bed, Bike, Coffee, Dumbbell, Footprints, Mountain, Repeat, Trophy, Waves, Zap } from "lucide-react";
import type { Session } from "@/lib/training";

/** Icon, label and colours per session kind — shared by DayCard and TodayCard. */
export const kindMeta: Record<
  Session["kind"],
  { label: string; Icon: typeof Dumbbell; tint: string; ring: string }
> = {
  lift: {
    label: "Lift",
    Icon: Dumbbell,
    tint: "text-amber-300",
    ring: "ring-amber-400/20 bg-amber-400/[0.03]",
  },
  run: {
    label: "Run",
    Icon: Footprints,
    tint: "text-emerald-300",
    ring: "ring-emerald-400/20 bg-emerald-400/[0.03]",
  },
  erg: {
    label: "Erg",
    Icon: Activity,
    tint: "text-sky-300",
    ring: "ring-sky-400/20 bg-sky-400/[0.03]",
  },
  hyrox: {
    label: "Hyrox",
    Icon: Zap,
    tint: "text-red-300",
    ring: "ring-red-400/20 bg-red-400/[0.03]",
  },
  recovery: {
    label: "Recovery",
    Icon: Coffee,
    tint: "text-white/60",
    ring: "ring-white/10 bg-white/[0.02]",
  },
  rest: {
    label: "Rest",
    Icon: Bed,
    tint: "text-white/40",
    ring: "ring-white/5 bg-white/[0.01]",
  },
  swim: {
    label: "Swim",
    Icon: Waves,
    tint: "text-cyan-300",
    ring: "ring-cyan-400/20 bg-cyan-400/[0.03]",
  },
  bike: {
    label: "Bike",
    Icon: Bike,
    tint: "text-lime-300",
    ring: "ring-lime-400/20 bg-lime-400/[0.03]",
  },
  brick: {
    label: "Brick",
    Icon: Repeat,
    tint: "text-violet-300",
    ring: "ring-violet-400/20 bg-violet-400/[0.03]",
  },
  trail: {
    label: "Trail",
    Icon: Mountain,
    tint: "text-orange-300",
    ring: "ring-orange-400/20 bg-orange-400/[0.03]",
  },
  race: {
    label: "Race",
    Icon: Trophy,
    tint: "text-yellow-200",
    ring: "ring-yellow-300/40 bg-yellow-300/[0.06]",
  },
};
