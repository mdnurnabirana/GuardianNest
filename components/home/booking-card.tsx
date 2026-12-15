"use client";

import { MapPin, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import divisionsData from "@/data/divisions.json";
import servicesData from "@/data/services.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const selectClass =
  "flex h-11 w-full items-center rounded-md border border-input bg-background px-3 text-sm text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none";

export function BookingCard() {
  const router = useRouter();
  const [serviceId, setServiceId] = useState(servicesData[0].service_id);
  const [date, setDate] = useState("");
  const [division, setDivision] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    router.push(`/service/${serviceId}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-lg"
    >
      <p className="font-serif text-lg font-semibold text-ink">Find care near you</p>
      <p className="mt-0.5 text-sm text-ink-muted">
        No payment to start — booking takes about two minutes.
      </p>

      <div className="mt-4 space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="hero-service">What care do you need?</Label>
          <select
            id="hero-service"
            className={selectClass}
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
          >
            {servicesData.map((s) => (
              <option key={s.service_id} value={s.service_id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="hero-date">When?</Label>
            <Input
              id="hero-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hero-division">Division</Label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" />
              <select
                id="hero-division"
                className={`${selectClass} pl-9`}
                value={division}
                onChange={(e) => setDivision(e.target.value)}
              >
                <option value="">Select area</option>
                {divisionsData.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <Button type="submit" className="mt-4 min-h-11 w-full">
        <Search />
        Find care
      </Button>
    </form>
  );
}
