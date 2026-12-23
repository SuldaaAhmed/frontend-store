"use client";

import { StockEdit } from "@/components/shared/stock-edit";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { PERMISSIONS as editPermissions } from "@/lib/permissions";
import { PermissionGuard as EditGuard } from "@/components/shared/permission-guard";
import { useRouter } from "next/navigation";
import { CalendarClock, ClipboardCheck, Package, User } from "lucide-react";

import { formatDateTime } from "@/lib/date-utils";
import { formatNumber } from "@/lib/formatters";
import { VERIFICATION_STATUS_LABELS, type VerificationStatus } from "@/lib/constants";
import { useVerification } from "@/features/verification/hooks/use-verification";
import { VerificationTypeBadge } from "@/features/verification/components/verification-table";
import { VerificationActions } from "@/features/verification/components/verification-actions";
import { PageHeader } from "@/components/layout/page-header";
import { PageLoader } from "@/components/shared/page-loader";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { DetailList, DetailSection } from "@/components/shared/detail-list";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface VerificationDetailsViewProps {
  verificationId: string;
}

/** `/verification/[id]` page body. */
export function VerificationDetailsView({ verificationId }: VerificationDetailsViewProps) {
  const router = useRouter();
  const { data: record, isLoading, error, refetch } = useVerification(verificationId);

  if (isLoading) return <PageLoader label="Loading verification…" />;
  if (error || !record) {
    return <ErrorState error={error} title="Verification not found" onRetry={() => void refetch()} />;
  }

  const mismatch = record.items.some(i => i.receivedQuantity !== i.expectedQuantity);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <PageHeader
        title={record.reference}
        description={`Physical count · requested ${formatDateTime(record.createdAt)}`}
        backHref="/verification"
        backLabel="Back to verification"
        badge={<StatusBadge status={record.status} label={VERIFICATION_STATUS_LABELS[record.status as VerificationStatus] ?? record.status} />}
      />
      {record.status === "approved" && <EditGuard permission={editPermissions.VERIFICATION_APPROVE}>
        <details><summary className="cursor-pointer text-primary">Correct approved quantities</summary>
          <StockEdit key={record.updatedAt} count incoming
            path={API_ENDPOINTS.VERIFICATION.DETAIL(record.id)+"/edit"} updatedAt={record.updatedAt}
            lines={record.items.map(i=>({id:i.id,productId:i.productId,name:i.productName,quantity:i.receivedQuantity ?? 0}))}
            done={()=>router.refresh()} />
        </details>
      </EditGuard>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="text-muted-foreground size-4" />
                Items
              </CardTitle>
              <CardDescription>
                {record.items.length} line{record.items.length === 1 ? "" : "s"} · expected {formatNumber(record.totalExpected)}
                {record.totalVerified !== null && record.totalVerified !== undefined && <> · counted {formatNumber(record.totalVerified)}</>}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {record.items.map((item) => {
                  const diff = item.receivedQuantity === null || item.receivedQuantity === undefined ? null : item.receivedQuantity - item.expectedQuantity;
                  return (
                    <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 py-2.5 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{item.productName}</p>
                        {item.note && <p className="text-muted-foreground mt-0.5 text-xs">{item.note}</p>}
                      </div>
                      <span className="text-muted-foreground text-xs tabular-nums">expected {item.expectedQuantity}</span>
                      {item.receivedQuantity === null || item.receivedQuantity === undefined ? (
                        <Badge variant="outline">not counted</Badge>
                      ) : (
                        <Badge variant={diff === 0 ? "success" : "warning"} className="tabular-nums">
                          counted {item.receivedQuantity}
                          {diff !== null && diff !== 0 && ` (${diff > 0 ? "+" : ""}${diff})`}
                        </Badge>
                      )}
                    </li>
                  );
                })}
              </ul>
              {["draft", "reviewed"].includes(record.status) && (
                <div className="mt-4">
                  <VerificationActions verification={record} onDone={() => router.refresh()} />
                </div>
              )}
            </CardContent>
          </Card>

          {record.reviewerNote && (
            <DetailSection title="Reviewer note" description={record.verifiedBy?.name ? `by ${record.verifiedBy.name}` : undefined}>
              <p className="text-sm">{record.reviewerNote}</p>
            </DetailSection>
          )}
        </div>

        <div className="space-y-6">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Verification</CardTitle>
              <CardDescription>
                <VerificationTypeBadge />
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DetailList
                columns={1}
                bordered
                items={[
                  { label: "Status", value: <StatusBadge status={record.status} label={VERIFICATION_STATUS_LABELS[record.status as VerificationStatus] ?? record.status} /> },
                { label: "Approved by", value: record.approvedBy?.name ?? "-" },
                { label: "Approved at", value: record.approvedAt ? formatDateTime(record.approvedAt) : "-" },
                  { label: "Requested by", value: <span className="inline-flex items-center gap-1.5"><User className="size-3" />{record.requestedBy?.name ?? "—"}</span> },
                  { label: "Reviewed by", value: record.verifiedBy?.name ?? "—" },
                  { label: "Reviewed at", value: record.verifiedAt ? formatDateTime(record.verifiedAt) : "—" },
                  ...(record.note ? [{ label: "Note", value: record.note }] : []),
                ]}
              />
            </CardContent>
          </Card>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarClock className="text-muted-foreground size-4" />
                Result
              </CardTitle>
            </CardHeader>
            <CardContent>
              {record.status === "draft" ? (
                <p className="text-muted-foreground text-sm">Awaiting review.</p>
              ) : (
                <div className="space-y-2 text-sm">
                  <p>
                    Expected <strong className="tabular-nums">{formatNumber(record.totalExpected)}</strong> · counted{" "}
                    <strong className={mismatch ? "text-warning tabular-nums" : "text-success tabular-nums"}>{formatNumber(record.totalVerified ?? 0)}</strong>
                  </p>
                  {mismatch && (
                    <p className="text-warning flex items-center gap-1 text-xs">
                      <ClipboardCheck className="size-3" />
                      {record.items.filter(i => i.receivedQuantity !== i.expectedQuantity).length} products with a variance
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
