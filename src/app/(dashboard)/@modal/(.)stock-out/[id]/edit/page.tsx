import FormPage from "../../../../stock-out/[id]/edit/page";
import { RouteFormDialog } from "@/components/shared/route-form-dialog";
import type { ComponentProps } from "react";

export default function ModalPage(props: ComponentProps<typeof FormPage>) {
  return <RouteFormDialog title="Edit stock-out record"><FormPage {...props} /></RouteFormDialog>;
}
