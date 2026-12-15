"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";
import type { UserProfile } from "@/lib/types";
import { profileUpdateSchema } from "@/lib/validations/customer";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface ProfileFormValues {
  name: string;
  contact: string;
  profileImage: string;
  notificationPrefs: {
    emailBookings: boolean;
    emailPromotions: boolean;
  };
}

export function ProfileForm({ user }: { user: UserProfile }) {
  const router = useRouter();
  const { update } = useSession();
  const [uploading, setUploading] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(
      profileUpdateSchema,
    ) as unknown as Resolver<ProfileFormValues>,
    defaultValues: {
      name: user.name ?? "",
      contact: user.contact ?? "",
      profileImage: user.profileImage ?? "",
      notificationPrefs: {
        emailBookings: user.notificationPrefs?.emailBookings ?? true,
        emailPromotions: user.notificationPrefs?.emailPromotions ?? false,
      },
    },
  });

  const imageUrl = watch("profileImage");

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/upload/image", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
      setValue("profileImage", data.url, { shouldDirty: true });
      toast.success("Photo uploaded — save to apply");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      await update({
        user: {
          name: data.user.name,
          image: data.user.profileImage,
        },
      });
      toast.success("Profile saved");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar className="size-16">
          {imageUrl ? <AvatarImage src={imageUrl} alt={user.name} /> : null}
          <AvatarFallback className="bg-accent-soft text-lg font-semibold text-primary">
            {user.name?.slice(0, 2).toUpperCase() ?? "GN"}
          </AvatarFallback>
        </Avatar>
        <div>
          <Label htmlFor="profile-photo">
            {uploading ? "Uploading…" : "Profile photo"}
          </Label>
          <Input
            id="profile-photo"
            type="file"
            accept="image/*"
            className="mt-1.5 max-w-xs"
            disabled={uploading}
            onChange={(e) => handleUpload(e.target.files?.[0])}
          />
          <p className="mt-1 text-xs text-ink-muted">PNG or JPG, under 5MB. Or paste a URL below.</p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="profile-name" label="Full name" required error={errors.name?.message}>
          <Input id="profile-name" {...register("name")} aria-invalid={!!errors.name} autoComplete="name" />
        </Field>
        <Field id="profile-contact" label="Phone" required error={errors.contact?.message}>
          <Input id="profile-contact" {...register("contact")} aria-invalid={!!errors.contact} autoComplete="tel" />
        </Field>
      </div>

      <Field id="profile-image-url" label="Photo URL" hint="Direct image link used when no file is uploaded.">
        <Input
          id="profile-image-url"
          {...register("profileImage")}
          placeholder="https://…"
        />
      </Field>

      <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4">
        <p className="font-medium text-ink">Email notifications</p>
        <Controller
          control={control}
          name="notificationPrefs.emailBookings"
          render={({ field }) => (
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-ink-muted">
                Booking confirmations and invoices
              </span>
              <Switch aria-label="Booking emails" checked={field.value} onCheckedChange={field.onChange} />
            </div>
          )}
        />
        <Controller
          control={control}
          name="notificationPrefs.emailPromotions"
          render={({ field }) => (
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-ink-muted">
                Offers and occasional updates
              </span>
              <Switch aria-label="Promotional emails" checked={field.value} onCheckedChange={field.onChange} />
            </div>
          )}
        />
      </div>

      <Button type="submit" size="lg" className="min-h-12" disabled={isSubmitting || uploading}>
        {isSubmitting ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
