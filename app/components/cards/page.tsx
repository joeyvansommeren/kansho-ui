import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function CardsPage() {
  return (
    <PlaygroundShell
      title="Cards"
      description="Reusable surfaces for compact product content, from quiet grey panels to outlined white cards."
      breadcrumb={[{ label: "Cards" }]}
    >
      <Section title="Variant comparison" hint="surface = soft card shadow + hairline ring; outline = hairline border only; muted = fill only">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card variant="surface" className="p-4">
            <div className="text-[13px] font-semibold text-primary">
              Surface (default)
            </div>
            <p className="mt-1 text-[12px] leading-[18px] text-secondary">
              Layered card shadow carrying its own 1px ring, in both modes.
            </p>
          </Card>
          <Card variant="outline" className="p-4">
            <div className="text-[13px] font-semibold text-primary">
              Outline
            </div>
            <p className="mt-1 text-[12px] leading-[18px] text-secondary">
              Explicit hairline in both light and dark, for card-on-card contexts.
            </p>
          </Card>
          <Card variant="muted" className="p-4">
            <div className="text-[13px] font-semibold text-primary">
              Muted
            </div>
            <p className="mt-1 text-[12px] leading-[18px] text-secondary">
              Quiet fill, no border. For promotional or explanatory panels.
            </p>
          </Card>
        </div>
      </Section>

      <Section title="Grey background" hint="Reference style from the Vercel card screenshot">
        <Card variant="muted" className="max-w-[480px] p-8">
          <CardTitle className="max-w-[320px] text-[22px] leading-[28px] tracking-[-0.2px]">
            Deploy your shadcn/ui app on Vercel
          </CardTitle>
          <p className="mt-6 max-w-[330px] text-[18px] leading-[28px] text-secondary">
            Trusted by OpenAI, Sonos, Adobe, and more.
          </p>
          <p className="mt-5 max-w-[350px] text-[18px] leading-[28px] text-secondary">
            Vercel provides tools and infrastructure to deploy apps and features
            at scale.
          </p>
          <Button variant="secondary" className="mt-8">
            Deploy Now
          </Button>
        </Card>
      </Section>

      <Section title="Outlined card" hint="White card with an internal grey panel">
        <Card variant="outline" className="max-w-[620px] p-5">
          <div className="rounded-md bg-surface-muted/65 p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle>Coding Agent</CardTitle>
                <CardDescription>
                  Searching web, reading source, then writing a compact patch.
                </CardDescription>
              </div>
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium leading-4 text-accent-strong">
                Running
              </span>
            </div>
            <div className="mt-5 h-1 rounded-full bg-border-soft">
              <div className="h-full w-[42%] rounded-full bg-accent" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-4">
            <div className="text-[12px] leading-[18px] text-secondary">
              2 of 5 checks complete. Waiting on browser verification.
            </div>
            <Button variant="ghost" size="sm">
              View run
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </Card>
      </Section>

      <Section title="Composition" hint="Header · content · footer">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Workspace health</CardTitle>
              <CardDescription>Signals from the last 24 hours.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-[12px] text-secondary">
                {["Build passed", "No blocked runs", "Budget below warning"].map(
                  (item) => (
                    <div key={item} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-success-strong" />
                      <span>{item}</span>
                    </div>
                  ),
                )}
              </div>
            </CardContent>
            <Separator />
            <CardFooter className="pt-3">
              <Button variant="secondary" size="sm">
                Open report
              </Button>
            </CardFooter>
          </Card>

          <Card variant="muted" className="p-4">
            <div className="text-[13px] font-semibold text-primary">
              Quiet panel
            </div>
            <p className="mt-1 text-[12px] leading-[18px] text-secondary">
              Useful for promotional or explanatory content where the panel
              should feel softer than a bordered surface.
            </p>
          </Card>

          <Card variant="outline" className="p-4">
            <div className="text-[13px] font-semibold text-primary">
              Plain outline
            </div>
            <p className="mt-1 text-[12px] leading-[18px] text-secondary">
              The default product card: restrained border, white surface, and no
              decorative elevation.
            </p>
          </Card>

          <Card
            asChild
            variant="outline"
            className="block p-4 transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <Link href="/components/run-details">
              <div className="flex items-center justify-between gap-3">
                <div className="text-[13px] font-semibold text-primary">
                  Linked card
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-tertiary" />
              </div>
              <p className="mt-1 text-[12px] leading-[18px] text-secondary">
                Keeps card chrome while letting the child own navigation
                semantics.
              </p>
            </Link>
          </Card>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
