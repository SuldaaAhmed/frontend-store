import FormPage from "../../../stock-in/new/page";
import { RouteFormDialog } from "@/components/shared/route-form-dialog";
import type { ComponentProps } from "react";

export default function ModalPage(props: ComponentProps<typeof FormPage>) {
  return <RouteFormDialog title="Record stock in"><FormPage {...props} /></RouteFormDialog>;
}
