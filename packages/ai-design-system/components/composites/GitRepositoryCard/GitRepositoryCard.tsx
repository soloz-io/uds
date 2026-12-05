import * as React from "react";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/primitives/Card";
import { Badge } from "@/components/primitives/Badge";
import { Button } from "@/components/primitives/Button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/primitives/Select";
import { Label } from "@/components/primitives/Label";
import { Icon } from "@/components/primitives/Icon";
import { cn } from "@/lib/utils";

export interface GitOrganizationOption {
  installationId: string;
  login: string;
}

export interface GitRepositoryInfo {
  fullName: string;
  url: string;
}

export interface GitReleasePlan {
  roles?: { create?: string[]; delete?: string[] };
  agents?: { create?: string[]; delete?: string[] };
  actions?: { add?: string[]; change?: string[]; remove?: string[] };
  windows?: { open?: string[]; close?: string[] };
}

export interface GitReleaseItem {
  version: string;
  commit_sha: string;
  digest: string;
  image: string;
  created_at?: string;
  release_url?: string | null;
  activation?: "pending" | "activated" | "failed";
  activation_error?: string | null;
  plan?: GitReleasePlan | null;
}

export interface GitActiveRelease {
  version: string;
  digest: string;
  activated_at: string;
}

export interface GitReconcilerItem {
  reconciler: string;
  status: string;
  condition: string | null;
  drift: string[] | null;
  attempts?: number;
  updated_at?: string;
}

export interface GitRepositoryCardProps {
  state: string;
  organizations: GitOrganizationOption[];
  selectedOrgId?: string;
  suggestedRepoName: string;
  defaultBranch?: string;
  repository?: GitRepositoryInfo | null;
  activeRelease?: GitActiveRelease | null;
  releases?: GitReleaseItem[];
  reconcilers?: GitReconcilerItem[];
  busy?: string | null;
  onSelectOrg?: (installationId: string) => void;
  onCreateRepository?: (installationId?: string) => void;
  onOpenRepository?: () => void;
  onSelectBranch?: (branch: string) => void;
  onCancel?: () => void;
  className?: string;
}

function formatTimestamp(iso?: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
}

/**
 * GitRepositoryCard Composite
 *
 * Configures the business repository, organization selection, and displays release status.
 */
export function GitRepositoryCard({
  state,
  organizations,
  selectedOrgId,
  suggestedRepoName,
  defaultBranch = "main",
  repository,
  activeRelease,
  reconcilers = [],
  busy,
  onSelectOrg,
  onCreateRepository,
  onOpenRepository,
  onSelectBranch,
  onCancel,
  className,
}: GitRepositoryCardProps) {
  const currentOrgId =
    selectedOrgId ?? (organizations.length > 0 ? organizations[0].installationId : undefined);
  const currentOrg = organizations.find((o) => o.installationId === currentOrgId);
  const isProvisioned = state === "provisioned" && !!repository;

  return (
    <section className={cn("flex flex-col gap-3", className)}>
      <div>
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Repository
        </h2>
        <p className="text-sm text-muted-foreground">
          Your business definition, as code, in your organization.
        </p>
      </div>

      <Card className="border-border">
        <CardContent className="flex flex-col divide-y divide-border p-0">
          {/* Row 1: Organization */}
          <div className="flex flex-col justify-between gap-2 p-5 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <Label className="text-sm font-medium text-foreground">
                Organization
              </Label>
              <p className="text-xs text-muted-foreground">
                GitHub account or organization with the Waypoint app installed.
              </p>
            </div>
            <div className="shrink-0">
              {organizations.length > 0 ? (
                <Select
                  value={currentOrgId}
                  onValueChange={onSelectOrg}
                  disabled={isProvisioned}
                >
                  <SelectTrigger className="w-full min-w-[200px] sm:w-[240px]">
                    <SelectValue placeholder="Select organization" />
                  </SelectTrigger>
                  <SelectContent>
                    {organizations.map((org) => (
                      <SelectItem key={org.installationId} value={org.installationId}>
                        {org.login}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Select disabled>
                  <SelectTrigger className="w-full min-w-[200px] sm:w-[240px]">
                    <SelectValue placeholder="Connect GitHub app first" />
                  </SelectTrigger>
                </Select>
              )}
            </div>
          </div>

          {/* Row 2: Repository */}
          <div className="flex flex-col justify-between gap-2 p-5 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <Label className="text-sm font-medium text-foreground">
                Repository
              </Label>
              <p className="text-xs text-muted-foreground">
                {isProvisioned
                  ? "Private repository containing your business workflows and models."
                  : "Repository will be created as private with README.md and business-release.yml."}
              </p>
            </div>
            <div className="shrink-0">
              {isProvisioned && repository ? (
                <a
                  href={repository.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-sm font-medium text-primary hover:underline"
                >
                  <span>{repository.fullName}</span>
                  <Icon name="external-link" size="xs" />
                </a>
              ) : (
                <div className="flex items-center gap-2">
                  <Select
                    value={suggestedRepoName || undefined}
                    disabled={isProvisioned}
                  >
                    <SelectTrigger className="w-full min-w-[200px] sm:w-[240px]">
                      <SelectValue placeholder="Select repository" />
                    </SelectTrigger>
                    {suggestedRepoName ? (
                      <SelectContent>
                        <SelectItem value={suggestedRepoName}>
                          {suggestedRepoName}
                        </SelectItem>
                      </SelectContent>
                    ) : null}
                  </Select>
                  <Badge variant="outline" className="text-xs">
                    Private
                  </Badge>
                </div>
              )}
            </div>
          </div>

          {/* Row 3: Branch */}
          <div className="flex flex-col justify-between gap-2 p-5 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <Label className="text-sm font-medium text-foreground">
                Branch
              </Label>
              <p className="text-xs text-muted-foreground">
                Commits pushed to this branch trigger a deployment.
              </p>
            </div>
            <div className="shrink-0">
              <Select
                value={defaultBranch}
                onValueChange={onSelectBranch}
                disabled={isProvisioned}
              >
                <SelectTrigger className="w-full min-w-[200px] sm:w-[240px]">
                  <SelectValue placeholder="Select branch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="main">main</SelectItem>
                  <SelectItem value="master">master</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 4: Active Release (When provisioned) */}
          {isProvisioned && (
            <div className="flex flex-col justify-between gap-2 p-5 sm:flex-row sm:items-center">
              <div className="flex flex-col gap-1">
                <Label className="text-sm font-medium text-foreground">
                  Active release
                </Label>
                <p className="text-xs text-muted-foreground">
                  Immutable Business Release currently serving this project.
                </p>
              </div>
              <div className="shrink-0">
                {activeRelease ? (
                  <div className="flex flex-col items-start gap-1 sm:items-end">
                    <div className="flex items-center gap-2">
                      <Badge variant="success" className="font-mono text-xs">
                        v{activeRelease.version}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Activated {formatTimestamp(activeRelease.activated_at)}
                      </span>
                    </div>
                    <span className="max-w-[340px] truncate font-mono text-[11px] text-muted-foreground">
                      {activeRelease.digest}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    No active release yet: the first merge to main activates one.
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Row 5: Reconcilers */}
          {isProvisioned && reconcilers.length > 0 && (
            <div className="flex flex-col gap-3 p-5">
              <div className="flex flex-col gap-1">
                <Label className="text-sm font-medium text-foreground">
                  Reconcilers
                </Label>
                <p className="text-xs text-muted-foreground">
                  Live convergence conditions and detected drift for the active release.
                </p>
              </div>
              <div className="flex flex-col divide-y divide-border rounded-md border border-border">
                {reconcilers.map((rec) => {
                  const isConverged = rec.status === "converged";
                  return (
                    <div key={rec.reconciler} className="flex flex-col gap-1 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-medium text-foreground">
                          {rec.reconciler}
                        </span>
                        <div className="flex items-center gap-2">
                          <Badge variant={isConverged ? "success" : "destructive"} className="text-[11px]">
                            {rec.status}
                          </Badge>
                          {rec.updated_at && (
                            <span className="text-[11px] text-muted-foreground">
                              {formatTimestamp(rec.updated_at)}
                            </span>
                          )}
                        </div>
                      </div>
                      {rec.condition && (
                        <p className="text-xs text-destructive break-all">{rec.condition}</p>
                      )}
                      {rec.drift && rec.drift.length > 0 ? (
                        <ul className="list-disc pl-4 text-xs text-muted-foreground">
                          {rec.drift.map((d) => (
                            <li key={d}>{d}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-xs text-muted-foreground">No drift</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>

        {/* Action Footer */}
        <CardFooter className="flex items-center justify-end gap-3 border-t border-border bg-muted/20 px-5 py-3">
          {isProvisioned ? (
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenRepository}
              className="gap-1.5"
            >
              <span>Open repository</span>
              <Icon name="external-link" size="xs" />
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onCancel}
                disabled={busy === "business-repo"}
              >
                Cancel
              </Button>
              <Button
                onClick={() => onCreateRepository?.(currentOrgId)}
                disabled={
                  state !== "ready" ||
                  organizations.length === 0 ||
                  busy === "business-repo"
                }
                className="min-w-[130px]"
              >
                {busy === "business-repo" ? (
                  "Creating…"
                ) : currentOrg ? (
                  `Create in ${currentOrg.login}`
                ) : (
                  "Save"
                )}
              </Button>
            </div>
          )}
        </CardFooter>
      </Card>
    </section>
  );
}
