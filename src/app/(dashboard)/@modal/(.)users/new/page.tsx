import FormPage from "../../../users/new/page";
import { RouteFormDialog } from "@/components/shared/route-form-dialog";

export default function ModalPage() {
  return <RouteFormDialog title="New user"><FormPage /></RouteFormDialog>;
}
