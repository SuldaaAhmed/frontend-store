
import { APP_DESCRIPTION, APP_NAME } from "@/lib/constants";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-background flex min-h-dvh flex-col">
      {/* Header */}
      <header className="flex items-center justify-center px-4 py-6">
        <div className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-icon.svg"
            alt=""
            className="size-9"
          />

          <div className="space-y-0.5">
            <p className="text-base font-semibold leading-none">
              {APP_NAME}
            </p>
            <p className="text-muted-foreground text-xs">
              {APP_DESCRIPTION}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-xs sm:p-8">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="px-4 py-5 text-center">
        <p className="text-muted-foreground text-xs">
          © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
