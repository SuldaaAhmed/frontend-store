import FormPage from "../../../stock-out/new/page";
import { RouteFormDialog } from "@/components/shared/route-form-dialog";
import type { ComponentProps } from "react";

export default function ModalPage(props: ComponentProps<typeof FormPage>) {
  return <RouteFormDialog title="Issue stock"><FormPage {...props} /></RouteFormDialog>;
}
