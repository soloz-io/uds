"use client";

import * as React from "react";
import { Button } from "@/components/primitives/Button";
import { Input } from "@/components/primitives/Input";
import { Label } from "@/components/primitives/Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/primitives/Select";
import { cn } from "@/lib/utils";

export interface BackupRestoreSnapshotOption {
  id: string;
  shortId: string;
  time: string;
  hostname: string;
  tags?: string[] | null;
}

export interface BackupRestoreCardProps {
  snapshots?: BackupRestoreSnapshotOption[] | null;
  selectedSnapshotId?: string;
  busy?: boolean;
  className?: string;
  onLoadSnapshots?: (recoverySecret: string) => void;
  onSelectSnapshot?: (snapshotId: string) => void;
  onRestoreSnapshot?: (snapshotId: string, recoverySecret: string) => void;
}

export function BackupRestoreCard({
  snapshots = null,
  selectedSnapshotId = "",
  busy = false,
  className,
  onLoadSnapshots,
  onSelectSnapshot,
  onRestoreSnapshot,
}: BackupRestoreCardProps) {
  const [restoreSecret, setRestoreSecret] = React.useState("");
  const effectiveSnapshot =
    selectedSnapshotId || (snapshots && snapshots.length > 0 ? snapshots[snapshots.length - 1].id : "");

  return (
    <div className={cn("flex w-full flex-col gap-4", className)}>
      <div className="space-y-2">
        <Label htmlFor="backup-restore-secret">Recovery Secret</Label>
        <Input
          id="backup-restore-secret"
          type="password"
          placeholder="wpbk-..."
          value={restoreSecret}
          onChange={(e) => setRestoreSecret(e.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          Encrypted backups cannot be recovered without the recovery secret.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={busy || !restoreSecret.trim()}
          onClick={() => onLoadSnapshots?.(restoreSecret)}
        >
          List Restic Snapshots
        </Button>
      </div>

      {snapshots && snapshots.length > 0 && (
        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="backup-snapshot-select">Available Snapshots</Label>
            <Select value={effectiveSnapshot} onValueChange={(val) => onSelectSnapshot?.(val)}>
              <SelectTrigger id="backup-snapshot-select">
                <SelectValue placeholder="Select a snapshot" />
              </SelectTrigger>
              <SelectContent>
                {snapshots.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.shortId} · {s.time} ({s.hostname})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end">
            <Button
              disabled={busy || !effectiveSnapshot}
              onClick={() => onRestoreSnapshot?.(effectiveSnapshot, restoreSecret)}
            >
              {busy ? "Restoring…" : "Restore Selected Snapshot"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
