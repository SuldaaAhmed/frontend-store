import FormPage from "../../../roles/new/page";
import { RouteFormDialog } from "@/components/shared/route-form-dialog";

export default function ModalPage() {
  return <RouteFormDialog title="New role"><FormPage /></RouteFormDialog>;
}
