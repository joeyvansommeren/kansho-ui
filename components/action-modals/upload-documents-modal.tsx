"use client";

import * as React from "react";
import { Upload, X } from "lucide-react";
import {
  ActionModal,
  ActionModalBody,
  ActionModalFooter,
} from "@/components/action-modals/action-modal";
import { FileIcon, type FileKind } from "@/components/action-modals/file-icon";
import { TabsBar, type SourceTab } from "@/components/action-modals/tabs-bar";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

type UploadFile = { id: number; kind: FileKind; name: string; size: string };

/* Monotonic id so rows keep stable keys: removing a file must not re-key
   (and so re-animate) the rows after it. */
let uploadFileId = 0;
const nextUploadFileId = () => ++uploadFileId;

const INITIAL_FILES: UploadFile[] = [
  { id: nextUploadFileId(), kind: "PDF", name: "document.pdf", size: "2.1MB" },
  { id: nextUploadFileId(), kind: "XLS", name: "document.xls", size: "0.5MB" },
];

const ACCEPTED_DOCUMENT_TYPES = ".pdf,.xls,.xlsx,.csv,.doc,.docx";

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes}B`;
  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) return `${kilobytes.toFixed(1)}KB`;
  return `${(kilobytes / 1024).toFixed(1)}MB`;
}

function getFileKind(fileName: string): FileKind {
  const extension = fileName.split(".").pop()?.toLowerCase();
  if (extension === "pdf") return "PDF";
  if (extension === "xls" || extension === "xlsx") return "XLS";
  if (extension === "csv") return "CSV";
  return "DOC";
}

function filesToUploadFiles(fileList: FileList) {
  return Array.from(fileList).map((file) => ({
    id: nextUploadFileId(),
    kind: getFileKind(file.name),
    name: file.name,
    size: formatFileSize(file.size),
  }));
}

interface UploadDocumentsModalProps {
  open?: boolean;
  className?: string;
  onClose?: () => void;
}

export function UploadDocumentsModal({
  open = true,
  className,
  onClose,
}: UploadDocumentsModalProps) {
  const [tab, setTab] = React.useState<SourceTab>("laptop");
  const [files, setFiles] = React.useState<UploadFile[]>(INITIAL_FILES);
  const [isDragging, setIsDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const addFiles = React.useCallback((fileList: FileList | null) => {
    if (!fileList?.length) return;
    setFiles((prev) => [...prev, ...filesToUploadFiles(fileList)]);
  }, []);

  return (
    <ActionModal
      open={open}
      onClose={onClose}
      title="Upload documents"
      className={cn("h-[448px]", className)}
    >
      <TabsBar active={tab} onChange={setTab} onClose={onClose} />
      <ActionModalBody
        id={`${tab}-panel`}
        role="tabpanel"
        aria-labelledby={`${tab}-tab`}
        className="px-3.5 py-3.5"
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_DOCUMENT_TYPES}
          aria-label="Select documents"
          className="sr-only"
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragEnter={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            event.dataTransfer.dropEffect = "copy";
            setIsDragging(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setIsDragging(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            addFiles(event.dataTransfer.files);
          }}
          className={cn(
            "group/drop grid h-[158px] w-full place-items-center rounded-lg border border-dashed border-border-default bg-canvas px-6 text-center text-secondary outline-none transition-colors duration-150 hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/50",
            // Active dropzone: colour-only — accent border + accent-soft wash.
            isDragging && "border-accent bg-accent-soft text-primary",
          )}
        >
          <div>
            <div className="mx-auto mb-3 inline-grid h-10 w-10 place-items-center rounded-full bg-surface-muted text-icon-muted transition-colors duration-150 group-hover/drop:bg-surface-muted/80 group-hover/drop:text-icon">
              <Upload className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </div>
            <p className="text-balance text-[12px] font-semibold leading-[18px] text-primary">
              {isDragging ? "Drop documents to add them" : "Click or drop documents"}
            </p>
            <p className="mt-0.5 text-pretty text-[11px] leading-4 text-tertiary">
              PDF, Word, spreadsheets, or CSV files
            </p>
          </div>
        </button>

        {files.length > 0 && (
          <ul className="mt-3 overflow-hidden rounded-lg border border-border-soft bg-surface">
            {files.map((file, i) => (
              <li
                key={file.id}
                className={cn(
                  // One-shot entrance as files are added; stable keys mean
                  // existing rows never replay it on removal.
                  "group/file animate-enter-up flex items-center gap-3 px-3 py-2 transition-colors duration-150 hover:bg-surface-hover",
                  i > 0 && "border-t border-border-soft",
                )}
              >
                <FileIcon kind={file.kind} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[12px] font-semibold leading-[18px] text-primary">
                    {file.name}
                  </span>
                  <span className="text-[11px] font-medium tabular-nums leading-4 text-tertiary">
                    {file.size}
                  </span>
                </div>
                <IconButton
                  aria-label={`Remove ${file.name}`}
                  onClick={() =>
                    setFiles((prev) => prev.filter((f) => f.id !== file.id))
                  }
                  // Revealed on row hover AND keyboard focus; 28px visual with a
                  // 40px effective hit area; press-feedback per the §16 exception.
                  className="press-feedback relative opacity-0 transition-[opacity,background-color,color,transform] focus-visible:opacity-100 group-hover/file:opacity-100 before:absolute before:-inset-1.5 before:content-['']"
                >
                  <X strokeWidth={1.8} />
                </IconButton>
              </li>
            ))}
          </ul>
        )}
      </ActionModalBody>

      <ActionModalFooter className="border-t-0 bg-surface px-3.5 pb-3.5 pt-0">
        <Button
          variant="secondary"
          onClick={() => setFiles([])}
          disabled={files.length === 0}
          className="press-feedback"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span>Clear all</span>
        </Button>
        <Button
          className="press-feedback flex-1"
          disabled={files.length === 0}
        >
          Add documents
        </Button>
      </ActionModalFooter>
    </ActionModal>
  );
}
