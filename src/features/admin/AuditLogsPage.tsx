import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminsApi } from "../../api/endpoints";
import type { UserType } from "../../api/types";
import { AdminShell } from "../../components/layout/AppShells";
import { Badge } from "../../components/ui/Badge";
import { Card } from "../../components/ui/Card";
import { Input, Select } from "../../components/ui/Field";
import { Pagination } from "../../components/ui/Pagination";
import { EmptyState, ErrorState, SkeletonList } from "../../components/ui/States";
import { formatPkt } from "../../lib/pkt";
import { useSafeTitle } from "../../lib/privacy";
import { toSafeErrorMessage } from "../../lib/sanitize";

export function AuditLogsPage() {
  useSafeTitle("auditLogs");
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState<"" | UserType>("");
  const [actionQuery, setActionQuery] = useState("");
  const [resourceFilter, setResourceFilter] = useState("");
  const pageSize = 20;

  const query = useQuery({
    queryKey: ["admin", "audit-logs", page, roleFilter, actionQuery, resourceFilter],
    queryFn: () =>
      adminsApi.listAuditLogs({
        page,
        page_size: pageSize,
        actor_role: roleFilter || undefined,
        action: actionQuery.trim() || undefined,
        resource_type: resourceFilter.trim() || undefined,
      }),
  });

  const rows = query.data?.logs ?? [];

  return (
    <AdminShell title="PHI audit logs">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-3xl font-semibold text-ink">PHI access audit logs</h1>
          <p className="text-sm text-ink-2">
            Audit logs never store clinical message text, symptoms, diagnoses, or contact info.
          </p>
        </div>

        <Card tone="sunk" className="grid gap-3 sm:grid-cols-3">
          <Select
            label="Actor role"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as "" | UserType);
              setPage(1);
            }}
          >
            <option value="">All roles</option>
            <option value="patient">patient</option>
            <option value="specialist">specialist</option>
            <option value="admin">admin</option>
          </Select>
          <Input
            label="Action contains"
            placeholder="e.g. crisis_escalation"
            value={actionQuery}
            onChange={(e) => {
              setActionQuery(e.target.value);
              setPage(1);
            }}
          />
          <Input
            label="Resource type"
            placeholder="e.g. assessment_session"
            value={resourceFilter}
            onChange={(e) => {
              setResourceFilter(e.target.value);
              setPage(1);
            }}
          />
        </Card>

        {query.isLoading ? (
          <SkeletonList rows={4} />
        ) : query.isError ? (
          <ErrorState message={toSafeErrorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="No audit rows match" description="Try clearing your filters or switching pages." />
        ) : (
          <div className="flex flex-col gap-3">
            <div className="overflow-x-auto rounded-[14px] border border-line bg-surface">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-surface-sunk text-ink-2 border-b border-line">
                    <th className="px-4 py-3 text-start font-medium">Time (PKT)</th>
                    <th className="px-4 py-3 text-start font-medium">Role</th>
                    <th className="px-4 py-3 text-start font-medium">Action</th>
                    <th className="px-4 py-3 text-start font-medium">Resource</th>
                    <th className="px-4 py-3 text-start font-medium">Actor ref</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-3 text-xs text-ink-2 tabular-nums whitespace-nowrap">
                        {formatPkt(row.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone="neutral">{row.actor_role}</Badge>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-ink">{row.action}</td>
                      <td className="px-4 py-3 text-xs text-ink-2">{row.resource_type}</td>
                      <td className="px-4 py-3 font-mono text-xs text-ink-3">
                        {row.actor_id.slice(0, 8)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={page}
              pageSize={pageSize}
              total={query.data?.total}
              itemCount={rows.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </AdminShell>
  );
}
