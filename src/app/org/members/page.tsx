"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { DataTable } from "@/components/ui/data-table";
import { Field, Select, TextInput } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/status-badge";
import { ErrorPanel, TableSkeleton } from "@/components/ui/state-panel";
import {
  addOrgMember,
  getMyOrganization,
  listOrgMembers,
  removeOrgMember,
  updateOrgMember,
  type OrgMemberDto,
} from "@/lib/api/organizations";
import { ApiError } from "@/lib/api/client";

export default function OrgMembersPage() {
  const queryClient = useQueryClient();
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"ADMIN" | "RECRUITER">("RECRUITER");
  const [removeTarget, setRemoveTarget] = useState<OrgMemberDto | null>(null);

  const orgQuery = useQuery({
    queryKey: ["org", "me"],
    queryFn: ({ signal }) => getMyOrganization(signal),
  });
  const membersQuery = useQuery({
    queryKey: ["org", "members"],
    queryFn: ({ signal }) => listOrgMembers(signal),
  });

  const addMutation = useMutation({
    mutationFn: () =>
      addOrgMember({ email: inviteEmail.trim(), role: inviteRole }),
    onSuccess: () => {
      setInviteEmail("");
      queryClient.invalidateQueries({ queryKey: ["org", "members"] });
      toast.success("Team member added / invited.");
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Could not add member.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: { role?: "ADMIN" | "RECRUITER"; status?: "ACTIVE" | "DISABLED" };
    }) => updateOrgMember(id, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["org", "members"] });
      toast.success("Member updated.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Could not update member.",
      );
    },
  });

  const removeMutation = useMutation({
    mutationFn: removeOrgMember,
    onSuccess: () => {
      setRemoveTarget(null);
      queryClient.invalidateQueries({ queryKey: ["org", "members"] });
      toast.success("Member removed.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Could not remove member.",
      );
    },
  });

  const myRole = orgQuery.data?.membership.role ?? "RECRUITER";
  const canManage = myRole === "OWNER" || myRole === "ADMIN";
  const members = membersQuery.data ?? [];

  function canMutateTarget(m: OrgMemberDto) {
    if (!canManage) return false;
    if (m.role === "OWNER") return false;
    if (myRole === "ADMIN" && m.role === "ADMIN") return false;
    return true;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-text">
          Team Members
        </h1>
        <p className="mt-1 text-sm text-muted-fg">
          Manage recruiters and admins who can author roles and review released candidates.
        </p>
      </div>

      {canManage ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!inviteEmail.trim()) return;
            addMutation.mutate();
          }}
          className="grid gap-3 rounded-xl border border-border bg-surface p-5 shadow-card sm:grid-cols-[1fr_180px_auto] sm:items-end"
        >
          <Field label="Colleague email" htmlFor="invite-email" required>
            <TextInput
              id="invite-email"
              type="email"
              required
              placeholder="hr.colleague@company.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
          </Field>
          <Field label="Workspace role" htmlFor="invite-role">
            <Select
              id="invite-role"
              value={inviteRole}
              onChange={(e) =>
                setInviteRole(e.target.value as "ADMIN" | "RECRUITER")
              }
            >
              <option value="RECRUITER">Recruiter</option>
              <option value="ADMIN">Admin</option>
            </Select>
          </Field>
          <Button type="submit" loading={addMutation.isPending} size="md">
            <Plus size={15} weight="bold" aria-hidden="true" />
            Invite member
          </Button>
        </form>
      ) : (
        <div className="rounded-xl border border-border bg-subtle/70 p-4 text-xs text-text-secondary">
          Only organization Owners and Admins can invite or modify team members.
        </div>
      )}

      {membersQuery.isLoading ? (
        <TableSkeleton rows={3} cols={4} />
      ) : membersQuery.isError ? (
        <ErrorPanel
          message="Could not load team members."
          onRetry={() => membersQuery.refetch()}
        />
      ) : (
        <DataTable
          caption="Organization team members"
          rows={members}
          rowKey={(m) => m.id}
          columns={[
            {
              key: "email",
              header: "Member",
              render: (m) => (
                <span className="font-medium text-text">{m.user.email}</span>
              ),
            },
            {
              key: "role",
              header: "Role",
              render: (m) => <StatusBadge status={m.role} />,
            },
            {
              key: "status",
              header: "Status",
              render: (m) => <StatusBadge status={m.status} />,
            },
            {
              key: "actions",
              header: "Manage",
              align: "right",
              render: (m) =>
                canMutateTarget(m) ? (
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={updateMutation.isPending}
                      onClick={() =>
                        updateMutation.mutate({
                          id: m.id,
                          body: {
                            status: m.status === "DISABLED" ? "ACTIVE" : "DISABLED",
                          },
                        })
                      }
                    >
                      {m.status === "DISABLED" ? "Enable" : "Disable"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      onClick={() => setRemoveTarget(m)}
                    >
                      <Trash size={14} aria-hidden="true" />
                      Remove
                    </Button>
                  </div>
                ) : (
                  <span className="text-xs text-muted-fg">—</span>
                ),
            },
          ]}
          mobileCard={(m) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <p className="truncate text-sm font-semibold text-text">
                  {m.user.email}
                </p>
                <StatusBadge status={m.status} />
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2.5">
                <StatusBadge status={m.role} />
                {canMutateTarget(m) && (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        updateMutation.mutate({
                          id: m.id,
                          body: {
                            status: m.status === "DISABLED" ? "ACTIVE" : "DISABLED",
                          },
                        })
                      }
                    >
                      {m.status === "DISABLED" ? "Enable" : "Disable"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      onClick={() => setRemoveTarget(m)}
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        />
      )}

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        title="Remove team member?"
        description={`Revoke ${removeTarget?.user.email ?? ""}’s access to this organization workspace?`}
        confirmLabel="Remove member"
        destructive
        loading={removeMutation.isPending}
        onConfirm={() => {
          if (removeTarget) removeMutation.mutate(removeTarget.id);
        }}
      />
    </div>
  );
}
