"use client";

import * as React from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/primitives/Alert";
import { Badge } from "@/components/primitives/Badge";
import { Button } from "@/components/primitives/Button";
import { Card, CardContent } from "@/components/primitives/Card";

export interface RecoverySecretCardProps {
  hasRecoverySecret?: boolean;
  oneTimeSecret?: string | null;
  secretConfirmed?: boolean;
  busy?: boolean;
  onSetupSecret?: () => void;
  onConfirmSecret?: () => void;
  onRotateSecret?: () => void;
}

export function RecoverySecretCard({
  hasRecoverySecret = false,
  oneTimeSecret = null,
  secretConfirmed = false,
  busy = false,
  onSetupSecret,
  onConfirmSecret,
  onRotateSecret,
}: RecoverySecretCardProps) {
  return (
    <Card className="border-border bg-card/50">
      <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold text-foreground">Recovery secret</span>
            {hasRecoverySecret ? (
              <Badge variant="success" className="text-xs">Configured</Badge>
            ) : (
              <Badge variant="warning" className="text-xs">Not configured</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {hasRecoverySecret
              ? "Configured in OS keychain. A new computer needs it to open your backups."
              : "Encrypts your backups. Generate it once before the first backup."}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {hasRecoverySecret ? (
            <Button variant="outline" size="sm" onClick={onRotateSecret} disabled={busy}>
              Rotate Secret
            </Button>
          ) : (
            <Button size="sm" onClick={onSetupSecret} disabled={busy}>
              Generate Recovery Secret
            </Button>
          )}
        </div>
      </CardContent>
      {oneTimeSecret && !secretConfirmed && (
        <CardContent className="px-5 pb-5 pt-0">
          <Alert>
            <AlertTitle>Save Your Recovery Secret Now (Shown Once)</AlertTitle>
            <AlertDescription className="flex flex-col items-start gap-2">
              <code className="break-all rounded bg-muted p-2 font-mono text-xs">{oneTimeSecret}</code>
              <p>Without it, your backups cannot be recovered on a new computer.</p>
              <Button size="sm" variant="secondary" onClick={onConfirmSecret}>
                I Have Saved This Recovery Secret
              </Button>
            </AlertDescription>
          </Alert>
        </CardContent>
      )}
    </Card>
  );
}
