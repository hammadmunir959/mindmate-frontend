import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminsApi } from "../../api/endpoints";
import type { AccountStatus, AdminRole } from "../../api/types";
import { AdminShell } from "../../components/layout/AppShells";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input, Select } from "../../components/ui/Field";
import { Modal } from "../../components/ui/Modal";
import { ErrorState, SkeletonList } from "../../components/ui/States";
import { ACCOUNT_STATUSES, ADMIN_ROLES, humanizeEnum } from "../../lib/enums";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function AdminManagementPage() {
  useSafeTitle("admins");
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminRole>("admin");
  const [error, setError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["admin", "list"],
    queryFn: () => adminsApi.list({ skip: 0, limit: 100 }),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      adminsApi.create({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        password,
        role,
      }),
    onSuccess: () => {
      setCreateOpen(false);
      setFirstName("");
      setLastName("");
      setEmail("");
      setPassword("");
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "list"] });
    },
    onError: (err) => setError(toSafeErrorMessage(err)),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AccountStatus }) =>
      adminsApi.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "list"] });
    },
    onError: (err) => setError(toSafeErrorMessage(err)),
  });

  return (
    <AdminShell title="Admin accounts">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-3xl font-semibold text-ink">Admin accounts</h1>
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            Create admin
          </Button>
        </div>

        {error ? (
          <p role="alert" className="rounded-[10px] border border-crisis-line bg-crisis-soft px-3.5 py-2.5 text-sm text-crisis">
            {error}
          </p>
        ) : null}

        {query.isLoading ? (
          <SkeletonList rows={2} />
        ) : query.isError ? (
          <ErrorState message={toSafeErrorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : (
          <div className="overflow-x-auto rounded-[14px] border border-line bg-surface">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-surface-sunk text-ink-2 border-b border-line">
                  <th className="px-4 py-3 text-start font-medium">Name</th>
                  <th className="px-4 py-3 text-start font-medium">Email</th>
                  <th className="px-4 py-3 text-start font-medium">Role</th>
                  <th className="px-4 py-3 text-start font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {(query.data ?? []).map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3 font-medium text-ink">
                      {a.first_name} {a.last_name}
                    </td>
                    <td className="px-4 py-3 text-ink-2">{a.email}</td>
                    <td className="px-4 py-3">
                      <Badge tone={a.role === "super_admin" ? "sage" : "neutral"}>{a.role}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Status for ${a.email}`}
                        value={a.status}
                        onChange={(e) =>
                          updateStatusMutation.mutate({
                            id: a.id,
                            status: e.target.value as AccountStatus,
                          })
                        }
                        className="min-h-9 rounded-[8px] border border-line-strong bg-surface px-2.5 text-xs text-ink"
                      >
                        {ACCOUNT_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {humanizeEnum(st)}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create admin account">
        <form
          className="flex flex-col gap-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="First name" required value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            <Input label="Last name" required value={lastName} onChange={(e) => setLastName(e.target.value)} />
          </div>
          <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input label="Password" type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
          <Select label="Role" value={role} onChange={(e) => setRole(e.target.value as AdminRole)}>
            {ADMIN_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
          <Card tone="sunk" padding="sm">
            <p className="text-xs text-ink-2">
              Only grant <span className="font-mono">super_admin</span> when required for audit log
              and admin-account management.
            </p>
          </Card>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={createMutation.isPending}>
              Create admin
            </Button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}

