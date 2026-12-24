"use client";

import * as React from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/primitives/Alert";
import { Badge } from "@/components/primitives/Badge";
import { Button } from "@/components/primitives/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/primitives/Dialog";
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

export interface BackupRestoreDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What the restore replaces, such as "Local VM". */
  targetName?: string;
  driveConnected?: boolean;
  driveEmail?: string | null;
  /** Google access was removed and has to be approved again. */
  driveNeedsReconnect?: boolean;
  /** Waiting for the person to approve access in their browser. */
  driveConnecting?: boolean;
  /** Null until backups are listed. */
  snapshots?: BackupRestoreSnapshotOption[] | null;
  selectedSnapshotId?: string;
  busy?: boolean;
  /** A restore is running, as opposed to any other action. */
  restoring?: boolean;
  error?: string | null;
  className?: string;
  onConnectDrive?: () => void;
  onCancelConnectDrive?: () => void;
  onDisconnectDrive?: () => void;
  onLoadSnapshots?: (recoverySecret: string) => void;
  onSelectSnapshot?: (snapshotId: string) => void;
  onRestoreSnapshot?: (snapshotId: string, recoverySecret: string) => void;
}

/**
 * BackupRestoreDialog Composite
 *
 * Restores a backup onto this computer: choose where the backup is, unlock it with its
 * recovery secret, pick a snapshot.
 */
export function BackupRestoreDialog({
  open,
  onOpenChange,
  targetName = "this computer",
  driveConnected = false,
  driveEmail = null,
  driveNeedsReconnect = false,
  driveConnecting = false,
  snapshots = null,
  selectedSnapshotId = "",
  busy = false,
  restoring = false,
  error = null,
  className,
  onConnectDrive,
  onCancelConnectDrive,
  onDisconnectDrive,
  onLoadSnapshots,
  onSelectSnapshot,
  onRestoreSnapshot,
}: BackupRestoreDialogProps) {
  const [secret, setSecret] = React.useState("");

  // A secret never outlives the dialog it was typed into.
  const [prevOpen, setPrevOpen] = React.useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    setSecret("");
  }

  let source = "This computer. Connect Google Drive to restore from there instead.";
  if (driveConnecting) source = "Choose a Google account and approve access in your browser.";
  else if (driveConnected && driveNeedsReconnect) source = `Google access was removed${driveEmail ? ` for ${driveEmail}` : ""}.`;
  else if (driveConnected) source = driveEmail ?? "Google Drive";

  let connectLabel = "Connect Google Drive";
  if (driveConnected) connectLabel = driveNeedsReconnect ? "Reconnect Google Drive" : "Use another account";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("max-h-[90dvh] overflow-y-auto sm:max-w-lg", className)}>
        <DialogHeader>
          <DialogTitle>Restore Waypoint from Backup</DialogTitle>
          <DialogDescription>
            Replaces the Waypoint data of {targetName} with a backup.
          </DialogDescription>
        </DialogHeader>

        <div className="grid min-w-0 grid-cols-1 gap-4">
          {error && (
            <Alert variant="destructive">
              <AlertTitle>Restore Error</AlertTitle>
              <AlertDescription className="break-words">{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 gap-1.5" role="group" aria-labelledby="backup-restore-source">
            <div className="flex items-center gap-2">
              <span id="backup-restore-source" className="text-sm font-medium">
                Backup location
              </span>
              {driveConnecting && <Badge variant="warning">Waiting for approval</Badge>}
              {!driveConnecting && driveConnected && (
                <Badge variant={driveNeedsReconnect ? "destructive" : "success"}>
                  {driveNeedsReconnect ? "Access removed" : "Connected"}
                </Badge>
              )}
            </div>
            <p className="break-words text-sm text-muted-foreground">{source}</p>
            <div className="flex flex-wrap gap-2">
              {driveConnecting ? (
                <Button variant="outline" size="sm" onClick={onCancelConnectDrive}>
                  Cancel sign-in
                </Button>
              ) : (
                <>
                  <Button
                    variant={driveConnected && !driveNeedsReconnect ? "outline" : "default"}
                    size="sm"
                    onClick={onConnectDrive}
                    disabled={busy}
                  >
                    {connectLabel}
                  </Button>
                  {driveConnected && (
                    <Button variant="outline" size="sm" onClick={onDisconnectDrive} disabled={busy}>
                      Disconnect
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            <Label htmlFor="backup-restore-secret">Recovery Secret</Label>
            <Input
              id="backup-restore-secret"
              type="password"
              autoComplete="off"
              placeholder="wpbk-..."
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              aria-describedby="backup-restore-secret-hint"
            />
            <p id="backup-restore-secret-hint" className="text-sm text-muted-foreground">
              Shown once when backups were set up. Without it, a backup cannot be opened.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="justify-self-start"
              disabled={busy || !secret.trim()}
              onClick={() => onLoadSnapshots?.(secret)}
            >
              List Restic Snapshots
            </Button>
          </div>

          {snapshots && snapshots.length > 0 && (
            <div className="grid grid-cols-1 gap-1.5">
              <Label htmlFor="backup-snapshot-select">Snapshot</Label>
              <Select value={selectedSnapshotId} onValueChange={(id) => onSelectSnapshot?.(id)} disabled={busy}>
                <SelectTrigger id="backup-snapshot-select" className="w-full min-w-0">
                  <SelectValue placeholder="Select a snapshot" />
                </SelectTrigger>
                <SelectContent>
                  {snapshots.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {new Date(s.time).toLocaleString()} · {s.hostname}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={restoring}>
            Cancel
          </Button>
          <Button
            onClick={() => onRestoreSnapshot?.(selectedSnapshotId, secret)}
            disabled={busy || !snapshots?.length || !selectedSnapshotId || !secret.trim()}
          >
            {restoring ? "Restoring…" : "Restore Selected Snapshot"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
