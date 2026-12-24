// Each title is claimed by one person. `ink` carries white text; `pop` is the loud accent.
export interface Title {
  id: string;
  likely: string;
  name: string;
  ink: string;
  pop: string;
}

const t = (id: string, likely: string, name: string, ink: string, pop: string): Title => ({ id, likely, name, ink, pop });

export const TITLES: Title[] = [
  t("nightShift", "Still be up at 5 am", "The Night Shift", "#3a1d8a", "#39e0d0"),
  t("earlyExit", "Fall asleep first", "The Early Exit", "#0f5c7a", "#ffd23f"),
  t("lostSignal", "Lose his phone", "The Lost Signal", "#a11257", "#7df05a"),
  t("grillBoss", "Take over the BBQ", "The Grill Boss", "#9c2a10", "#ffb800"),
  t("hotTub", "Never leave the hot tub", "The Hot Tub GM", "#00627a", "#ff7ac0"),
  t("keynote", "Give an emotional speech", "The Keynote", "#1c3f94", "#ff8a3d"),
  t("waterworks", "Cry first", "The Waterworks", "#1f56b5", "#8ff0ff"),
  t("auxThief", "Hijack the speaker", "The Aux Thief", "#6a1b9a", "#d7ff3e"),
  t("commissioner", "Argue about the rules", "The Commissioner", "#14233f", "#ff4b4b"),
  t("allIn", "Go all in on a bad hand", "The All-In", "#0d6b3c", "#ff5a7a"),
  t("nightGrazer", "Eat tomorrow's breakfast at 2 am", "The Night Grazer", "#7a3b00", "#5fe3a1"),
  t("skins", "Lose his shirt", "The Skins Captain", "#b01f3a", "#4fd0ff"),
  t("advance", "Show up two hours early", "The Advance Party", "#2b5d1e", "#ffe14a"),
  t("lateScratch", "Show up two hours late", "The Late Scratch", "#4b2a6b", "#ff9d2e"),
  t("injured", "Get hurt doing something dumb", "The Injured Reserve", "#8f1d1d", "#b8f5e0"),
  t("wardrobe", "Pack a costume", "The Wardrobe Department", "#8a1a8f", "#ffd84d"),
  t("closer", "Clean the entire house", "The Closer", "#0b5a5a", "#ffa0d2"),
  t("rerun", "Tell the same story twice", "The Rerun", "#5b3a1d", "#66d9ff"),
  t("rematch", "Turn one game into best of nine", "The Rematch", "#23308f", "#ffef5a"),
  t("curfew", "Say goodnight at 9:30", "The Curfew", "#2d3a55", "#c9a0ff"),
];

const UNCLAIMED: Title = t("", "", "", "#1f4e8c", "#ffcf3f");
export const titleFor = (id?: string) => TITLES.find((x) => x.id === id) ?? UNCLAIMED;
