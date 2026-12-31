import FormPage from "../../../customers/new/page";
import { RouteFormDialog } from "@/components/shared/route-form-dialog";

export default function ModalPage() {
  return <RouteFormDialog title="New customer"><FormPage /></RouteFormDialog>;
}
