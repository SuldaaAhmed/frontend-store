import type { Metadata } from "next";

import { APP_NAME } from "@/lib/constants";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: `Sign in to ${APP_NAME} to manage your inventory and store operations.`,
};

export default function LoginPage() {
  return <LoginForm />;
}
