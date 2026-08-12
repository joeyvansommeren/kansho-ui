"use client";

import * as React from "react";
import { Field } from "@/components/inputs/field";
import { PlaygroundShell, Section, StateGrid } from "@/components/playground/playground-shell";
import { DatePicker, DatePickerCalendar, type DateRange } from "@/components/ui/date-picker";

const TODAY = new Date(2026, 4, 21);
const TOMORROW = new Date(2026, 4, 22);
const NEXT_WEEK = new Date(2026, 4, 28);

export default function DatePickerPage() {
  const [single, setSingle] = React.useState<Date | undefined>(TODAY);
  const [empty, setEmpty] = React.useState<Date | undefined>();
  const [range, setRange] = React.useState<DateRange>({
    from: TOMORROW,
    to: NEXT_WEEK,
  });

  return (
    <PlaygroundShell
      title="Date Picker"
      description="Compact date selection for product forms. Single date and range variants use the same trigger, calendar surface, disabled-date handling, and field status language."
      breadcrumb={[{ label: "Date Picker" }]}
    >
      <Section title="Single date">
        <div className="max-w-[360px]">
          <Field label="Review deadline" hint="Weekends and past dates can be disabled per use case.">
            <DatePicker
              value={single}
              onValueChange={setSingle}
              minDate={TODAY}
              disabledDates={[new Date(2026, 4, 25), new Date(2026, 4, 26)]}
            />
          </Field>
        </div>
      </Section>

      <Section title="State matrix">
        <StateGrid
          cols={3}
          items={[
            {
              label: "Empty",
              node: (
                <div className="w-full max-w-[260px]">
                  <DatePicker value={empty} onValueChange={setEmpty} />
                </div>
              ),
            },
            {
              label: "Selected",
              node: (
                <div className="w-full max-w-[260px]">
                  <DatePicker value={TODAY} />
                </div>
              ),
            },
            {
              label: "Open",
              node: <DatePickerCalendar value={TODAY} />,
            },
            {
              label: "Invalid",
              node: (
                <div className="w-full max-w-[260px]">
                  <DatePicker status="error" placeholder="Required date" />
                </div>
              ),
            },
            {
              label: "Disabled",
              node: (
                <div className="w-full max-w-[260px]">
                  <DatePicker value={TODAY} disabled />
                </div>
              ),
            },
            {
              label: "Disabled dates",
              node: (
                <DatePickerCalendar
                  value={TOMORROW}
                  minDate={TODAY}
                  disabledDates={[new Date(2026, 4, 23), new Date(2026, 4, 24)]}
                />
              ),
            },
          ]}
        />
      </Section>

      <Section title="Range">
        <div className="max-w-[420px]">
          <Field label="Execution window" description="The second click completes the range.">
            <DatePicker
              mode="range"
              range={range}
              onRangeChange={setRange}
              minDate={TODAY}
            />
          </Field>
        </div>
      </Section>
    </PlaygroundShell>
  );
}
