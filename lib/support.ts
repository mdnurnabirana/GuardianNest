import { unstable_cache } from "next/cache";
import connectDB from "@/lib/mongodb";
import { DEFAULT_SETTINGS } from "@/lib/validations/admin";
import Setting from "@/models/Setting";

export interface SupportContact {
  email: string;
  phone: string;
  /** tel: link with only digits and a leading +. */
  phoneHref: string;
}

const toHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

const load = unstable_cache(
  async () => {
    try {
      await connectDB();
      const docs = await Setting.find({ key: { $in: ["supportEmail", "supportPhone"] } }).lean();
      const map = new Map(docs.map((d) => [d.key, String(d.value ?? "").trim()]));
      return {
        email: map.get("supportEmail") || DEFAULT_SETTINGS.supportEmail,
        phone: map.get("supportPhone") || DEFAULT_SETTINGS.supportPhone,
      };
    } catch {
      return { email: DEFAULT_SETTINGS.supportEmail, phone: DEFAULT_SETTINGS.supportPhone };
    }
  },
  ["site-support"],
  { tags: ["support"] },
);

/** Support email and phone as set in Admin → Settings. Refreshed when settings are saved. */
export async function getSupport(): Promise<SupportContact> {
  const { email, phone } = await load();
  return { email, phone, phoneHref: toHref(phone) };
}
