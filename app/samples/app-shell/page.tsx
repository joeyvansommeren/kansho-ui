"use client";

import * as React from "react";
import {
  ArrowLeft,
  Bell,
  Calendar,
  ChevronRight,
  CircleHelp,
  KeyRound,
  ListChecks,
  MessageSquare,
  Search,
  Settings as SettingsIcon,
  Sparkles,
  SquareStack,
  Tag,
  TerminalSquare,
  UserCog,
  Webhook,
} from "lucide-react";

import {
  AppShell,
  AppShellContent,
  AppShellHeader,
} from "@/components/shell/app-shell";
import { SideNav } from "@/components/shell/side-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/inputs/select";
import {
  SettingsRow,
  SettingsSection,
} from "@/components/surfaces/settings-row";

export default function AppShellSamplePage() {
  const [privateWorkspace, setPrivateWorkspace] = React.useState(true);
  const [customerPortal, setCustomerPortal] = React.useState(true);
  const [directMessages, setDirectMessages] = React.useState(true);
  const [adminApprovals, setAdminApprovals] = React.useState(true);
  const [assignee, setAssignee] = React.useState("org");

  return (
    <AppShell sidebar={<DemoSideNav />}>
      <AppShellHeader>
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 text-[13px] font-medium"
        >
          <span className="text-secondary">Settings</span>
          <ChevronRight
            className="h-3 w-3 text-tertiary"
            strokeWidth={1.8}
            aria-hidden
          />
          <span className="text-secondary">Workspace</span>
          <ChevronRight
            className="h-3 w-3 text-tertiary"
            strokeWidth={1.8}
            aria-hidden
          />
          <span className="text-primary">General</span>
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Notifications"
            className="inline-grid h-7 w-7 place-items-center rounded-full text-icon-muted hover:bg-surface-hover hover:text-icon"
          >
            <Bell className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
          <Button size="sm">Save changes</Button>
        </div>
      </AppShellHeader>

      <AppShellContent>
        <div className="mx-auto max-w-[760px] px-10 py-10">
          <header className="mb-8">
            <h1 className="text-[20px] font-semibold tracking-[-0.2px] text-primary">
              General
            </h1>
            <p className="mt-1 text-[12px] text-secondary">
              Configure workspace name, logo, and domain settings.
            </p>
          </header>

          <div className="grid gap-5">
            <Field label="Icon and name" description="Customise the workspace.">
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border-soft bg-surface-hover text-[12px] font-semibold text-secondary">
                  IT
                </div>
                <Input defaultValue="IT Help" />
              </div>
            </Field>

            <Field
              label="Workspace URL"
              description="URL identifier for your workspace. Changing it will redirect old URLs automatically."
            >
              <Input defaultValue="it-help" />
            </Field>

            <Field
              label="Workspace ID"
              description="Workspace identifier for use with the API."
            >
              <Input
                readOnly
                defaultValue="cmpd0dc100cg2mmm8v3xr833"
                className="bg-surface-hover font-mono text-[12px] text-secondary"
              />
            </Field>

            <Field
              label="Description"
              optional
              description="Purpose of this workspace, and the type of requests that should be directed to it by our team."
            >
              <Textarea
                rows={3}
                placeholder='E.g. "IT Help manages the software access requests, Slack permissions and equipment of the employees"'
              />
            </Field>
          </div>

          <div className="mt-10">
            <SettingsSection
              title="Settings"
              description="Workspace-level access and routing rules."
            >
              <SettingsRow
                label="Private workspace"
                description="Only accessible by workspace members."
                control={
                  <Toggle
                    checked={privateWorkspace}
                    onCheckedChange={setPrivateWorkspace}
                    aria-label="Private workspace"
                  />
                }
              />
              <SettingsRow
                label="Customer portal"
                description="Allow this workspace's customers to respond to questions in the customer portal."
                control={
                  <Toggle
                    checked={customerPortal}
                    onCheckedChange={setCustomerPortal}
                    aria-label="Customer portal"
                  />
                }
              />
              <SettingsRow
                label="Direct messages"
                description="Allow this workspace's customers to respond to questions in Slack DMs."
                control={
                  <Toggle
                    checked={directMessages}
                    onCheckedChange={setDirectMessages}
                    aria-label="Direct messages"
                  />
                }
              />
              <SettingsRow
                label="Assignee options"
                description="Configure who can be an assignee for tickets in this workspace."
                control={
                  <Select
                    value={assignee}
                    onValueChange={setAssignee}
                    options={[
                      { value: "org", label: "Organization members" },
                      { value: "workspace", label: "Workspace members" },
                      { value: "admins", label: "Admins only" },
                    ]}
                    className="w-[220px]"
                  />
                }
              />
              <SettingsRow
                label="Admin approvals"
                description="Workspace Admins to approve invites on behalf of other users."
                control={
                  <Toggle
                    checked={adminApprovals}
                    onCheckedChange={setAdminApprovals}
                    aria-label="Admin approvals"
                  />
                }
              />
            </SettingsSection>
          </div>
        </div>
      </AppShellContent>
    </AppShell>
  );
}

function DemoSideNav() {
  return (
    <SideNav
      className="border-r-0"
      width={244}
      collapsible={false}
      workspace={{ name: "IT Help", initials: "IT" }}
      sections={[
        {
          id: "back",
          items: [
            {
              id: "back",
              label: "Back to main menu",
              icon: ArrowLeft,
            },
          ],
        },
        {
          id: "search",
          items: [{ id: "search", label: "Search", icon: Search }],
        },
        {
          id: "organization",
          label: "Organization",
          items: [
            { id: "product-design", label: "Product Design", icon: SquareStack },
          ],
        },
        {
          id: "workspace",
          label: "Workspace",
          items: [
            { id: "general", label: "General", icon: SettingsIcon, active: true },
            { id: "slack", label: "Slack", icon: MessageSquare },
            { id: "slas", label: "SLAs", icon: Sparkles },
            { id: "schedules", label: "Business schedules", icon: Calendar },
            { id: "statuses", label: "Statuses", icon: ListChecks },
            { id: "tags", label: "Tags", icon: Tag },
            { id: "tasks", label: "Tasks", icon: ListChecks },
            { id: "fields", label: "Fields", icon: TerminalSquare },
            { id: "api", label: "API Keys", icon: KeyRound },
            { id: "webhooks", label: "Webhooks", icon: Webhook },
          ],
        },
        {
          id: "user",
          items: [{ id: "prefs", label: "User Preferences", icon: UserCog }],
        },
      ]}
      footer={
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between rounded-md px-2 py-1 text-[12px] text-secondary hover:bg-surface">
            <span className="inline-flex items-center gap-2">
              <UserCog className="h-3.5 w-3.5 text-icon-muted" strokeWidth={1.8} />
              Add members
            </span>
          </div>
          <div className="flex items-center justify-between rounded-md px-2 py-1 text-[12px] text-secondary hover:bg-surface">
            <span className="inline-flex items-center gap-2">
              <CircleHelp className="h-3.5 w-3.5 text-icon-muted" strokeWidth={1.8} />
              Help
            </span>
            <span className="rounded-full bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-secondary">
              12 New
            </span>
          </div>
        </div>
      }
    />
  );
}
