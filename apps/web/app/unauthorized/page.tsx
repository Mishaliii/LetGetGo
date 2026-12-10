import Link from "next/link";
import { ShieldAlert, LogOut } from "lucide-react";
import { BrandHeader } from "@letgetgo/ui";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-ground flex flex-col justify-between">
      <BrandHeader
        title="LetGetGo Admin"
        subtitle="Restricted internal workspace"
      />

      <main className="flex-1 max-w-md mx-auto w-full px-4 sm:px-6 py-12 flex flex-col justify-center">
        <div className="bg-white border border-line rounded-xl p-6 sm:p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-red/10 text-red flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>

          <h1 className="font-display text-2xl text-navy font-semibold mb-2">
            No access
          </h1>
          <p className="font-body text-sm text-muted mb-6">
            Your account does not have permission to open this section. Only authorized administrators, editors, or suppliers may enter their assigned workspace.
          </p>

          <div className="flex flex-col gap-3">
            <form action="/logout" method="POST">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-navy text-white px-5 py-2.5 text-sm font-medium hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue transition-colors"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Sign out and switch account
              </button>
            </form>

            <Link
              href="/admin"
              className="w-full inline-flex items-center justify-center rounded-full border border-line bg-white text-ink px-5 py-2.5 text-sm font-medium hover:bg-ground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </main>

      <footer className="py-5 px-6 border-t border-line bg-white text-xs text-muted text-center">
        &copy; {new Date().getFullYear()} LetGetGo Kerala. Internal Admin Portal.
      </footer>
    </div>
  );
}
