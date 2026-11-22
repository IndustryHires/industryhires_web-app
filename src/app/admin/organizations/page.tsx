"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { ErrorPanel, ListSkeleton } from "@/components/ui/state-panel";
import { StatusBadge, verificationTone } from "@/components/ui/status-badge";
import {
  listAdminOrganizations,
  setOrgVerification,
  type AdminOrganization,
} from "@/lib/api/admin";
import { ApiError } from "@/lib/api/client";

export default function AdminOrganizationsPage() {
  const [items, setItems] = useState<AdminOrganization[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    listAdminOrganizations(controller.signal)
      .then((res) => {
        setItems(res.data);
        setStatus("ok");
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatus("error");
        setError(err instanceof ApiError ? err.message : "Could not load organisations.");
      });
    return () => controller.abort();
  }, [reload]);

  async function verify(id: string, next: "VERIFIED" | "REJECTED") {
    setBusyId(id);
    setFlash(null);
    try {
      const updated = await setOrgVerification(
        id,
        next,
        next === "VERIFIED" ? "Documents verified" : "Verification rejected",
      );
      setItems((prev) => prev.map((o) => (o.id === id ? { ...o, ...updated } : o)));
      setFlash(
        next === "VERIFIED" ? "Organisation verified." : "Organisation verification rejected.",
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Update failed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Organisations"
        title="Verification queue"
        description="Companies and agencies must clear verification before trusted hiring."
      />
      {flash ? (
        <p className="mb-4 text-sm font-medium text-trust" role="status">
          {flash}
        </p>
      ) : null}
      {status === "loading" ? <ListSkeleton /> : null}
      {status === "error" ? (
        <ErrorPanel body={error ?? "Error"} onRetry={() => setReload((n) => n + 1)} />
      ) : null}
      {status === "ok" ? (
        <ul className="grid gap-3">
          {items.length === 0 ? (
            <li className="rounded-[4px] border-2 border-ink bg-paper-elevated p-6 text-mute">
              No organisations registered yet.
            </li>
          ) : (
            items.map((org) => (
              <li
                key={org.id}
                className="flex flex-col gap-4 rounded-[4px] border-2 border-ink bg-paper-elevated p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl font-bold">{org.name}</h2>
                    <StatusBadge tone={verificationTone(org.verificationStatus)}>
                      {org.verificationStatus}
                    </StatusBadge>
                  </div>
                  <p className="mt-1 text-sm text-mute">
                    {org.type}
                    {org.location?.name ? ` · ${org.location.name}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {org.verificationStatus !== "VERIFIED" ? (
                    <Button
                      disabled={busyId === org.id}
                      onClick={() => verify(org.id, "VERIFIED")}
                    >
                      Verify
                    </Button>
                  ) : null}
                  {org.verificationStatus !== "REJECTED" ? (
                    <Button
                      variant="secondary"
                      disabled={busyId === org.id}
                      onClick={() => verify(org.id, "REJECTED")}
                    >
                      Reject
                    </Button>
                  ) : null}
                </div>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </>
  );
}
