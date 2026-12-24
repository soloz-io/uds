"use client";

import * as React from "react";
import { Badge } from "@/components/primitives/Badge";
import { Button } from "@/components/primitives/Button";
import { Card, CardContent } from "@/components/primitives/Card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/primitives/Select";

export type BackupScheduleOption = "manual_only" | "daily" | "weekly";
export type BackupScheduleRunOutcome = "succeeded" | "skipped_offline" | "failed";

export interface BackupScheduleRunRecord {
  timestamp: string;
  outcome: BackupScheduleRunOutcome;
  snapshotId?: string | null;
  detail?: string | null;
}

export interface BackupScheduleCardProps {
  localRepoPath?: string;
  hasRecoverySecret?: boolean;
  schedule?: BackupScheduleOption;
  lastRun?: BackupScheduleRunRecord | null;
  busy?: boolean;
  /** A backup is running, as opposed to any other action. */
  backingUp?: boolean;
  onScheduleChange?: (schedule: BackupScheduleOption) => void;
  onRunBackup?: () => void;
}

const OUTCOME_LABEL: Record<BackupScheduleRunOutcome, string> = {
  succeeded: "Succeeded",
  skipped_offline: "Skipped (Offline)",
  failed: "Failed",
};

export function BackupScheduleCard({
  localRepoPath,
  hasRecoverySecret = false,
  schedule = "manual_only",
  lastRun = null,
  busy = false,
  backingUp = false,
  onScheduleChange,
  onRunBackup,
}: BackupScheduleCardProps) {
  return (
    <Card className="border-border bg-card/50">
      <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold text-foreground">Schedule</span>
            {lastRun && (
              <Badge
                variant={
                  lastRun.outcome === "failed"
                    ? "destructive"
                    : lastRun.outcome === "succeeded"
                      ? "success"
                      : "warning"
                }
                className="text-xs"
              >
                {OUTCOME_LABEL[lastRun.outcome]}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {lastRun ? `Last backup: ${new Date(lastRun.timestamp).toLocaleString()}` : "No backups run yet"}
          </p>
          {localRepoPath && (
            <p className="truncate font-mono text-xs text-muted-foreground" title={localRepoPath}>
              {localRepoPath}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Select
            value={schedule}
            onValueChange={(val) => onScheduleChange?.(val as BackupScheduleOption)}
            disabled={busy}
          >
            <SelectTrigger className="w-48" aria-label="Backup schedule">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="manual_only">Manual only</SelectItem>
              <SelectItem value="daily">Daily (OS background)</SelectItem>
              <SelectItem value="weekly">Weekly (OS background)</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" onClick={onRunBackup} disabled={busy || !hasRecoverySecret}>
            {backingUp ? "Backing Up…" : "Back Up Now"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
