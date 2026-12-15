import { Compass } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function DashboardNotFound() {
  return (
    <EmptyState
      icon={Compass}
      title="This page is on its way"
      description="The section you opened is being built next. Head back to your dashboard home in the meantime."
      action={
        <Button asChild className="min-h-11">
          <Link href="/dashboard">Go to dashboard home</Link>
        </Button>
      }
    />
  );
}
