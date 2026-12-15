import { revalidateTag, unstable_cache } from "next/cache";
import connectDB from "@/lib/mongodb";
import { DEFAULT_THEME, themeProblems, themeSchema, type ThemeSettings } from "@/lib/theme";
import Setting from "@/models/Setting";

const KEY = "theme";

const load = unstable_cache(
  async (): Promise<ThemeSettings> => {
    try {
      await connectDB();
      const doc = await Setting.findOne({ key: KEY }).lean();
      const parsed = themeSchema.safeParse({ ...DEFAULT_THEME, ...((doc?.value as object) ?? {}) });
      return parsed.success && themeProblems(parsed.data).length === 0 ? parsed.data : DEFAULT_THEME;
    } catch {
      return DEFAULT_THEME;
    }
  },
  ["site-theme"],
  { tags: ["theme"] },
);

export const getTheme = () => load();

export async function saveTheme(theme: ThemeSettings) {
  await connectDB();
  await Setting.findOneAndUpdate({ key: KEY }, { key: KEY, value: theme }, { upsert: true, new: true });
  revalidateTag("theme", { expire: 0 });
}
