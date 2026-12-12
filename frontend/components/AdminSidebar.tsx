"use client";

import ProfileMenu from "@/components/ProfileMenu";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

const links = [
  { label: "Dashboard", href: "/admin" },
  { label: "Property Inventory", href: "/admin/properties" },
  { label: "Approvals", href: "/admin/approvals" },
  { label: "Enquiries", href: "/admin/enquiries" },
];

export default function AdminSidebar({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  useEffect(() => {
    if (!drawerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setDrawerOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen]);

  async function handleLogout() {
    try {
      setLoggingOut(true);
      await signOut(auth);
    } catch (error) {
      console.error("Admin logout error:", error);
    } finally {
      setLoggingOut(false);
    }
  }

  function navigation(isMobile = false) {
    return (
      <>
        <div className="mb-10">
          <p className="text-2xl font-extrabold">
            Houseziffy<span className="text-[#d6a85f]">.</span>
          </p>
          <p className="mt-1 text-xs text-gray-400">ADMIN PORTAL</p>
        </div>
        <nav className="space-y-2" aria-label="Admin navigation">
          {links.map((link) => {
            const active =
              link.href === "/admin"
                ? pathname === link.href
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => isMobile && setDrawerOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`block min-h-11 rounded-lg px-4 py-3 text-sm ${
                  active
                    ? "bg-[#d6a85f] font-semibold text-[#172c42]"
                    : "text-gray-300 hover:bg-white/10"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-10 border-t border-white/10 pt-5">
          <Link
            href="/"
            onClick={() => isMobile && setDrawerOpen(false)}
            className="block min-h-11 py-3 text-sm text-gray-300 hover:text-white"
          >
            ← Visit Public Website
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 overflow-y-auto bg-[#172c42] px-5 py-7 text-white md:block">
        {navigation()}
      </aside>

      <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 md:hidden">
        <button
          type="button"
          aria-label="Open admin navigation"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-2xl text-[#172c42]"
        >
          ☰
        </button>
        <Link href="/admin" className="text-lg font-extrabold text-[#172c42]">
          Houseziffy<span className="text-[#d6a85f]">.</span>
        </Link>
        {user ? (
          <ProfileMenu
            email={user.email}
            isAdmin
            isLoggingOut={loggingOut}
            onLogout={handleLogout}
          />
        ) : (
          <span className="h-10 w-10" aria-hidden="true" />
        )}
      </header>

      {drawerOpen && (
        <>
          <button
            type="button"
            aria-label="Close admin navigation"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[min(20rem,85vw)] overflow-y-auto bg-[#172c42] px-5 py-7 text-white shadow-xl md:hidden">
            <div className="mb-8 flex justify-end">
              <button
                type="button"
                aria-label="Close admin navigation"
                onClick={() => setDrawerOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-lg text-2xl"
              >
                ×
              </button>
            </div>
            {navigation(true)}
          </aside>
        </>
      )}

      <div className="min-w-0 overflow-x-clip pt-16 md:ml-64 md:pt-0">
        {children}
      </div>
    </>
  );
}
