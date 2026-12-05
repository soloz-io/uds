import type { Meta, StoryObj } from "@storybook/react";
import { GitRepositoryCard } from "./GitRepositoryCard";

const meta: Meta<typeof GitRepositoryCard> = {
  title: "Composites/GitRepositoryCard",
  component: GitRepositoryCard,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof GitRepositoryCard>;

const mockOrgs = [
  { installationId: "inst_1", login: "acme-corp" },
  { installationId: "inst_2", login: "personal-user" },
];

export const ReadyToCreate: Story = {
  args: {
    state: "ready",
    organizations: mockOrgs,
    selectedOrgId: "inst_1",
    suggestedRepoName: "acme-business",
    defaultBranch: "main",
    onSelectOrg: (id) => console.log("selectOrg", id),
    onCreateRepository: (id) => console.log("createRepo", id),
  },
};

export const Provisioned: Story = {
  args: {
    state: "provisioned",
    organizations: mockOrgs,
    selectedOrgId: "inst_1",
    suggestedRepoName: "acme-business",
    defaultBranch: "main",
    repository: {
      fullName: "acme-corp/acme-business",
      url: "https://github.com/acme-corp/acme-business",
    },
    activeRelease: {
      version: "0.1.0",
      digest: "sha256:1234567890abcdef1234567890abcdef",
      activated_at: "2026-12-04T10:00:00Z",
    },
    onOpenRepository: () => console.log("openRepo"),
  },
};
