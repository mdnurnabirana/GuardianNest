"use client";

import {
  CalendarCheck,
  Inbox,
  LogOut,
  Settings,
  User,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable } from "@/components/ui/data-table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { CardSkeleton } from "@/components/ui/loading-skeletons";
import { StatCard } from "@/components/ui/stat-card";
import { StatusPill } from "@/components/ui/status-pill";
import { Switch } from "@/components/ui/switch";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface DemoBooking {
  id: string;
  service: string;
  customer: string;
  status: string;
  payment: string;
  total: string;
}

const demoRows: DemoBooking[] = [
  { id: "1", service: "Baby Care", customer: "Ayesha R.", status: "Confirmed", payment: "Paid", total: "৳3,000" },
  { id: "2", service: "Elderly Care", customer: "Karim U.", status: "Pending", payment: "Unpaid", total: "৳2,500" },
  { id: "3", service: "Sick Care", customer: "Sharmin P.", status: "Completed", payment: "Paid", total: "৳4,000" },
];

export function UiDemo() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [email, setEmail] = useState("not-an-email");

  return (
    <div className="space-y-8">
      <div className="rounded-lg border border-border bg-surface p-6">
        <p className="mb-3 text-sm font-semibold text-ink">Buttons (shadcn)</p>
        <div className="flex flex-wrap gap-2">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge>Default badge</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Avatar>
            <AvatarFallback>AR</AvatarFallback>
          </Avatar>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="sm">
                  Hover for tooltip
                </Button>
              </TooltipTrigger>
              <TooltipContent>Tooltip content</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-lg border border-border bg-surface p-6">
          <p className="text-sm font-semibold text-ink">Form controls + Field</p>
          <Field
            id="demo-email"
            label="Email"
            required
            error={email.includes("@") ? undefined : "Enter a valid email address"}
            hint="We never share your email."
          >
            <Input
              id="demo-email"
              type="email"
              value={email}
              aria-invalid={!email.includes("@")}
              aria-describedby="demo-email-hint demo-email-error"
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </Field>
          <Field id="demo-notes" label="Care notes" hint="Feeding schedule, medication, allergies…">
            <Textarea id="demo-notes" placeholder="Anything the caregiver should know" />
          </Field>
          <Field id="demo-service" label="Service">
            <Select defaultValue="baby">
              <SelectTrigger id="demo-service">
                <SelectValue placeholder="Select a service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="baby">Baby Care</SelectItem>
                <SelectItem value="elderly">Elderly Care</SelectItem>
                <SelectItem value="sick">Sick Care</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>

        <div className="space-y-5 rounded-lg border border-border bg-surface p-6">
          <p className="text-sm font-semibold text-ink">Checkbox · Switch · Radio</p>
          <label className="flex items-center gap-2 text-sm text-ink">
            <Checkbox defaultChecked id="demo-check" />
            <span>Background-checked caregivers only</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-ink">
            <Switch defaultChecked id="demo-switch" />
            <span>Email notifications</span>
          </label>
          <RadioGroup defaultValue="hours" className="flex gap-4">
            <label className="flex items-center gap-2 text-sm text-ink">
              <RadioGroupItem value="hours" id="demo-rh" />
              <span>Hourly</span>
            </label>
            <label className="flex items-center gap-2 text-sm text-ink">
              <RadioGroupItem value="days" id="demo-rd" />
              <span>Daily</span>
            </label>
          </RadioGroup>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="demo-scroll">Scroll area</Label>
            <ScrollArea className="h-24 rounded-md border border-border p-3">
              <ul className="space-y-1 text-sm text-ink-muted">
                {["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Barisal", "Sylhet"].map((c) => (
                  <li key={c}>{c} division</li>
                ))}
              </ul>
            </ScrollArea>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="bookings">Bookings</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-3 text-sm text-ink-muted">
          Tabs content — keyboard navigable Radix tabs.
        </TabsContent>
        <TabsContent value="bookings" className="mt-3 text-sm text-ink-muted">
          Your booking requests appear here.
        </TabsContent>
        <TabsContent value="reviews" className="mt-3 text-sm text-ink-muted">
          Reviews you received will appear here.
        </TabsContent>
      </Tabs>

      <div className="flex flex-wrap gap-3">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Open dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Example dialog</DialogTitle>
              <DialogDescription>Radix dialog with themed tokens, focus trap and Esc close.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">Open menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>My account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User /> Profile
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings /> Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <LogOut /> Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="destructive"
          onClick={() => {
            setConfirmed(false);
            setConfirmOpen(true);
          }}
        >
          Delete booking (confirm demo)
        </Button>
        {confirmed ? (
          <span className="self-center text-sm font-medium text-success">
            Confirmed — dialog demo worked.
          </span>
        ) : null}
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        onConfirm={() => {
          setConfirmed(true);
          setConfirmOpen(false);
        }}
        title="Delete this booking?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        destructive
      />

      <Card>
        <CardHeader>
          <CardTitle>Card component</CardTitle>
          <CardDescription>shadcn Card mapped to GuardianNest tokens.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-ink-muted">
          Card content area with muted-foreground description text.
        </CardContent>
      </Card>

      <div className="space-y-4">
        <PageHeader
          eyebrow="Wrapper demo"
          title="Page header"
          description="Eyebrow + serif title + description + actions."
          actions={<Button size="sm"><CalendarCheck /> New booking</Button>}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard
            label="Total bookings"
            value="128"
            delta="+12% vs last month"
            deltaTone="up"
            icon={CalendarCheck}
          />
          <StatCard
            label="Revenue"
            value="৳3,50,000"
            delta="-2% vs last month"
            deltaTone="down"
            icon={Wallet}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusPill status="Pending" />
          <StatusPill status="Confirmed" />
          <StatusPill status="Completed" />
          <StatusPill status="Cancelled" />
          <StatusPill status="Paid" />
          <StatusPill status="Unpaid" />
        </div>
        <DataTable<DemoBooking>
          columns={[
            { key: "service", header: "Service", cell: (r) => r.service },
            { key: "customer", header: "Customer", cell: (r) => r.customer },
            { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
            { key: "payment", header: "Payment", cell: (r) => <StatusPill status={r.payment} /> },
            { key: "total", header: "Total", cell: (r) => r.total, className: "tabular-nums" },
          ]}
          data={demoRows}
          getRowKey={(r) => r.id}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <EmptyState
            icon={Inbox}
            title="No bookings yet"
            description="When you create a booking it will appear here."
            action={<Button size="sm">Book a caregiver</Button>}
          />
          <ErrorState onRetry={() => undefined} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    </div>
  );
}
