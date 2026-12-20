"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { DataTable } from "@/components/ui/data-table";
import { Field, Select, TextInput } from "@/components/ui/field";
import { Notice, PageHeader, Panel } from "@/components/ui/page";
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
import { errorText } from "@/lib/api/client";
import { formatShortDate } from "@/lib/jobs-format";
import { memberRoleLabel } from "@/lib/labels";

const ROLE_HELP = [
  ["Recruiter", "Posts jobs, opens candidates, plans interviews and records results."],
  ["Admin", "Does the same, and can change the profile, the team and verification."],
  ["Owner", "Does everything, and is the only one who can change admins."],
];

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
    mutationFn: () => addOrgMember({ email: inviteEmail.trim(), role: inviteRole }),
    onSuccess: () => {
      setInviteEmail("");
      queryClient.invalidateQueries({ queryKey: ["org", "members"] });
      toast.success("Added to your team.");
    },
    onError: (err) => {
      toast.error(errorText(err, "Could not add member."));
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
      toast.error(errorText(err, "Could not update member."));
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
      toast.error(errorText(err, "Could not remove member."));
    },
  });

  const me = orgQuery.data?.membership;
  const myRole = me?.role ?? "RECRUITER";
  const canManage = myRole === "OWNER" || myRole === "ADMIN";
  const members = membersQuery.data ?? [];

  /** The same rules as the API: nobody edits the owner, and only the owner edits admins. */
  function canEdit(m: OrgMemberDto) {
    if (!canManage || m.role === "OWNER" || m.id === me?.id) return false;
    return myRole === "OWNER" || m.role !== "ADMIN";
  }

  function roleCell(m: OrgMemberDto) {
    if (!canEdit(m)) return <>{memberRoleLabel(m.role)}</>;
    return (
      <Select
        aria-label={`Role of ${m.user.email}`}
        className="w-40"
        value={m.role}
        disabled={updateMutation.isPending}
        onChange={(e) =>
          updateMutation.mutate({
            id: m.id,
            body: { role: e.target.value as "ADMIN" | "RECRUITER" },
          })
        }
      >
        <option value="RECRUITER">Recruiter</option>
        <option value="ADMIN">Admin</option>
      </Select>
    );
  }

  function memberActions(m: OrgMemberDto) {
    if (!canEdit(m)) return null;
    return (
      <div className="flex gap-2 lg:justify-end">
        {m.status !== "INVITED" && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={updateMutation.isPending}
            onClick={() =>
              updateMutation.mutate({
                id: m.id,
                body: { status: m.status === "DISABLED" ? "ACTIVE" : "DISABLED" },
              })
            }
          >
            {m.status === "DISABLED" ? "Turn on" : "Turn off"}
            <span className="sr-only"> access for {m.user.email}</span>
          </Button>
        )}
        <Button type="button" size="sm" variant="ghost" onClick={() => setRemoveTarget(m)}>
          Remove<span className="sr-only"> {m.user.email}</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <PageHeader title="Your team" description="People who can use this hiring account." />

      {canManage ? (
        <Panel
          title="Add someone"
          description="We email them a link to set a password. It works for 7 days."
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (inviteEmail.trim()) addMutation.mutate();
            }}
            className="grid gap-4 md:grid-cols-[1fr_200px_auto] md:items-end"
          >
            <Field label="Colleague email" htmlFor="invite-email" required>
              <TextInput
                id="invite-email"
                type="email"
                required
                placeholder="name@company.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </Field>
            <Field label="Role" htmlFor="invite-role">
              <Select
                id="invite-role"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as "ADMIN" | "RECRUITER")}
              >
                <option value="RECRUITER">Recruiter</option>
                <option value="ADMIN">Admin</option>
              </Select>
            </Field>
            <Button type="submit" size="lg" loading={addMutation.isPending}>
              Invite member
            </Button>
          </form>
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
            {ROLE_HELP.map(([role, text]) => (
              <div key={role}>
                <dt className="font-bold">{role}</dt>
                <dd className="text-text-secondary">{text}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      ) : (
        <Notice>Only an owner or admin can add or change team members.</Notice>
      )}

      {membersQuery.isLoading ? (
        <TableSkeleton rows={3} cols={4} />
      ) : membersQuery.isError ? (
        <ErrorPanel
          title="Could not load your team"
          message="Check your connection and try again."
          onRetry={() => membersQuery.refetch()}
        />
      ) : (
        <DataTable
          caption="Team members"
          rows={members}
          rowKey={(m) => m.id}
          columns={[
            {
              key: "email",
              header: "Member",
              render: (m) => (
                <>
                  <span className="text-base font-bold break-all">{m.user.email}</span>
                  {m.id === me?.id && <span className="ml-2 text-muted-fg">(you)</span>}
                </>
              ),
            },
            { key: "role", header: "Role", render: roleCell },
            {
              key: "status",
              header: "Access",
              render: (m) => (
                <StatusBadge
                  status={m.status}
                  label={m.status === "DISABLED" ? "Off" : undefined}
                />
              ),
            },
            {
              key: "added",
              header: "Added",
              className: "whitespace-nowrap",
              render: (m) => <span data-visual-mask>{formatShortDate(m.createdAt)}</span>,
            },
            {
              key: "actions",
              header: "Actions",
              align: "right",
              render: memberActions,
            },
          ]}
          mobileCard={(m) => (
            <div className="space-y-3">
              <p className="font-bold break-all">
                {m.user.email}
                {m.id === me?.id && <span className="font-normal text-muted-fg"> (you)</span>}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {roleCell(m)}
                <StatusBadge
                  status={m.status}
                  label={m.status === "DISABLED" ? "Off" : undefined}
                />
              </div>
              {memberActions(m)}
            </div>
          )}
        />
      )}

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        title="Remove this person?"
        description={`${removeTarget?.user.email ?? ""} will no longer be able to open this account.`}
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
