import { revalidateTag, unstable_cache } from "next/cache";
import connectDB from "@/lib/mongodb";
import Setting from "@/models/Setting";

export type LogoVariant = "light" | "dark";
export const LOGO_VARIANTS: LogoVariant[] = ["light", "dark"];
export const LOGO_MAX_BYTES = 1024 * 1024;

const keyOf = (v: LogoVariant) => `logo-${v}`;

export interface Branding {
  /** Hosted image URLs, or null when no custom logo is set. */
  light: string | null;
  dark: string | null;
}

const load = unstable_cache(
  async (): Promise<Branding> => {
    try {
      await connectDB();
      const docs = await Setting.find({ key: { $in: LOGO_VARIANTS.map(keyOf) } }).lean();
      const url = (v: LogoVariant) => {
        const u = (docs.find((d) => d.key === keyOf(v))?.value as { url?: string } | null)?.url;
        return typeof u === "string" && u.startsWith("https://") ? u : null;
      };
      return { light: url("light"), dark: url("dark") };
    } catch {
      return { light: null, dark: null };
    }
  },
  ["site-logo"],
  { tags: ["branding"] },
);

export const getBranding = (): Promise<Branding> => load();

/** Recognises PNG, JPEG and WebP by their first bytes, so the declared type is never trusted. */
export function sniffImage(buf: Buffer): "image/png" | "image/jpeg" | "image/webp" | null {
  if (buf.length > 12 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length > 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  return null;
}

/** Hosts the image on imgBB (same service as profile photos) and remembers its URL. */
export async function saveLogo(variant: LogoVariant, buf: Buffer) {
  const key = process.env.IMGBB_API_KEY;
  if (!key) throw new Error("IMGBB_API_KEY is not set");
  const body = new FormData();
  body.append("image", buf.toString("base64"));
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body, signal: AbortSignal.timeout(30_000) });
  const data = await res.json().catch(() => null);
  const url: unknown = data?.data?.url;
  if (!data?.success || typeof url !== "string" || !url.startsWith("https://")) throw new Error("imgBB upload failed");

  await connectDB();
  await Setting.findOneAndUpdate({ key: keyOf(variant) }, { key: keyOf(variant), value: { url } }, { upsert: true, new: true });
  revalidateTag("branding", { expire: 0 });
}

export async function removeLogo(variant: LogoVariant) {
  await connectDB();
  await Setting.deleteOne({ key: keyOf(variant) });
  revalidateTag("branding", { expire: 0 });
}
