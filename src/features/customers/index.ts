export { CustomerTable, CustomerAvatar } from "@/features/customers/components/customer-table";
export { CustomerForm } from "@/features/customers/components/customer-form";
export { CustomerDialog } from "@/features/customers/components/customer-dialog";
export { CustomerHistory } from "@/features/customers/components/customer-history";
export { CustomerDetails } from "@/features/customers/components/customer-details";
export { CustomerFormView } from "@/features/customers/components/customer-form-view";
export { CustomerDetailsView } from "@/features/customers/components/customer-details-view";
export {
  useCustomers,
  useCustomer,
  useCustomerOptions,
  useCustomerHistory,
  useCreateCustomer,
  useUpdateCustomer,
  useDeleteCustomer,
  customerKeys,
} from "@/features/customers/hooks/use-customers";
export { customerSchema } from "@/features/customers/schemas/customer.schema";
export type {
  Customer,
  CustomerListParams,
  CreateCustomerInput,
  UpdateCustomerInput,
  CustomerHistoryEntry,
} from "@/features/customers/types/customer.types";
