import type { Race } from "./types";

/*
 * Single source of truth for race dates. Phase files read these constants, so
 * moving a provisional date (La Cloche, backyard) shifts the plan with it.
 */

export const HYROX_DATE = "2026-12-17";
export const HYPO_HALF_DATE = "2027-02-28";
export const VANCOUVER_DATE = "2027-05-02";
export const IM703_DATE = "2027-07-25";
export const LA_CLOCHE_DATE = "2027-09-11";
export const BACKYARD_DATE = "2027-09-25";

export const races: Race[] = [
  {
    id: "hyrox",
    name: "Hyrox Pro",
    date: HYROX_DATE,
    location: "Hyrox",
    distance: "8 × 1 km + 8 stations",
    goal: "Sub-60:00",
    priority: "A",
  },
  {
    id: "hypo-half",
    name: "Hypothermic Half",
    date: HYPO_HALF_DATE,
    location: "Calgary · McKenzie Meadows · 10:00",
    distance: "21.1 km",
    goal: "Sub-1:20 (3:47/km)",
    priority: "A-",
    notes: "Also the marathon tune-up. February in Calgary: plan for ice and −15 °C; a treadmill fallback is built into every quality day.",
  },
  {
    id: "vancouver",
    name: "BMO Vancouver Marathon",
    date: VANCOUVER_DATE,
    location: "Vancouver, BC",
    distance: "42.2 km",
    goal: "Sub-3:00 · target 2:50 (4:02/km)",
    priority: "A+",
  },
  {
    id: "im703",
    name: "IRONMAN 70.3 Calgary",
    date: IM703_DATE,
    location: "Cochrane, AB",
    distance: "1.9 km swim · 90 km bike · 21.1 km run",
    goal: "Strong, even race — run off the bike",
    priority: "B+",
  },
  {
    id: "la-cloche",
    name: "La Cloche Silhouette Trail",
    date: LA_CLOCHE_DATE,
    location: "Killarney Provincial Park, ON (near Sudbury)",
    distance: "~78 km rugged loop · self-supported",
    goal: "Single-day loop, ideally in daylight (~12.5 h)",
    priority: "B+",
    provisional: true,
    notes: "Not an organised race — a personal single-day attempt. Water from lakes (filter), headlamp mandatory regardless.",
  },
  {
    id: "backyard",
    name: "Backyard Ultra (event TBD)",
    date: BACKYARD_DATE,
    location: "TBD",
    distance: "6.7 km every hour",
    goal: "Run on feel · 6–8 yards (40–54 km)",
    priority: "C",
    provisional: true,
    notes: "Two weeks after La Cloche. Stop early if legs or HRV aren't back.",
  },
];
