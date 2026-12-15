"use client";

import { MapPin, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import divisionsData from "@/data/divisions.json";
import servicesData from "@/data/services.json";
import { Button } from "@/components/ui/button";
import { FieldSelect } from "@/components/ui/field-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
          <FieldSelect id="hero-service" value={serviceId} onValueChange={setServiceId} options={servicesData.map((s) => ({ value: s.service_id, label: s.name }))} />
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
            <FieldSelect id="hero-division" value={division} onValueChange={setDivision} placeholder="Select area" icon={<MapPin className="text-ink-muted" />} options={[{ value: "", label: "Any area" }, ...divisionsData.map((d) => ({ value: d, label: d }))]} />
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
