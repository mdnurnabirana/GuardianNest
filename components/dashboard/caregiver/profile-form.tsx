"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";
import type { CaregiverProfileWithUser } from "@/lib/caregiver/data";
import { caregiverProfileSchema, type CaregiverProfileInput } from "@/lib/validations/caregiver";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const SERVICE_OPTIONS = [
  { value: "child", label: "Baby & child care" },
  { value: "elderly", label: "Elderly companionship" },
  { value: "sick", label: "Sick care at home" },
] as const;

export function CaregiverProfileForm({
  profile,
  userName,
  userImage,
}: {
  profile: CaregiverProfileWithUser | null;
  userName: string;
  userImage?: string | null;
}) {
  const router = useRouter();
  const [languagesText, setLanguagesText] = useState(
    (profile?.languages ?? []).join(", "),
  );
  const [photoUrl, setPhotoUrl] = useState(userImage ?? "");
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CaregiverProfileInput>({
    resolver: zodResolver(
      caregiverProfileSchema,
    ) as unknown as Resolver<CaregiverProfileInput>,
    defaultValues: {
      bio: profile?.bio ?? "",
      services: (profile?.services ?? []) as CaregiverProfileInput["services"],
      location: profile?.location ?? "",
      hourlyRate: profile?.hourlyRate ?? 0,
      experienceYears: profile?.experienceYears ?? 0,
      languages: profile?.languages ?? [],
    },
  });

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const uploadRes = await fetch("/api/upload/image", {
        method: "POST",
        body: formData,
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !uploadData.url) {
        throw new Error(uploadData.error || "Upload failed");
      }
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileImage: uploadData.url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save photo");
      setPhotoUrl(uploadData.url);
      toast.success("Photo updated");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: CaregiverProfileInput) => {
    const languages = languagesText
      .split(",")
      .map((l) => l.trim())
      .filter(Boolean);
    try {
      const res = await fetch("/api/caregiver/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, languages }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      toast.success("Public profile saved");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="flex items-center gap-4">
        <Avatar className="size-16">
          {photoUrl ? <AvatarImage src={photoUrl} alt={userName} /> : null}
          <AvatarFallback className="bg-accent-soft text-lg font-semibold text-primary">
            {userName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <Label htmlFor="caregiver-photo">
            {uploading ? "Uploading…" : "Profile photo"}
          </Label>
          <Input
            id="caregiver-photo"
            type="file"
            accept="image/*"
            className="mt-1.5 max-w-xs"
            disabled={uploading}
            onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
          />
          <p className="mt-1 text-xs text-ink-muted">Shown on your public caregiver profile.</p>
        </div>
      </div>

      <Field id="cg-bio" label="Bio" hint="What families should know about your experience and approach." error={errors.bio?.message}>
        <Textarea
          id="cg-bio"
          rows={5}
          placeholder="Your experience, strengths, and how you work with families…"
          {...register("bio")}
          aria-invalid={!!errors.bio}
        />
      </Field>

      <fieldset>
        <legend className="text-sm font-medium text-ink">
          Services <span className="text-danger">*</span>
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SERVICE_OPTIONS.map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-3.5 py-2 text-sm text-ink transition-colors has-checked:border-primary has-checked:bg-accent-soft"
            >
              <input
                type="checkbox"
                value={option.value}
                className="size-4 accent-primary"
                {...register("services")}
              />
              {option.label}
            </label>
          ))}
        </div>
        {errors.services?.message ? (
          <p role="alert" className="mt-1.5 text-sm font-medium text-danger">
            {errors.services.message}
          </p>
        ) : null}
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="cg-location" label="Service area" required hint="e.g. Mirpur, Dhaka" error={errors.location?.message}>
          <Input id="cg-location" {...register("location")} aria-invalid={!!errors.location} />
        </Field>
        <Field id="cg-languages" label="Languages" hint="Comma-separated, e.g. Bangla, English">
          <Input
            id="cg-languages"
            value={languagesText}
            onChange={(e) => setLanguagesText(e.target.value)}
            placeholder="Bangla, English"
          />
        </Field>
        <Field id="cg-rate" label="Hourly rate (৳)" required error={errors.hourlyRate?.message}>
          <Input
            id="cg-rate"
            type="number"
            min={0}
            step="10"
            {...register("hourlyRate", { valueAsNumber: true })}
            aria-invalid={!!errors.hourlyRate}
          />
        </Field>
        <Field id="cg-experience" label="Experience (years)" required error={errors.experienceYears?.message}>
          <Input
            id="cg-experience"
            type="number"
            min={0}
            max={60}
            step="1"
            {...register("experienceYears", { valueAsNumber: true })}
            aria-invalid={!!errors.experienceYears}
          />
        </Field>
      </div>

      <Button type="submit" size="lg" className="min-h-12" disabled={isSubmitting || uploading}>
        {isSubmitting ? "Saving…" : "Save public profile"}
      </Button>
    </form>
  );
}
