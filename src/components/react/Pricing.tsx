import { useState, type CSSProperties } from "react";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type Billing = "monthly" | "annual";
type Plan = {
  name: string;
  description: string;
  monthly: number | null; // null = custom pricing
  cta: string;
  featured?: boolean;
  accent: string;
  includes: string;
  features: string[];
};

const ANNUAL_DISCOUNT = 0.2;

const PLANS: Plan[] = [
  {
    name: "Organic+",
    description: "Plan and schedule social content.",
    monthly: 30,
    cta: "Book a demo",
    accent: "#83ebe0",
    includes: "What's included",
    features: [
      "Posts drafted from your brand book and past results",
      "Posts fitted to Instagram, TikTok, and LinkedIn",
      "Organic agent rewrites and schedules",
      "Post and channel analytics",
    ],
  },
  {
    name: "Performance+",
    description: "Manage Meta ad spend with Jaina.",
    monthly: 300,
    cta: "Book a demo",
    featured: true,
    accent: "#b9abff",
    includes: "Everything in Organic+, plus",
    features: [
      "Jaina reads your Meta account and explains what changed",
      "Optimizer proposes moves inside your guardrails",
      "Every budget move waits for your approval",
      "A scheduled report of every move it made",
    ],
  },
  {
    name: "Creative+",
    description: "Creative automation for your catalog. Managed pilot.",
    monthly: null,
    cta: "Book a demo",
    accent: "#ffaeaa",
    includes: "What's included",
    features: [
      "Templates from your After Effects projects",
      "Variations that inherit from a base template",
      "Landscape, square and vertical ads",
      "Approved renders staged on Meta as paused ads",
    ],
  },
];

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

function PlanCard({ plan, billing, index }: { plan: Plan; billing: Billing; index: number }) {
  const perMonth = plan.monthly === null ? null : billing === "annual" ? plan.monthly * (1 - ANNUAL_DISCOUNT) : plan.monthly;

  return (
    <Card
      style={{ "--accent": plan.accent } as CSSProperties}
      className="relative gap-6 overflow-hidden rounded-2xl border-white/15 bg-[#101014] py-7 [--card-pad:1.6rem]"
    >
      <CardHeader>
        <h3 className="flex items-center justify-between font-display text-[clamp(1.5rem,2.15vw,1.875rem)] font-medium text-[var(--accent)]">
          {plan.name}
          <span aria-hidden="true" className="font-mono text-sm opacity-80">0{index + 1}</span>
        </h3>
        <CardDescription className="text-base lg:min-h-[3rem]">{plan.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-6">
        <div className="min-h-[4.5rem] border-b pb-6">
          {perMonth === null ? (
            <p className="font-display text-5xl font-medium tracking-tight">Custom</p>
          ) : (
            <p className="flex items-baseline gap-1.5">
              <span className="font-display text-5xl font-medium tabular-nums tracking-tight">{usd(perMonth)}</span>
              <span className="text-muted-foreground">/ month</span>
            </p>
          )}
          <p className="mt-1 text-sm text-muted-foreground">
            {perMonth === null
              ? "Priced on render volume and templates."
              : billing === "annual"
                ? `Billed ${usd(perMonth * 12)} yearly.`
                : "Billed monthly. Switch to yearly to save 20%."}
          </p>
        </div>
        <a
          href="#demo"
          className={cn(
            "inline-flex min-h-12 w-full items-center justify-center rounded-full border border-white/25 text-base font-semibold transition-colors hover:bg-[var(--accent)] hover:text-black",
            plan.featured && "bg-[#f5f1e9] text-[#101014]",
          )}
        >
          {plan.cta}
        </a>
        <div>
          <p className="text-sm text-muted-foreground">{plan.includes}:</p>
          <ul className="mt-4 flex flex-col gap-3">
            {plan.features.map((f) => (
              <li key={f} className="flex gap-2.5 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

export function PricingSection() {
  const [billing, setBilling] = useState<Billing>("monthly");
  const annual = billing === "annual";

  return (
    <section id="pricing" className="border-t border-white/10 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-balance font-display text-h2 font-normal text-foreground">Choose a plan.</h2>
            <p className="mt-4 max-w-[46ch] text-lead text-muted-foreground">
              Choose monthly or yearly billing for Organic+ and Performance+.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3 text-sm font-medium">
              <button
                className={cn("min-h-11 cursor-pointer", annual ? "text-muted-foreground" : "text-foreground")}
                onClick={() => setBilling("monthly")}
              >
                Monthly
              </button>
              <Switch
                aria-label="Bill yearly"
                checked={annual}
                onCheckedChange={(on) => setBilling(on ? "annual" : "monthly")}
              />
              <button
                className={cn("min-h-11 cursor-pointer", annual ? "text-foreground" : "text-muted-foreground")}
                onClick={() => setBilling("annual")}
              >
                Yearly
              </button>
            </div>
            <Badge variant="violet" className="text-[#c4b8ff]">Save 20%</Badge>
          </div>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PLANS.map((plan, i) => (
            <PlanCard key={plan.name} plan={plan} billing={billing} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
