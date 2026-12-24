"use client";

import * as React from "react";
import { ConnectionTargetsDialog } from "@/components/composites/ConnectionTargetsDialog";
import type { CloudTargetInput, ConnectionApiKey } from "./useConnectionTargetsFeature.d";

export interface ConnectionTargetsFeatureProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  apiKeys: ConnectionApiKey[];
  /** Local emulators running on this computer; without any, none can be added. */
  emulators?: string[];
  error?: string | null;
  className?: string;
  /** Resolves true once stored. */
  onSaveApiKey?: (name: string, value: string) => Promise<boolean>;
  onSaveCloudTarget?: (target: CloudTargetInput) => void;
  onSaveEmulatorTarget?: (name: string) => void;
}

/**
 * ConnectionTargetsFeature
 *
 * Feature entrypoint composing ConnectionTargetsDialog (composites/).
 */
export function ConnectionTargetsFeature(props: ConnectionTargetsFeatureProps) {
  return <ConnectionTargetsDialog {...props} />;
}
