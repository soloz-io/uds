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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/primitives/Tabs";
import { cn } from "@/lib/utils";

export interface ConnectionTargetsApiKey {
  /** The variable the key is stored under, such as OPENAI_API_KEY. */
  name: string;
  label: string;
  configured: boolean;
}

export interface ConnectionTargetsCloudInput {
  name: string;
  cloudUrl: string;
  oidcIssuer: string;
  oidcClientId: string;
}

export interface ConnectionTargetsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  apiKeys: ConnectionTargetsApiKey[];
  /** Local emulators running on this computer; without any, none can be added. */
  emulators?: string[];
  error?: string | null;
  className?: string;
  /** Resolves true once stored; the typed key is then cleared. */
  onSaveApiKey?: (name: string, value: string) => Promise<boolean>;
  onSaveCloudTarget?: (target: ConnectionTargetsCloudInput) => void;
  onSaveEmulatorTarget?: (name: string) => void;
}

const EMPTY_TARGET: ConnectionTargetsCloudInput = {
  name: "Cloud Kamarkat Box",
  cloudUrl: "",
  oidcIssuer: "",
  oidcClientId: "",
};

/**
 * ConnectionTargetsDialog Composite
 *
 * Stores model API keys, and adds a cloud environment or a local emulator to connect to.
 */
export function ConnectionTargetsDialog({
  open,
  onOpenChange,
  apiKeys,
  emulators = [],
  error = null,
  className,
  onSaveApiKey,
  onSaveCloudTarget,
  onSaveEmulatorTarget,
}: ConnectionTargetsDialogProps) {
  const [drafts, setDrafts] = React.useState<Record<string, string>>({});
  const [target, setTarget] = React.useState(EMPTY_TARGET);
  const [emulator, setEmulator] = React.useState("");

  // A typed key never outlives the dialog it was typed into.
  const [prevOpen, setPrevOpen] = React.useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    setDrafts({});
    setEmulator("");
  }

  const saveKey = async (name: string) => {
    if (await onSaveApiKey?.(name, drafts[name] ?? "")) {
      setDrafts((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const setField = (field: keyof ConnectionTargetsCloudInput) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setTarget((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("max-h-[90dvh] overflow-y-auto sm:max-w-lg", className)}>
        <DialogHeader>
          <DialogTitle>Targets &amp; Keychain Credentials</DialogTitle>
          <DialogDescription>
            API keys stay in the OS keychain and sync live into the active environment without restarting the VM.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertTitle>Could not save</AlertTitle>
            <AlertDescription className="break-words">{error}</AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="keys" className="min-w-0">
          <TabsList className={cn("grid w-full", emulators.length > 0 ? "grid-cols-3" : "grid-cols-2")}>
            <TabsTrigger value="keys">Model API Keys</TabsTrigger>
            <TabsTrigger value="cloud">Add Cloud Box</TabsTrigger>
            {emulators.length > 0 && <TabsTrigger value="emulator">Add Emulator</TabsTrigger>}
          </TabsList>

          <TabsContent value="keys" className="grid grid-cols-1 gap-4 pt-2">
            {apiKeys.map((key) => (
              <form
                key={key.name}
                className="grid grid-cols-1 gap-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  void saveKey(key.name);
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor={`connection-key-${key.name}`}>{key.label}</Label>
                  <Badge variant={key.configured ? "success" : "outline"}>
                    {key.configured ? "Configured" : "Not set"}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    id={`connection-key-${key.name}`}
                    type="password"
                    autoComplete="off"
                    className="min-w-0 flex-1"
                    value={drafts[key.name] ?? ""}
                    placeholder={key.configured ? "••••••••••••••••" : key.name}
                    onChange={(e) => {
                      const { value } = e.target;
                      setDrafts((prev) => ({ ...prev, [key.name]: value }));
                    }}
                  />
                  <Button type="submit" variant="secondary" aria-label={`Save ${key.label}`}>
                    Save
                  </Button>
                </div>
              </form>
            ))}
          </TabsContent>

          <TabsContent value="cloud" className="pt-2">
            <form
              className="grid grid-cols-1 gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                onSaveCloudTarget?.(target);
              }}
            >
              <div className="grid grid-cols-1 gap-1.5">
                <Label htmlFor="connection-target-name">Profile Name</Label>
                <Input id="connection-target-name" value={target.name} onChange={setField("name")} />
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                <Label htmlFor="connection-target-url">Cloud AgentGateway URL</Label>
                <Input
                  id="connection-target-url"
                  required
                  placeholder="https://waypoint.example.com"
                  value={target.cloudUrl}
                  onChange={setField("cloudUrl")}
                />
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                <Label htmlFor="connection-target-issuer">OIDC Issuer URL</Label>
                <Input
                  id="connection-target-issuer"
                  placeholder="https://idp.example.com"
                  value={target.oidcIssuer}
                  onChange={setField("oidcIssuer")}
                />
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                <Label htmlFor="connection-target-client">OIDC Client ID</Label>
                <Input
                  id="connection-target-client"
                  placeholder="waypoint-desktop"
                  value={target.oidcClientId}
                  onChange={setField("oidcClientId")}
                />
              </div>
              <DialogFooter>
                <Button type="submit">Save &amp; Select Profile</Button>
              </DialogFooter>
            </form>
          </TabsContent>

          {emulators.length > 0 && (
            <TabsContent value="emulator" className="pt-2">
              <form
                className="grid grid-cols-1 gap-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  onSaveEmulatorTarget?.(emulator);
                }}
              >
                <div className="grid grid-cols-1 gap-1.5">
                  <Label htmlFor="connection-target-emulator">Local Emulator</Label>
                  <Select value={emulator} onValueChange={setEmulator}>
                    <SelectTrigger id="connection-target-emulator" className="w-full min-w-0">
                      <SelectValue placeholder="Select a running emulator" />
                    </SelectTrigger>
                    <SelectContent>
                      {emulators.map((name) => (
                        <SelectItem key={name} value={name}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={!emulator}>
                    Save &amp; Select Profile
                  </Button>
                </DialogFooter>
              </form>
            </TabsContent>
          )}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
