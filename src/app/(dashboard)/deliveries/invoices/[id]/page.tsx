"use client";
import { use } from "react";
import { PodEditor } from "@/features/deliveries/components/pod-editor";
export default function Page({ params }: { params: Promise<{ id: string }> }) {
 const { id } = use(params);
 return <PodEditor id={id} />;
}
