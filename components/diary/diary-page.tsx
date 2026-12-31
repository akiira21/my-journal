import fs from "fs";
import path from "path";

export interface DiaryEntry {
  month: string;
  title: string;
  note: string;
  say?: string;
  images: { src: string; caption: string; objectPosition?: string }[];
  art: string | null;
  bubble: string | null;
  emoji: string;
}

// Stand-ins until public/stickers/<name>.png|svg|webp exists.
const EMOJI: Record<string, string> = {
  birthday: "🎂", holi: "🎨", home: "🏡", graduation: "🎓",
  pooja: "🪔", running: "👟", diwali: "🧨", december: "🌙",
};

const findFile = (name: string) =>
  ["png", "svg", "webp"]
    .map((ext) => `/stickers/${name}.${ext}`)
    .find((file) => fs.existsSync(path.join(process.cwd(), "public", file))) ?? null;

type Props = Omit<DiaryEntry, "art" | "bubble" | "emoji"> & { sticker: string };

/** Invisible marker: place it directly under a month heading. */
export default function DiaryPage({ sticker, ...rest }: Props) {
  const entry: DiaryEntry = { ...rest, art: findFile(sticker), bubble: findFile("bubble"), emoji: EMOJI[sticker] ?? "⭐" };
  return <div data-diary={JSON.stringify(entry)} hidden />;
}
