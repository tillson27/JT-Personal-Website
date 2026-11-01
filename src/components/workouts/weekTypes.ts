import type { WeekType } from "@/lib/training";

export const weekTypeMeta: Record<WeekType, { label: string; dot: string; chip: string }> = {
  base: { label: "Base", dot: "bg-emerald-400", chip: "border-emerald-400/30 text-emerald-300 bg-emerald-400/[0.06]" },
  threshold: { label: "Threshold", dot: "bg-amber-400", chip: "border-amber-400/30 text-amber-300 bg-amber-400/[0.06]" },
  vo2: { label: "VO2", dot: "bg-rose-400", chip: "border-rose-400/30 text-rose-300 bg-rose-400/[0.06]" },
  "race-sim": { label: "Race sim", dot: "bg-fuchsia-400", chip: "border-fuchsia-400/30 text-fuchsia-300 bg-fuchsia-400/[0.06]" },
  deload: { label: "Deload", dot: "bg-sky-400", chip: "border-sky-400/30 text-sky-300 bg-sky-400/[0.06]" },
  taper: { label: "Taper", dot: "bg-indigo-400", chip: "border-indigo-400/30 text-indigo-300 bg-indigo-400/[0.06]" },
  race: { label: "Race", dot: "bg-yellow-300", chip: "border-yellow-300/40 text-yellow-200 bg-yellow-300/[0.08]" },
  recovery: { label: "Recovery", dot: "bg-white/40", chip: "border-white/20 text-white/60 bg-white/[0.03]" },
  tri: { label: "Tri", dot: "bg-cyan-400", chip: "border-cyan-400/30 text-cyan-300 bg-cyan-400/[0.06]" },
  ultra: { label: "Ultra", dot: "bg-orange-400", chip: "border-orange-400/30 text-orange-300 bg-orange-400/[0.06]" },
};
