import FormPage from "../../../verification/new/page";
import { RouteFormDialog } from "@/components/shared/route-form-dialog";

export default function ModalPage() {
  return <RouteFormDialog title="Request verification"><FormPage /></RouteFormDialog>;
}
