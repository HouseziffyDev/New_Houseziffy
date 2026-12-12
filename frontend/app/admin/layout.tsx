import AdminGuard from "@/components/AdminGuard";
import AdminSidebar from "@/components/AdminSidebar";
import { Suspense } from "react";
import type { ReactNode } from "react";

export const instant = false;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">
          Checking admin access...
        </div>
      }
    >
      <AdminGuard>
        <AdminSidebar>{children}</AdminSidebar>
      </AdminGuard>
    </Suspense>
  );
}
