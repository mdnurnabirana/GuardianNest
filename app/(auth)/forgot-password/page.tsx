"use client";

import { Mail } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not send reset email");
        return;
      }
      setSent(true);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-accent-soft text-primary">
          <Mail className="size-6" />
        </span>
        <h1 className="mt-4 font-serif text-3xl font-semibold text-ink">
          Forgot your password?
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Enter your account email and we will send you a secure reset link
          (valid for 1 hour).
        </p>
      </div>

      {sent ? (
        <div
          role="status"
          className="mt-8 rounded-lg border border-success-soft bg-success-soft/50 p-5 text-center text-sm text-ink"
        >
          If an account exists for that email, a password reset link is on its
          way. Check your inbox (and spam folder).
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <Field id="forgot-email" label="Email address" required>
            <Input
              id="forgot-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </Field>
          <Button type="submit" size="lg" className="min-h-12 w-full" disabled={loading}>
            {loading ? "Sending…" : "Send reset link"}
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-ink-muted">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Back to login
        </Link>
      </p>
    </div>
  );
}
