import { DiffView, type DiffFile } from "@/components/sandbox/diff-view";
import {
  PlaygroundShell,
  Section,

} from "@/components/playground/playground-shell";

const FILES: DiffFile[] = [
  {
    path: "src/auth/session.ts",
    stat: "±14",
    lines: [
      { kind: "hunk", text: "@@ -1,6 +1,8 @@" },
      { kind: "unchanged", text: "import { nanoid } from 'nanoid';", lineOld: 1, lineNew: 1 },
      { kind: "removed", text: "import { createHmac } from 'crypto';", lineOld: 2 },
      { kind: "added", text: "import { SignJWT, jwtVerify } from 'jose';", lineNew: 2 },
      { kind: "added", text: "import { getSecret } from './secret';", lineNew: 3 },
      { kind: "unchanged", text: "", lineOld: 3, lineNew: 4 },
      { kind: "unchanged", text: "const SESSION_TTL = 60 * 60 * 24 * 7;", lineOld: 4, lineNew: 5 },
      { kind: "hunk", text: "@@ -12,10 +14,12 @@" },
      { kind: "unchanged", text: "export async function createSession(userId: string) {", lineOld: 12, lineNew: 14 },
      { kind: "unchanged", text: "  const sessionId = nanoid();", lineOld: 13, lineNew: 15 },
      { kind: "removed", text: "  const token = signHmac({ sub: userId, sid: sessionId });", lineOld: 14 },
      { kind: "added", text: "  const token = await new SignJWT({ sub: userId, sid: sessionId })", lineNew: 16 },
      { kind: "added", text: "    .setProtectedHeader({ alg: 'HS256' })", lineNew: 17 },
      { kind: "added", text: "    .setExpirationTime(SESSION_TTL + 's')", lineNew: 18 },
      { kind: "added", text: "    .sign(getSecret());", lineNew: 19 },
      { kind: "unchanged", text: "  return { sessionId, token };", lineOld: 15, lineNew: 20 },
      { kind: "unchanged", text: "}", lineOld: 16, lineNew: 21 },
    ],
  },
  {
    path: "src/auth/secret.ts",
    stat: "+8",
    lines: [
      { kind: "hunk", text: "@@ -0,0 +1,8 @@" },
      { kind: "added", text: "import { createSecretKey } from 'crypto';", lineNew: 1 },
      { kind: "added", text: "", lineNew: 2 },
      { kind: "added", text: "let _key: CryptoKey | undefined;", lineNew: 3 },
      { kind: "added", text: "", lineNew: 4 },
      { kind: "added", text: "export function getSecret() {", lineNew: 5 },
      { kind: "added", text: "  if (!_key) _key = createSecretKey(process.env.SESSION_SECRET!, 'utf8');", lineNew: 6 },
      { kind: "added", text: "  return _key;", lineNew: 7 },
      { kind: "added", text: "}", lineNew: 8 },
    ],
  },
  {
    path: "package.json",
    stat: "+1",
    lines: [
      { kind: "hunk", text: "@@ -8,6 +8,7 @@" },
      { kind: "unchanged", text: '  "dependencies": {', lineOld: 8, lineNew: 8 },
      { kind: "added", text: '    "jose": "^5.2.1",', lineNew: 9 },
      { kind: "unchanged", text: '    "nanoid": "^5.0.7",', lineOld: 9, lineNew: 10 },
      { kind: "unchanged", text: '    "next": "^15.3.2"', lineOld: 10, lineNew: 11 },
      { kind: "unchanged", text: "  }", lineOld: 11, lineNew: 12 },
    ],
  },
];

export default function DiffViewPage() {
  return (
    <PlaygroundShell
      title="Diff view"
      description="Unified multi-file diff with per-file headers, hunk separators, and add/remove colouring."
      breadcrumb={[{ label: "Diff view" }]}
    >
      <Section title="Multi-file diff">
        <DiffView files={FILES} />
      </Section>

      <Section title="Single file, collapsed by default">
        <DiffView files={[FILES[0]!]} defaultOpen={false} />
      </Section>
    </PlaygroundShell>
  );
}
