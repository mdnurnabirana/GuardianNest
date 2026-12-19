"use client";

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MAX_BYTES = 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp"];

type Variant = "light" | "dark";

function Slot({ variant, title, hint, url }: { variant: Variant; title: string; hint: string; url: string | null }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const dark = variant === "dark";

  async function upload(file: File | undefined) {
    if (!file) return;
    if (!TYPES.includes(file.type)) return void toast.error("Use a PNG, JPEG or WebP image");
    if (file.size > MAX_BYTES) return void toast.error("Logo must be 1 MB or smaller");
    setBusy(true);
    try {
      const body = new FormData();
      body.append("variant", variant);
      body.append("logo", file);
      const res = await fetch("/api/admin/logo", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      toast.success("Logo updated");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  async function remove() {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/logo?variant=${variant}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not remove the logo");
      toast.success("Logo removed");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not remove the logo");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-3" aria-label={title}>
      <div>
        <h3 className="text-sm font-medium text-ink">{title}</h3>
        <p className="text-sm text-ink-muted">{hint}</p>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files[0]); }}
        className={cn(
          "flex min-h-40 flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-4 text-center transition-colors",
          dark ? "bg-[#131418] text-white" : "bg-white text-neutral-900",
          over ? "border-primary" : dark ? "border-white/30" : "border-neutral-300",
        )}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded, hosted on imgBB
          <img src={url} alt={`${title} preview`} className="h-16 w-auto max-w-full object-contain" />
        ) : (
          <ImagePlus className="size-8 opacity-60" aria-hidden="true" />
        )}
        <p className="text-sm opacity-80">{over ? "Drop to upload" : "Drag an image here, or"}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button type="button" size="sm" variant={dark ? "secondary" : "outline"} disabled={busy} onClick={() => input.current?.click()}>
            {busy ? <Loader2 className="animate-spin" /> : null}
            {busy ? "Uploading…" : url ? "Replace" : "Choose file"}
          </Button>
          {url ? (
            <Button type="button" size="sm" variant={dark ? "secondary" : "outline"} disabled={busy} onClick={remove}>
              <Trash2 /> Remove
            </Button>
          ) : null}
        </div>
        <input ref={input} type="file" accept={TYPES.join(",")} className="sr-only" aria-label={`Choose ${title}`}
          onChange={(e) => upload(e.target.files?.[0])} />
      </div>
    </section>
  );
}

export function LogoUploader({ light, dark }: { light: string | null; dark: string | null }) {
  return (
    <div className="space-y-8">
      <p className="text-sm text-ink-muted">
        PNG, JPEG or WebP, up to 1 MB. A transparent PNG about 600 px wide works best. It replaces the default shield and
        name in the header, footer, sign-in pages and dashboard. Remove a logo to go back to the default.
      </p>
      <div className="grid gap-8 md:grid-cols-2">
        <Slot variant="light" title="Logo for light backgrounds" hint="Used in the header and sign-in pages." url={light} />
        <Slot variant="dark" title="Logo for dark backgrounds" hint="Used in dark mode, the footer and the dashboard sidebar. Optional." url={dark} />
      </div>
    </div>
  );
}
