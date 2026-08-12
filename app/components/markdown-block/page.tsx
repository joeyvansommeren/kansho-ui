import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";
import { MarkdownBlock } from "@/components/agent/markdown-block";

export default function MarkdownBlockPage() {
  return (
    <PlaygroundShell
      title="Markdown block"
      description="A scoped style sheet for rendered markdown — used inside assistant message bubbles, run summaries, and reference cards. Does not parse; pass already-rendered HTML or JSX."
      breadcrumb={[
        { label: "Markdown block" },
      ]}
    >
      <Section title="All elements">
        <MarkdownBlock>
          <h1>Audit log review</h1>
          <p>
            The audit-log branch is mostly safe. There is{" "}
            <strong>one risky change</strong> — the addition of a new event
            type to the persistence enum.{" "}
            <a href="#">Open the diff</a>.
          </p>

          <h2>Findings</h2>
          <ul>
            <li>Three commits are doc-only and can be merged immediately.</li>
            <li>
              One commit touches the database schema. It should be reviewed
              against the existing <code>idx_audit_log_event</code> index.
            </li>
            <li>The last commit only renames test fixtures.</li>
          </ul>

          <h3>Suggested order</h3>
          <ol>
            <li>Land the doc commits today.</li>
            <li>Hold the schema commit for review.</li>
            <li>Land the test fixture rename last.</li>
          </ol>

          <h4>Note</h4>
          <blockquote>
            The schema change does not include a backfill migration. New rows
            will carry the new event type; older rows will not. That is
            probably fine, but worth confirming with the platform team.
          </blockquote>

          <hr />

          <h3>Reproduction</h3>
          <p>The failing assertion, for reference:</p>
          <pre>
            <code>{`test("sum adds", () => {
  expect(sum(2, 2)).toBe(4); // received 1 — the impl subtracts
});`}</code>
          </pre>

          <h2>Commits</h2>
          <table>
            <thead>
              <tr>
                <th>SHA</th>
                <th>Author</th>
                <th>Risk</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>a31bf02</code>
                </td>
                <td>Daisy</td>
                <td>low</td>
              </tr>
              <tr>
                <td>
                  <code>4e8c1a9</code>
                </td>
                <td>Daisy</td>
                <td>medium</td>
              </tr>
              <tr>
                <td>
                  <code>9b22d33</code>
                </td>
                <td>Carson</td>
                <td>low</td>
              </tr>
            </tbody>
          </table>
        </MarkdownBlock>
      </Section>

      <Section title="Inline in an assistant message">
        <div className="max-w-[680px] rounded-lg border border-border-soft bg-surface p-4">
          <div className="mb-2 text-[11px] uppercase tracking-[0.06em] text-tertiary">
            Assistant
          </div>
          <MarkdownBlock>
            <p>
              Here&apos;s the short version, sir. The change is{" "}
              <em>almost</em> entirely cosmetic, with one exception worth
              flagging:
            </p>
            <ul>
              <li>
                <strong>4e8c1a9</strong> — adds a new event type, no backfill.
              </li>
            </ul>
            <p>
              Shall I draft a follow-up commit with the missing migration?
            </p>
          </MarkdownBlock>
        </div>
      </Section>

      <Section title="Compact density">
        <div className="max-w-[640px] rounded-lg border border-border-soft bg-surface p-4">
          <MarkdownBlock density="compact">
            <h3>Compact</h3>
            <p>Tighter line height for high-density surfaces like inspectors and trace blocks.</p>
            <ul>
              <li>Slightly less leading.</li>
              <li>Everything else identical.</li>
            </ul>
          </MarkdownBlock>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
