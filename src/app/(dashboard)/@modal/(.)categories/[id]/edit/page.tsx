import FormPage from "../../../../categories/[id]/edit/page";
import { RouteFormDialog } from "@/components/shared/route-form-dialog";
import type { ComponentProps } from "react";

export default function ModalPage(props: ComponentProps<typeof FormPage>) {
  return <RouteFormDialog title="Edit category"><FormPage {...props} /></RouteFormDialog>;
}
