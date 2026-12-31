import FormPage from "../../../products/new/page";
import { RouteFormDialog } from "@/components/shared/route-form-dialog";

export default function ModalPage() {
  return <RouteFormDialog title="New product"><FormPage /></RouteFormDialog>;
}
