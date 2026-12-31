import FormPage from "../../../categories/new/page";
import { RouteFormDialog } from "@/components/shared/route-form-dialog";

export default function ModalPage() {
  return <RouteFormDialog title="New category"><FormPage /></RouteFormDialog>;
}
