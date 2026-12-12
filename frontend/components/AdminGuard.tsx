"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

export default function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    async function verifyAdmin() {
      try {
        const { adminFetch, apiUrl } = await import("@/lib/api");
        const response = await adminFetch(apiUrl("/api/admin/me"), {
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (response.status === 403) {
          router.replace("/?admin=denied");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to verify admin access.");
        }

        const result = await response.json();
        if (result.isAdmin !== true) {
          router.replace("/?admin=denied");
          return;
        }

        if (active) setAuthorized(true);
      } catch {
        if (active) {
          setError("Unable to verify admin access. Please try again.");
        }
      }
    }

    async function listenForAuthChanges() {
      try {
        const [{ auth }, { onAuthStateChanged }] = await Promise.all([
          import("@/lib/firebase"),
          import("firebase/auth"),
        ]);

        if (!active) return;

        unsubscribe = onAuthStateChanged(auth, (user) => {
          if (!user) {
            router.replace("/login");
            return;
          }

          void verifyAdmin();
        });
      } catch {
        if (active) {
          setError("Unable to verify admin access. Please try again.");
        }
      }
    }

    void listenForAuthChanges();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [router]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6 text-center text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-gray-500">
        Checking admin access...
      </div>
    );
  }

  return children;
}
