"use client";

import * as React from "react";
import { Button } from "@/components/primitives/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/primitives/Card";
import { Input } from "@/components/primitives/Input";
import { Label } from "@/components/primitives/Label";

export interface CloudDriveConnectPayload {
  clientId: string;
  email?: string;
  tokenJson: string;
}

export interface CloudDriveCardProps {
  driveConnected?: boolean;
  driveEmail?: string | null;
  driveFolderName?: string;
  oauthClientId?: string | null;
  busy?: boolean;
  onConnectDrive?: (input: CloudDriveConnectPayload) => void;
  onDisconnectDrive?: () => void;
}

export function CloudDriveCard({
  driveConnected = false,
  driveEmail = null,
  driveFolderName = "WaypointBackups",
  oauthClientId = "",
  busy = false,
  onConnectDrive,
  onDisconnectDrive,
}: CloudDriveCardProps) {
  const [clientIdDraft, setClientIdDraft] = React.useState<string | undefined>(undefined);
  const [emailDraft, setEmailDraft] = React.useState("");
  const [tokenDraft, setTokenDraft] = React.useState("");
  const effectiveClientId = clientIdDraft ?? oauthClientId ?? "";

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-sm">Google Drive (drive.file)</CardTitle>
          <CardDescription className="text-xs">
            {driveConnected
              ? `Connected${driveEmail ? ` (${driveEmail})` : ""} · Folder: ${driveFolderName}`
              : "Not connected (local Restic repository only)"}
          </CardDescription>
        </div>
        {driveConnected && (
          <Button size="sm" variant="outline" onClick={onDisconnectDrive} disabled={busy}>
            Disconnect
          </Button>
        )}
      </CardHeader>
      {!driveConnected && (
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onConnectDrive?.({
                clientId: effectiveClientId,
                email: emailDraft || undefined,
                tokenJson: tokenDraft,
              });
              setTokenDraft("");
            }}
            className="space-y-3"
          >
            <div className="space-y-1">
              <Label htmlFor="drive-client-id">Google OAuth Client ID</Label>
              <Input
                id="drive-client-id"
                required
                placeholder="1234567890-abc.apps.googleusercontent.com"
                value={effectiveClientId}
                onChange={(e) => setClientIdDraft(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="drive-email">Google Account Email (optional)</Label>
              <Input
                id="drive-email"
                placeholder="user@example.com"
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="drive-token">OAuth Token JSON</Label>
              <Input
                id="drive-token"
                required
                type="password"
                placeholder='{"access_token":...}'
                value={tokenDraft}
                onChange={(e) => setTokenDraft(e.target.value)}
              />
            </div>
            <Button type="submit" size="sm" disabled={busy}>
              Connect Google Drive
            </Button>
          </form>
        </CardContent>
      )}
    </Card>
  );
}
