import FormPage from "../../../adjustments/new/page";
import { RouteFormDialog } from "@/components/shared/route-form-dialog";
import type { ComponentProps } from "react";

export default function ModalPage(props: ComponentProps<typeof FormPage>) {
  return <RouteFormDialog title="Request adjustment"><FormPage {...props} /></RouteFormDialog>;
}
