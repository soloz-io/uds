"use client";

import * as React from "react";
import { Badge } from "@/components/primitives/Badge";
import { Button } from "@/components/primitives/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/primitives/Card";
import { Icon } from "@/components/primitives/Icon";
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
  onScheduleChange,
  onRunBackup,
}: BackupScheduleCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div className="min-w-0 flex-1 pr-4">
          <CardTitle className="text-sm">Schedule &amp; Local Repository</CardTitle>
          <CardDescription className="truncate text-xs">
            {localRepoPath || "Host-managed local Restic repository"}
          </CardDescription>
        </div>
        <Select
          value={schedule}
          onValueChange={(val) => onScheduleChange?.(val as BackupScheduleOption)}
          disabled={busy}
        >
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="manual_only">Manual only</SelectItem>
            <SelectItem value="daily">Daily (OS background)</SelectItem>
            <SelectItem value="weekly">Weekly (OS background)</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {lastRun ? (
            <>
              <Badge variant={lastRun.outcome === "failed" ? "destructive" : "secondary"}>
                {OUTCOME_LABEL[lastRun.outcome]}
              </Badge>
              <span>
                {lastRun.snapshotId ? `Snapshot ${lastRun.snapshotId}` : lastRun.timestamp}
              </span>
            </>
          ) : (
            <span>No backups run yet</span>
          )}
        </div>
        <Button size="sm" onClick={onRunBackup} disabled={busy || !hasRecoverySecret}>
          <Icon name="Download" size="sm" />
          {busy ? "Backing Up…" : "Back Up Now"}
        </Button>
      </CardContent>
    </Card>
  );
}
