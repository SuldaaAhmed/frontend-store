import { useApiMutation, useApiQuery } from "@/hooks/use-api";
import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api.types";

type Person = { id: string; name: string };
export type Member = Person & { phone: string | null; note: string | null; isActive: boolean };
export type Order = { id: string; reference: string; invoiceNumber: string | null; date: string; salesId: string | null; customer: string; quantity: number };
type Report = { members: Person[]; warehouses: Person[]; orders: Order[] };

export function useSalesOptions(enabled: boolean, correction = false) {
  return useApiQuery(["sales", "options", correction], async () =>
    unwrap(await apiClient.get<ApiResponse<Person[]>>("/sales", { params: { options: true, correction } })),
    { enabled, staleTime: 0 });
}

export function useSales() {
  return useApiQuery(["sales", "members"], async () =>
    unwrap(await apiClient.get<ApiResponse<Member[]>>("/sales")));
}

export function useSaveSales(onSuccess: () => void) {
  return useApiMutation<Member, unknown>({
    mutationFn: member => {
      member = { ...member, phone: member.phone ?? "", note: member.note ?? "" };
      return member.id ? apiClient.patch("/sales", member) : apiClient.post("/sales", member);
    },
    invalidate: [["sales"], ["sales-report"], ["stock-out"]],
    successMessage: "Sales saved",
    onSuccess,
  });
}

export function useSalesReport(from: string, to: string, warehouseId: string, enabled = true) {
  const params = { from, to, warehouseId };
  return useApiQuery(["sales-report", params], async () =>
    unwrap(await apiClient.get<ApiResponse<Report>>("/reports/sales", { params })),
    { enabled: enabled && Boolean(from && to && from <= to), staleTime: 0, refetchInterval: 60000 });
}
