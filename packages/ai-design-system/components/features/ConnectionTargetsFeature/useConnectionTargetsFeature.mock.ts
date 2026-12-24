"use client";

import * as React from "react";
import { mockApiKeys, mockEmulators } from "./ConnectionTargetsFeature.mocks";
import type { UseConnectionTargetsFeatureReturn } from "./useConnectionTargetsFeature.d";

export function useConnectionTargetsFeatureMock(): UseConnectionTargetsFeatureReturn {
  const [open, setOpen] = React.useState(true);
  const [apiKeys, setApiKeys] = React.useState(mockApiKeys);

  return {
    open,
    onOpenChange: setOpen,
    apiKeys,
    emulators: mockEmulators,
    error: null,
    onSaveApiKey: async (name, value) => {
      setApiKeys((prev) => prev.map((k) => (k.name === name ? { ...k, configured: value !== "" } : k)));
      return true;
    },
    onSaveCloudTarget: () => setOpen(false),
    onSaveEmulatorTarget: () => setOpen(false),
  };
}
