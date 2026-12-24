export interface ConnectionApiKey {
  name: string;
  label: string;
  configured: boolean;
}

export interface CloudTargetInput {
  name: string;
  cloudUrl: string;
  oidcIssuer: string;
  oidcClientId: string;
}

export interface UseConnectionTargetsFeatureReturn {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  apiKeys: ConnectionApiKey[];
  /** Local emulators running on this computer; without any, none can be added. */
  emulators?: string[];
  error?: string | null;
  /** Resolves true once stored. */
  onSaveApiKey?: (name: string, value: string) => Promise<boolean>;
  onSaveCloudTarget?: (target: CloudTargetInput) => void;
  onSaveEmulatorTarget?: (name: string) => void;
}

export function useConnectionTargetsFeature(): UseConnectionTargetsFeatureReturn;
