import { PlaygroundShell, Section } from "@/components/playground/playground-shell";
import { MarkdownBlock } from "@/components/agent/markdown-block";
import { ReasoningActivity } from "@/components/agent/reasoning-activity";
import { TraceBlock } from "@/components/agent/trace-block";

const SHORT_TRACE = `The user wants to know which Stripe invoices are overdue.
I should query the Stripe API filtered by status = "open" and due_date < today,
then group by customer so the message draft has one line per account.`;

const LONG_TRACE = `Inspecting the schema: invoices.due_date is nullable, so the
filter should also exclude rows where due_date is null. Customer names should
be looked up from customers.name via the customer_id foreign key. I'll cap the
output at 25 rows to keep token cost predictable and add a "show all" suggestion
in the assistant reply if the count exceeds that.`;

export default function TraceBlockPage() {
  return (
    <PlaygroundShell
      title="Reasoning activity / trace block"
      description="Live reasoning activity is shown while the assistant is thinking or searching. Trace blocks remain the quieter archived view for detailed reasoning after the step finishes."
      breadcrumb={[{ label: "Trace block" }]}
    >
      <Section title="Live reasoning activity" hint="Shown while the assistant is working">
        <ReasoningActivity
          action="Searching"
          query="JWT auth vulnerabilities and middleware security best practices"
          sources={[
            {
              title: "JWT verification best practices",
              url: "auth0.com/blog/jwt-security-best-practices",
            },
            {
              title: "Node.js authentication security guide",
              url: "owasp.org/www-project-nodejs-goat",
            },
            {
              title: "JWT attacks · Web Security Academy",
              url: "portswigger.net/web-security/jwt",
            },
          ]}
        />
      </Section>

      <Section title="Compact thinking state" hint="Before sources appear">
        <ReasoningActivity
          thoughtFor="Thought for 1s"
          action="Reading repository context"
          expanded
          sources={[]}
        />
      </Section>

      <Section title="Collapsed (default)">
        <TraceBlock thoughtForMs={2300} body={SHORT_TRACE} />
      </Section>

      <Section title="Expanded">
        <TraceBlock thoughtForMs={5800} body={LONG_TRACE} defaultOpen label="Plain text reasoning" />
      </Section>

      <Section title="Markdown reasoning stream">
        <TraceBlock thoughtForMs={4100} defaultOpen label="Markdown reasoning">
          <MarkdownBlock density="compact" className="max-w-none text-[12px]">
            <p>
              I should answer with the safe storage pattern first, then show the
              exact Route Handler shape because the user mentioned Next.js.
            </p>
            <ul>
              <li>
                Prefer <strong>HttpOnly cookies</strong> over localStorage.
              </li>
              <li>
                Include <code>Secure</code>, <code>SameSite=Lax</code>, and a
                server-side expiry.
              </li>
              <li>
                Mention CSRF only after the basic recommendation is clear.
              </li>
            </ul>
          </MarkdownBlock>
        </TraceBlock>
      </Section>

      <Section title="Streaming and error states">
        <div className="flex flex-col gap-2">
          <TraceBlock
            thoughtForMs={900}
            status="thinking"
            label="Searching sources"
            body="Checking the local auth helpers before drafting the final answer."
            defaultOpen
          />
          <TraceBlock
            thoughtForMs={1600}
            status="error"
            label="Reasoning interrupted"
            body="The repository search timed out before the source list was complete."
          />
        </div>
      </Section>

      <Section title="Stacked alongside tool calls" hint="In a real timeline">
        <div className="flex flex-col gap-2">
          <TraceBlock thoughtForMs={2300} body={SHORT_TRACE} defaultOpen />
          <TraceBlock thoughtForMs={1200} body="Now I'll run the query." />
          <TraceBlock thoughtForMs={4800} body={LONG_TRACE} />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
