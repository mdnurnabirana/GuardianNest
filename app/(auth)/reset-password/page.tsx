"use client";

import { KeyRound } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not reset password");
        return;
      }
      setDone(true);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="mx-auto w-full max-w-md text-center">
        <h1 className="font-serif text-3xl font-semibold text-ink">
          Reset link missing
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          This page needs a reset token from your email link.
        </p>
        <Button asChild className="mt-6 min-h-11">
          <Link href="/forgot-password">Request a new reset link</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-accent-soft text-primary">
          <KeyRound className="size-6" />
        </span>
        <h1 className="mt-4 font-serif text-3xl font-semibold text-ink">
          Choose a new password
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          At least 6 characters, with upper- and lowercase letters.
        </p>
      </div>

      {done ? (
        <div
          role="status"
          className="mt-8 rounded-lg border border-success-soft bg-success-soft/50 p-5 text-center text-sm text-ink"
        >
          <p className="font-semibold">Password updated.</p>
          <p className="mt-1 text-ink-muted">
            Use your new password to log in.
          </p>
          <Button asChild className="mt-4 min-h-11">
            <Link href="/login">Go to login</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <Field id="reset-password" label="New password" required>
            <Input
              id="reset-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </Field>
          <Field id="reset-confirm" label="Confirm new password" required>
            <Input
              id="reset-confirm"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />
          </Field>
          <Button type="submit" size="lg" className="min-h-12 w-full" disabled={loading}>
            {loading ? "Updating…" : "Set new password"}
          </Button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20" aria-busy="true">
          <span className="text-sm text-ink-muted">Loading…</span>
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
