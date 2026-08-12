"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { Modal } from "@/components/surfaces/modal";
import { Button } from "@/components/ui/button";
import { Select, type SelectOption } from "@/components/inputs/select";

export interface DeleteColumnDialogProps {
  open: boolean;
  /** Name of the column being deleted. */
  columnName: string;
  /** Number of cards in the column. */
  cardCount: number;
  /** Available destination columns for card relocation. */
  destinationColumns: SelectOption[];
  /** Called with the destination column id, or null if the column was empty. */
  onConfirm: (destinationColumnId: string | null) => void;
  onCancel: () => void;
}

/**
 * Inner body — remounted each time the dialog opens via `key`,
 * which resets the select to the first destination by default.
 */
function DeleteColumnDialogBody({
  columnName,
  cardCount,
  destinationColumns,
  onConfirm,
  onCancel,
}: Omit<DeleteColumnDialogProps, "open">) {
  const hasCards = cardCount > 0;
  const [destination, setDestination] = React.useState(
    destinationColumns[0]?.value ?? "",
  );

  function handleConfirm() {
    onConfirm(hasCards ? destination : null);
  }

  return (
    <Modal
      open
      onClose={onCancel}
      title="Delete column"
      size="sm"
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            className="press-feedback"
            onClick={onCancel}
          >
            Cancel
          </Button>
          {/* Danger idiom (§15): destructive controls may tint the focus ring. */}
          <Button
            variant="destructive"
            size="sm"
            className="press-feedback focus-visible:ring-danger-strong/20"
            onClick={handleConfirm}
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
            Delete column
          </Button>
        </>
      }
    >
      {hasCards ? (
        <div className="flex flex-col gap-3">
          <p className="text-pretty">
            <strong className="font-semibold text-primary">{columnName}</strong>{" "}
            contains <span className="tabular-nums">{cardCount}</span> {cardCount === 1 ? "card" : "cards"}. Choose a
            column to move them to before deleting.
          </p>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-secondary">
              Move cards to
            </span>
            <Select
              value={destination}
              onValueChange={setDestination}
              options={destinationColumns}
              size="sm"
            />
          </label>
        </div>
      ) : (
        <p className="text-pretty">
          <strong className="font-semibold text-primary">{columnName}</strong>{" "}
          contains no cards. It will be removed immediately.
        </p>
      )}
    </Modal>
  );
}

export function DeleteColumnDialog({
  open,
  columnName,
  ...rest
}: DeleteColumnDialogProps) {
  if (!open) return null;

  // Key on columnName so the body remounts (and resets state) for each target
  return (
    <DeleteColumnDialogBody
      key={columnName}
      columnName={columnName}
      {...rest}
    />
  );
}
