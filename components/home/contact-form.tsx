"use client";

import { CircleCheck, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ContactForm() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };

  if (sent) {
    return (
      <>
      <Toaster position="top-center" />
      <div
        role="status"
        className="flex flex-col items-center rounded-xl border border-success-soft bg-success-soft/50 px-6 py-10 text-center"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
          <CircleCheck className="size-6" />
        </span>
        <h3 className="mt-4 font-serif text-xl font-semibold text-ink">
          Thank you — message received
        </h3>
        <p className="mt-1 max-w-sm text-sm text-ink-muted">
          Our support team replies within a few hours, any time of day or
          night. For urgent care needs, call us instead.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-5 min-h-11"
          onClick={() => setSent(false)}
        >
          Send another message
        </Button>
      </div>
      </>
    );
  }

  return (
    <>
      <Toaster position="top-center" />
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="contact-name" label="Your name" required>
          <Input id="contact-name" name="name" required placeholder="Full name" autoComplete="name" />
        </Field>
        <Field id="contact-phone" label="Phone" required>
          <Input
            id="contact-phone"
            name="phone"
            type="tel"
            required
            placeholder="+880…"
            autoComplete="tel"
          />
        </Field>
      </div>
      <Field id="contact-email" label="Email" required>
        <Input
          id="contact-email"
          name="email"
          type="email"
          required
          placeholder="you@example.com"
          autoComplete="email"
        />
      </Field>
      <Field id="contact-message" label="How can we help?" required>
        <Textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          placeholder="Tell us who needs care, where, and when — we will suggest the right service."
        />
      </Field>
      <Button type="submit" size="lg" className="min-h-12 w-full sm:w-auto">
        <Send />
        Send message
      </Button>
    </form>
    </>
  );
}
