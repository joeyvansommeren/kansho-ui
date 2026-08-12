import { AgentCommunicationLane } from "@/components/agent-setup/agent-communication-lane";
import {
  PlaygroundShell,
  Section,
} from "@/components/playground/playground-shell";

export default function Page() {
  return (
    <PlaygroundShell
      title="Agent communication lane"
      description="The message bus between agents, rendered as a lane of request/reply pairs. Each entry shows who asked whom, the request, the reply, any artifact, and where the exchange stands."
      breadcrumb={[{ label: "Agent communication lane" }]}
    >
      <Section title="Mission chatter">
        <div className="max-w-[600px]">
          <AgentCommunicationLane
            messages={[
              {
                id: "msg-01",
                sender: "Plan & dispatch",
                receiver: "Changelog reader",
                request: "Pull every merged PR since the 2.13 tag and group them by area.",
                reply: "Found 38 PRs across 6 areas. Returning the grouped list.",
                artifact: "prs-2.14.json",
                status: "accepted",
                timestamp: "11:02",
              },
              {
                id: "msg-02",
                sender: "Plan & dispatch",
                receiver: "Drafter",
                request: "Write the highlights section from the grouped PR list.",
                status: "pending",
                timestamp: "11:04",
              },
              {
                id: "msg-03",
                sender: "Drafter",
                receiver: "Reviewer",
                request: "Draft ready — please review the tone of the highlights.",
                reply: "Two phrasing nits, otherwise good. Sending notes.",
                artifact: "review-notes.md",
                status: "rerouted",
                timestamp: "11:09",
              },
              {
                id: "msg-04",
                sender: "Publisher",
                receiver: "Plan & dispatch",
                request: "Requesting approval to post externally.",
                status: "expired",
                timestamp: "11:20",
              },
            ]}
          />
        </div>
      </Section>
    </PlaygroundShell>
  );
}
