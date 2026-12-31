import FormPage from "../../../../customers/[id]/edit/page";
import { RouteFormDialog } from "@/components/shared/route-form-dialog";
import type { ComponentProps } from "react";

export default function ModalPage(props: ComponentProps<typeof FormPage>) {
  return <RouteFormDialog title="Edit customer"><FormPage {...props} /></RouteFormDialog>;
}
