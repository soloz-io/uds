"use client";

import * as React from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/primitives/Alert";
import { Button } from "@/components/primitives/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/primitives/Card";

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
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-sm">Recovery Secret</CardTitle>
          <CardDescription className="text-xs">
            {hasRecoverySecret ? "Configured in OS keychain" : "Not configured"}
          </CardDescription>
        </div>
        {!hasRecoverySecret ? (
          <Button size="sm" onClick={onSetupSecret} disabled={busy}>
            Generate Recovery Secret
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={onRotateSecret} disabled={busy}>
            Rotate Secret
          </Button>
        )}
      </CardHeader>
      {oneTimeSecret && !secretConfirmed && (
        <CardContent>
          <Alert>
            <AlertTitle>Save Your Recovery Secret Now (Shown Once)</AlertTitle>
            <AlertDescription className="space-y-2 text-xs">
              <div className="break-all rounded bg-muted p-2 font-mono">{oneTimeSecret}</div>
              <p>
                Store this secret safely. Loss of this secret means encrypted backups cannot be recovered on a new machine.
              </p>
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
