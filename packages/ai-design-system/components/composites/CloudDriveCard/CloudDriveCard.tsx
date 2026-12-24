"use client";

import * as React from "react";
import { Badge } from "@/components/primitives/Badge";
import { Button } from "@/components/primitives/Button";
import { Card, CardContent } from "@/components/primitives/Card";

export interface CloudDriveCardProps {
  driveConnected?: boolean;
  driveEmail?: string | null;
  driveFolderName?: string;
  /** Google access was removed and has to be approved again. */
  driveNeedsReconnect?: boolean;
  /** Waiting for the person to approve access in their browser. */
  driveConnecting?: boolean;
  busy?: boolean;
  onConnectDrive?: () => void;
  onCancelConnectDrive?: () => void;
  onDisconnectDrive?: () => void;
}

export function CloudDriveCard({
  driveConnected = false,
  driveEmail = null,
  driveFolderName = "WaypointBackups",
  driveNeedsReconnect = false,
  driveConnecting = false,
  busy = false,
  onConnectDrive,
  onCancelConnectDrive,
  onDisconnectDrive,
}: CloudDriveCardProps) {
  let badge: React.ReactNode = <Badge variant="outline" className="text-xs">Not connected</Badge>;
  let description = "Backups stay on this computer until Google Drive is connected.";
  if (driveConnecting) {
    badge = <Badge variant="warning" className="text-xs">Waiting for approval</Badge>;
    description = "Choose a Google account and approve access in your browser.";
  } else if (driveConnected && driveNeedsReconnect) {
    badge = <Badge variant="destructive" className="text-xs">Access removed</Badge>;
    description = `Google access was removed${driveEmail ? ` for ${driveEmail}` : ""}. Reconnect to continue backing up.`;
  } else if (driveConnected) {
    badge = <Badge variant="success" className="text-xs">Connected</Badge>;
    description = `${driveEmail ? `${driveEmail} · ` : ""}Folder: ${driveFolderName}`;
  }

  let connectLabel = "Connect Google Drive";
  if (driveConnected) {
    connectLabel = driveNeedsReconnect ? "Reconnect Google Drive" : "Use another account";
  }

  return (
    <Card className="border-border bg-card/50">
      <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold text-foreground">Google Drive</span>
            {badge}
          </div>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {driveConnecting ? (
            <Button variant="outline" size="sm" onClick={onCancelConnectDrive}>
              Cancel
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
      </CardContent>
    </Card>
  );
}
