"use client";

import { Check, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusPill } from "@/components/ui/status-pill";
import {
  DEFAULT_THEME,
  THEME_PRESETS,
  buildThemeCss,
  contrastRatio,
  themeProblems,
  type ThemeSettings,
} from "@/lib/theme";
import { cn } from "@/lib/utils";

const RADII: Array<[ThemeSettings["radius"], string]> = [["sharp", "Sharp"], ["default", "Balanced"], ["round", "Round"]];
const SIDEBARS: Array<[ThemeSettings["sidebar"], string]> = [["ink", "Ink"], ["brand", "Brand tint"], ["light", "Light"]];
const TEXT_SIZES: Array<[ThemeSettings["textSize"], string]> = [["small", "Small"], ["default", "Default"], ["large", "Large"]];
const HEADING_FONTS: Array<[ThemeSettings["headingFont"], string]> = [["serif", "Serif (Fraunces)"], ["sans", "Sans (Inter)"]];
const DENSITIES: Array<[ThemeSettings["density"], string]> = [["comfortable", "Comfortable"], ["compact", "Compact"]];
const ANIMATIONS: Array<[ThemeSettings["animations"], string]> = [["full", "Full"], ["reduced", "Reduced"]];
const MODES: Array<[ThemeSettings["mode"], string]> = [["light", "Light"], ["dark", "Dark"], ["system", "Match device"]];

function Segmented<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: Array<[T, string]>; onChange: (v: T) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-ink">{label}</legend>
      <div className="inline-flex flex-wrap rounded-md border border-input bg-surface p-0.5" role="radiogroup" aria-label={label}>
        {options.map(([v, text]) => (
          <Button key={v} type="button" size="sm" role="radio" aria-checked={value === v}
            variant={value === v ? "default" : "ghost"} onClick={() => onChange(v)}>
            {text}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

function ColorField({ id, label, value, onChange, surface }: {
  id: string; label: string; value: string; onChange: (v: string) => void; surface: string;
}) {
  const valid = /^#[0-9a-fA-F]{6}$/.test(value);
  const ratio = valid ? contrastRatio(value, surface) : 0;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <input type="color" aria-label={`${label} picker`} value={valid ? value : "#000000"}
          onChange={(e) => onChange(e.target.value)} className="h-10 w-12 cursor-pointer rounded-md border border-input bg-surface p-1" />
        <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} maxLength={7} className="w-32 font-mono" aria-invalid={!valid} />
        <span className={cn("text-xs tabular-nums", ratio >= 4.5 ? "text-success" : "text-danger")}>
          {valid ? `${ratio.toFixed(1)}:1 ${ratio >= 4.5 ? "passes" : "too low"}` : "Invalid hex"}
        </span>
      </div>
    </div>
  );
}

export function AppearanceForm({ theme }: { theme: ThemeSettings }) {
  const router = useRouter();
  const [draft, setDraft] = useState<ThemeSettings>(theme);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof ThemeSettings>(k: K, v: ThemeSettings[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const hexOk = /^#[0-9a-fA-F]{6}$/.test(draft.primary) && /^#[0-9a-fA-F]{6}$/.test(draft.primaryDark);
  const problems = hexOk ? themeProblems(draft) : ["Enter valid 6-digit hex colours."];
  const dirty = JSON.stringify(draft) !== JSON.stringify(theme);

  // Live preview: a later <style> overrides the saved one until the page is left or saved.
  const [previewCss, setPreviewCss] = useState("");
  useEffect(() => {
    setPreviewCss(hexOk ? buildThemeCss(draft) : "");
  }, [draft, hexOk]);

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/theme", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      toast.success("Appearance saved. It is live for everyone.");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {previewCss ? <style data-preview>{previewCss}</style> : null}

      <section className="space-y-3" aria-labelledby="presets-h">
        <h2 id="presets-h" className="text-sm font-medium text-ink">Presets</h2>
        <div className="flex flex-wrap gap-2">
          {THEME_PRESETS.map((p) => {
            const active = draft.primary.toLowerCase() === p.primary;
            return (
              <button key={p.name} type="button" onClick={() => setDraft((d) => ({ ...d, primary: p.primary, primaryDark: p.primaryDark }))}
                aria-pressed={active}
                className={cn("flex items-center gap-2 rounded-md border bg-surface px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary",
                  active ? "border-primary" : "border-border")}>
                <span className="flex size-5 items-center justify-center rounded-full" style={{ background: p.primary }}>
                  {active ? <Check className="size-3 text-white" /> : null}
                </span>
                {p.name}
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-5 sm:grid-cols-2">
        <ColorField id="theme-primary" label="Brand colour (light mode)" value={draft.primary} onChange={(v) => set("primary", v)} surface="#ffffff" />
        <ColorField id="theme-primary-dark" label="Brand colour (dark mode)" value={draft.primaryDark} onChange={(v) => set("primaryDark", v)} surface="#0d0e10" />
      </div>
      {problems.length > 0 ? (
        <p role="alert" className="rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">{problems[0]}</p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Segmented label="Corners" value={draft.radius} options={RADII} onChange={(v) => set("radius", v)} />
        <Segmented label="Dashboard sidebar" value={draft.sidebar} options={SIDEBARS} onChange={(v) => set("sidebar", v)} />
        <Segmented label="Default mode for visitors" value={draft.mode} options={MODES} onChange={(v) => set("mode", v)} />
        <Segmented label="Text size (whole site)" value={draft.textSize} options={TEXT_SIZES} onChange={(v) => set("textSize", v)} />
        <Segmented label="Heading font (public pages)" value={draft.headingFont} options={HEADING_FONTS} onChange={(v) => set("headingFont", v)} />
        <Segmented label="Table density" value={draft.density} options={DENSITIES} onChange={(v) => set("density", v)} />
        <Segmented label="Animations" value={draft.animations} options={ANIMATIONS} onChange={(v) => set("animations", v)} />
      </div>

      <section aria-label="Preview" className="space-y-3 rounded-lg border border-border bg-muted/50 p-4">
        <p className="text-xs font-medium tracking-[0.1em] text-ink-muted uppercase">Preview (page also updates live)</p>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button">Primary action</Button>
          <Button type="button" variant="outline">Secondary</Button>
          <a href="#preview" className="text-sm font-medium text-primary underline-offset-4 hover:underline">A text link</a>
          <StatusPill status="Confirmed" />
          <StatusPill status="Pending" />
          <span className="rounded-md bg-accent-soft px-2 py-1 text-xs font-medium text-ink">Soft accent</span>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="lg" onClick={save} disabled={saving || !dirty || problems.length > 0}>
          {saving ? "Saving…" : "Save appearance"}
        </Button>
        <Button type="button" variant="outline" size="lg" onClick={() => setDraft(DEFAULT_THEME)}>
          <RotateCcw /> Reset to default
        </Button>
        {dirty ? <span className="text-sm text-ink-muted">Unsaved changes</span> : null}
      </div>
    </div>
  );
}
