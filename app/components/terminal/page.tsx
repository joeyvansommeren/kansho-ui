import { Terminal, type TerminalLine } from "@/components/sandbox/terminal";
import {
  PlaygroundShell,
  Section,

} from "@/components/playground/playground-shell";

const BUILD_LINES: TerminalLine[] = [
  { kind: "system", text: "▶  bun run build", timestamp: "14:02:01" },
  { kind: "stdout", text: "$ next build", timestamp: "14:02:01" },
  { kind: "stdout", text: "   ▲ Next.js 15.3.2", timestamp: "14:02:01" },
  { kind: "stdout", text: "" },
  { kind: "stdout", text: "   Creating an optimized production build ...", timestamp: "14:02:02" },
  { kind: "stdout", text: " ✓ Compiled successfully", timestamp: "14:02:18" },
  { kind: "stdout", text: " ✓ Linting and checking validity of types", timestamp: "14:02:19" },
  { kind: "stdout", text: " ✓ Collecting page data", timestamp: "14:02:19" },
  { kind: "stdout", text: " ✓ Generating static pages (81/81)", timestamp: "14:02:22" },
  { kind: "stdout", text: " ✓ Collecting build traces", timestamp: "14:02:23" },
  { kind: "stdout", text: " ✓ Finalizing page optimization", timestamp: "14:02:24" },
  { kind: "stdout", text: "" },
  { kind: "system", text: "Route (app)                       Size     First Load JS", timestamp: "14:02:24" },
  { kind: "stdout", text: "┌ ○ /                             4.2 kB        142 kB", timestamp: "14:02:24" },
  { kind: "stdout", text: "├ ○ /samples/agent-dashboard     12.8 kB       150 kB", timestamp: "14:02:24" },
  { kind: "stdout", text: "└ ○ /samples/code-agent           9.1 kB        147 kB", timestamp: "14:02:24" },
  { kind: "stdout", text: "" },
  { kind: "system", text: "Build complete — 81 static routes", timestamp: "14:02:24" },
];

const ERROR_LINES: TerminalLine[] = [
  { kind: "system", text: "▶  bunx tsc --noEmit" },
  { kind: "stdout", text: "" },
  { kind: "stderr", text: "src/auth/session.ts(20,5): error TS2322: Type 'null' is not assignable to type 'JWTPayload'." },
  { kind: "stderr", text: "src/auth/session.ts(20,5):   Expected: JWTPayload" },
  { kind: "stderr", text: "src/auth/session.ts(20,5):   Received: null" },
  { kind: "stdout", text: "" },
  { kind: "stderr", text: "Found 1 error." },
];

const TEST_LINES: TerminalLine[] = [
  { kind: "system", text: "▶  bun run test" },
  { kind: "stdout", text: "" },
  { kind: "stdout", text: " PASS  tests/auth.test.ts" },
  { kind: "stdout", text: "   ✓ createSession returns a signed JWT (48ms)" },
  { kind: "stdout", text: "   ✓ verifySession validates a good token (12ms)" },
  { kind: "stdout", text: "   ✗ verifySession returns null on tampered token (8ms)" },
  { kind: "stdout", text: "" },
  { kind: "stderr", text: "  ● verifySession › returns null on tampered token" },
  { kind: "stderr", text: "" },
  { kind: "stderr", text: "    Expected: AuthError" },
  { kind: "stderr", text: "    Received: null" },
  { kind: "stdout", text: "" },
  { kind: "system", text: "Tests: 1 failed, 2 passed, 3 total — 68ms" },
];

export default function TerminalPage() {
  return (
    <PlaygroundShell
      title="Terminal"
      description="Sandbox shell surface: streamed stdout and stderr, timestamps, an active prompt row, and copy."
      breadcrumb={[{ label: "Terminal" }]}
    >
      <Section title="Build output with timestamps">
        <Terminal title="Build" lines={BUILD_LINES} />
      </Section>

      <Section title="TypeScript error output">
        <Terminal title="tsc" lines={ERROR_LINES} />
      </Section>

      <Section title="Test run with failure">
        <Terminal title="Test" lines={TEST_LINES} />
      </Section>

      <Section title="With active prompt">
        <Terminal
          title="~/project"
          lines={BUILD_LINES.slice(0, 4)}
          prompt="~/code/example-agent-app"
          promptValue="bun run lint"
          maxHeight="160px"
        />
      </Section>
    </PlaygroundShell>
  );
}
