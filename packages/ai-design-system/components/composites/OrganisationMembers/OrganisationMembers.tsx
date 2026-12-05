"use client";

import * as React from "react";
import { Button } from "@/components/primitives/Button";
import { Input } from "@/components/primitives/Input";
import { Badge } from "@/components/primitives/Badge";
import { Icon } from "@/components/primitives/Icon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/primitives/Select";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/primitives/Table";
import { ConfirmDialog } from "@/components/composites/ConfirmDialog";
import { cn } from "@/lib/utils";

export type OrganisationRole = "owner" | "admin" | "spender" | "viewer";

export interface MemberRoleOption<TRole extends string = string> {
  value: TRole;
  label: string;
  description?: string;
}

export interface MemberGrantOption {
  key: string;
  label: string;
  description?: string;
}

export interface OrganisationMember<TRole extends string = OrganisationRole> {
  userId: string;
  email: string;
  role: TRole;
  isCurrentUser?: boolean;
  principalType?: "user" | "agent";
  /** People-only permission grants (e.g. "publisher", "releaser"). Never shown for agents. */
  grants?: string[];
}

export interface OrganisationMembersProps<TRole extends string = OrganisationRole> {
  members: OrganisationMember<TRole>[];
  currentUserId?: string;
  canManage?: boolean;
  onAdd?: (email: string, role: TRole) => void | Promise<void>;
  onChangeRole?: (userId: string, role: TRole) => void | Promise<void>;
  onRemove?: (userId: string) => void | Promise<void>;
  title?: string;
  description?: string;
  addLabel?: string;
  emptyMessage?: string;
  roleOptions?: MemberRoleOption<TRole>[];
  immutableRoles?: TRole[];
  grantOptions?: MemberGrantOption[];
  onToggleGrant?: (userId: string, grantKey: string, nextGranted: boolean) => void | Promise<void>;
  className?: string;
}

const DEFAULT_ROLES: MemberRoleOption<OrganisationRole>[] = [
  { value: "owner", label: "Owner", description: "Full access to billing, members, and resources" },
  { value: "admin", label: "Admin", description: "Can manage members and spend credits" },
  { value: "spender", label: "Spender", description: "Can run computers and consume credits" },
  { value: "viewer", label: "Viewer", description: "Read-only access, cannot consume credits" },
];

export function OrganisationMembers<TRole extends string = OrganisationRole>({
  members,
  currentUserId,
  canManage = true,
  onAdd,
  onChangeRole,
  onRemove,
  title = "Invite team member",
  description = "Add a member to this organization to share workspace compute and credits.",
  addLabel = "Add member",
  emptyMessage = "No members found in this organisation.",
  roleOptions,
  immutableRoles,
  grantOptions,
  onToggleGrant,
  className,
}: OrganisationMembersProps<TRole>) {
  const roles = (roleOptions ?? DEFAULT_ROLES) as MemberRoleOption<TRole>[];
  const defaultRole = (roles.find((r) => String(r.value) === "spender")?.value ?? roles[0]?.value ?? "spender") as TRole;
  const lockedRoles = new Set<string>((immutableRoles as string[] | undefined) ?? ["owner"]);
  const hasGrants = Boolean(grantOptions && grantOptions.length > 0);

  const [newEmail, setNewEmail] = React.useState("");
  const [newRole, setNewRole] = React.useState<TRole>(defaultRole);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [memberToRemove, setMemberToRemove] = React.useState<OrganisationMember<TRole> | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newEmail.trim().toLowerCase();
    if (!trimmed || !onAdd) return;

    try {
      setIsSubmitting(true);
      await onAdd(trimmed, newRole);
      setNewEmail("");
      setNewRole(defaultRole);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={cn("w-full space-y-6", className)}>
      {/* Add Member Bar */}
      {canManage && onAdd && (
        <form
          onSubmit={handleAdd}
          className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm space-y-3"
        >
          <div>
            <h4 className="text-sm font-semibold text-foreground">{title}</h4>
            <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <div className="flex-1">
              <Input
                type="email"
                placeholder="colleague@example.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
                className="w-full text-xs sm:text-sm"
              />
            </div>

            <div className="w-full sm:w-36">
              <Select
                value={String(newRole)}
                onValueChange={(val) => setNewRole(val as TRole)}
              >
                <SelectTrigger className="w-full text-xs">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((r) => (
                    <SelectItem key={String(r.value)} value={String(r.value)} className="text-xs">
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting || !newEmail.trim()}
              className="shrink-0 cursor-pointer text-xs font-medium"
            >
              <Icon name="plus" className="w-3.5 h-3.5 mr-1" />
              {addLabel}
            </Button>
          </div>
        </form>
      )}

      {/* Members Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={hasGrants ? "w-[36%]" : "w-[50%]"}>Member</TableHead>
              <TableHead className={hasGrants ? "w-[22%]" : "w-[30%]"}>Role</TableHead>
              {hasGrants && <TableHead className="w-[26%]">Release permissions</TableHead>}
              <TableHead className="w-[16%] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={hasGrants ? 4 : 3}
                  className="h-24 text-center text-sm text-muted-foreground"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              members.map((member) => {
                const isAgent = member.principalType === "agent";
                const isCurrent =
                  member.isCurrentUser ||
                  (Boolean(currentUserId) && member.userId === currentUserId);
                const isLocked = lockedRoles.has(String(member.role));
                const canEditRole = canManage && !isLocked && !isAgent && onChangeRole;
                const canDelete = canManage && !isLocked && !isCurrent && onRemove;

                return (
                  <TableRow key={member.userId}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0 select-none">
                          {isAgent ? <Icon name="bot" className="w-4 h-4" /> : member.email[0]?.toUpperCase() || "U"}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-foreground truncate flex items-center gap-1.5">
                            <span>{member.email}</span>
                            {isCurrent && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                You
                              </Badge>
                            )}
                            {isAgent && (
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                Agent
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      {canEditRole ? (
                        <div className="w-36">
                          <Select
                            value={String(member.role)}
                            onValueChange={(val) =>
                              onChangeRole(member.userId, val as TRole)
                            }
                          >
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {roles.map((r) => (
                                <SelectItem key={String(r.value)} value={String(r.value)} className="text-xs">
                                  {r.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      ) : (
                        <Badge
                          variant={isLocked ? "default" : "outline"}
                          className="text-xs capitalize font-medium"
                        >
                          {String(member.role)}
                        </Badge>
                      )}
                    </TableCell>

                    {hasGrants && (
                      <TableCell>
                        {isAgent ? (
                          <span className="text-xs text-muted-foreground">People only</span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {grantOptions!.map((grant) => {
                              const active = Boolean(member.grants?.includes(grant.key));
                              return canManage && onToggleGrant ? (
                                <Button
                                  key={grant.key}
                                  type="button"
                                  size="sm"
                                  variant={active ? "default" : "outline"}
                                  aria-pressed={active}
                                  onClick={() => onToggleGrant(member.userId, grant.key, !active)}
                                  className="h-7 px-2 text-xs"
                                  title={grant.description ?? grant.label}
                                >
                                  {grant.label}
                                </Button>
                              ) : (
                                <Badge
                                  key={grant.key}
                                  variant={active ? "default" : "outline"}
                                  className={cn("text-[11px]", !active && "opacity-50")}
                                >
                                  {grant.label}
                                </Badge>
                              );
                            })}
                          </div>
                        )}
                      </TableCell>
                    )}

                    <TableCell className="text-right">
                      {canDelete ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setMemberToRemove(member)}
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive cursor-pointer"
                          aria-label={`Remove ${member.email}`}
                        >
                          <Icon name="trash-2" className="w-4 h-4" />
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Remove Member Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(memberToRemove)}
        onOpenChange={(open) => !open && setMemberToRemove(null)}
        title="Remove member"
        description={
          memberToRemove
            ? `Are you sure you want to remove ${memberToRemove.email} from this organisation? They will lose access immediately.`
            : ""
        }
        confirmLabel="Remove"
        destructive
        onConfirm={() => {
          if (memberToRemove && onRemove) {
            onRemove(memberToRemove.userId);
          }
          setMemberToRemove(null);
        }}
      />
    </div>
  );
}

OrganisationMembers.displayName = "OrganisationMembers";
