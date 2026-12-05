import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { OrganisationMembers, type OrganisationMember } from "./OrganisationMembers";

const sampleMembers: OrganisationMember[] = [
  {
    userId: "usr-1",
    email: "arun@example.com",
    role: "owner",
    isCurrentUser: true,
  },
  {
    userId: "usr-2",
    email: "sarah.lead@company.com",
    role: "admin",
  },
  {
    userId: "usr-3",
    email: "david.editor@company.com",
    role: "spender",
  },
  {
    userId: "usr-4",
    email: "intern@company.com",
    role: "viewer",
  },
];

/**
 * OrganisationMembers Composite Stories
 *
 * Membership roster management table for organisation accounts.
 *
 * ## Features
 * - Member list with email, role badge, and removal actions
 * - Add-member-by-email form with role selection (owner, admin, spender, viewer)
 * - Role modification dropdown
 * - Confirmation dialog before removing a member
 * - Role-based permissions (read-only mode when canManage is false)
 */
const meta = {
  title: "Composites/OrganisationMembers",
  component: OrganisationMembers,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
  args: {
    members: sampleMembers,
    currentUserId: "usr-1",
    canManage: true,
    onAdd: fn(),
    onChangeRole: fn(),
    onRemove: fn(),
  },
} satisfies Meta<typeof OrganisationMembers>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default view with owner management permissions enabled.
 */
export const Default: Story = {
  args: {
    members: sampleMembers,
    currentUserId: "usr-1",
    canManage: true,
  },
};

/**
 * Read-only view for members without management privileges (e.g. viewers or spenders).
 */
export const ReadOnly: Story = {
  args: {
    members: sampleMembers,
    currentUserId: "usr-4",
    canManage: false,
  },
};

/**
 * Single-owner organization state where the sole owner cannot be removed.
 */
export const SingleOwner: Story = {
  args: {
    members: [sampleMembers[0]],
    currentUserId: "usr-1",
    canManage: true,
  },
};

/**
 * Empty roster state.
 */
export const Empty: Story = {
  args: {
    members: [],
    canManage: true,
  },
};

/**
 * Project access roster with `administrator` / `member` roles and people-only `publisher` & `releaser` grants.
 */
export const ProjectReleaseRoles: Story = {
  render: () => (
    <OrganisationMembers<"administrator" | "member">
      title="Project members"
      description="Manage project access and release permissions. Only people may hold Publisher or Releaser."
      addLabel="Add person"
      emptyMessage="No project members yet."
      currentUserId="emu-user-1"
      roleOptions={[
        { value: "administrator", label: "Administrator" },
        { value: "member", label: "Member" },
      ]}
      immutableRoles={[]}
      grantOptions={[
        { key: "publisher", label: "Publisher", description: "Can approve Publish" },
        { key: "releaser", label: "Releaser", description: "Can confirm impact and approve Deploy" },
      ]}
      members={[
        {
          userId: "emu-user-1",
          email: "emu@local.dev",
          role: "administrator",
          isCurrentUser: true,
          principalType: "user",
          grants: ["publisher", "releaser"],
        },
        {
          userId: "emu-user-2",
          email: "emu-user-2@local.dev",
          role: "member",
          principalType: "user",
          grants: ["releaser"],
        },
        {
          userId: "agent:business-builders",
          email: "business-builders",
          role: "member",
          principalType: "agent",
          grants: [],
        },
      ]}
      onChangeRole={fn()}
      onToggleGrant={fn()}
      onRemove={fn()}
    />
  ),
};
