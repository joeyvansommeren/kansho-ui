"use client";

import * as React from "react";
import { FileTree, type FileNode } from "@/components/sandbox/file-tree";
import {
  PlaygroundShell,
  Section,
  StateGrid,
} from "@/components/playground/playground-shell";

const NODES: FileNode[] = [
  {
    id: "src",
    name: "src",
    kind: "folder",
    defaultOpen: true,
    children: [
      {
        id: "auth",
        name: "auth",
        kind: "folder",
        defaultOpen: true,
        children: [
          { id: "session", name: "session.ts", kind: "file", language: "ts", badge: "modified", hint: "+12 −3" },
          { id: "jwt", name: "jwt.ts", kind: "file", language: "ts" },
          { id: "middleware", name: "middleware.ts", kind: "file", language: "ts", badge: "added" },
        ],
      },
      {
        id: "components",
        name: "components",
        kind: "folder",
        children: [
          { id: "login", name: "login-form.tsx", kind: "file", language: "tsx", badge: "modified" },
          { id: "button", name: "button.tsx", kind: "file", language: "tsx" },
        ],
      },
      { id: "types", name: "types.ts", kind: "file", language: "ts" },
      { id: "index", name: "index.ts", kind: "file", language: "ts" },
    ],
  },
  {
    id: "tests",
    name: "tests",
    kind: "folder",
    children: [
      { id: "auth-test", name: "auth.test.ts", kind: "file", language: "ts", badge: "added" },
    ],
  },
  { id: "readme", name: "README.md", kind: "file", language: "md" },
  { id: "package", name: "package.json", kind: "file", language: "json" },
];

const CONFLICT_NODES: FileNode[] = [
  {
    id: "api",
    name: "api",
    kind: "folder",
    defaultOpen: true,
    children: [
      { id: "routes", name: "routes.ts", kind: "file", language: "ts", badge: "conflict" },
      { id: "schema", name: "schema.sql", kind: "file", language: "sql", badge: "modified" },
      { id: "migrations", name: "migrations", kind: "folder", children: [
        { id: "m1", name: "0042_user_schema.sql", kind: "file", language: "sql", badge: "added" },
      ]},
    ],
  },
  { id: "env", name: ".env.local", kind: "file", badge: "ignored" },
];

export default function FileTreePage() {
  const [selectedId, setSelectedId] = React.useState<string>("session");

  return (
    <PlaygroundShell
      title="File tree"
      description="Collapsible project tree with status badges for files the agent has touched."
      breadcrumb={[{ label: "File tree" }]}
    >
      <Section title="Standard tree with badges">
        <FileTree
          nodes={NODES}
          selectedId={selectedId}
          onSelect={setSelectedId}
          className="max-w-xs"
        />
      </Section>

      <Section title="Compact density with conflict badges">
        <FileTree
          nodes={CONFLICT_NODES}
          density="compact"
          className="max-w-xs"
        />
      </Section>

      <StateGrid
        items={[
          {
            label: "Comfortable",
            node: <FileTree nodes={NODES.slice(0, 1)} density="comfortable" className="w-52" />,
          },
          {
            label: "Compact",
            node: <FileTree nodes={NODES.slice(0, 1)} density="compact" className="w-52" />,
          },
        ]}
        cols={2}
      />
    </PlaygroundShell>
  );
}
