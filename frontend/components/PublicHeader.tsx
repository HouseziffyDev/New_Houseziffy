"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const primaryLinks = [
  { label: "Home", href: "/" },
  { label: "Buy", href: "/#properties" },
  { label: "Contact", href: "/#contact" },
];

const drawerLinks = [
  { label: "About Us", href: "/about" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
];

const mobileLinks = [...primaryLinks, ...drawerLinks];

export default function PublicHeader({
  children,
}: {
  children?: ReactNode;
}) {
  const pathname = usePathname();
  const [hash, setHash] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    function updateHash() {
      setHash(window.location.hash);
    }

    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenu();
        return;
      }

      if (event.key !== "Tab") return;
      const drawer = document.getElementById("public-menu-drawer");
      const focusableElements = Array.from(
        drawer?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        ) ?? []
      ).filter((element) => element.getClientRects().length > 0);
      if (!focusableElements.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, closeMenu]);

  function isActive(href: string) {
    if (href === "/") {
      return pathname === "/" && !hash;
    }
    if (href.startsWith("/#")) {
      return pathname === "/" && hash === href.slice(1);
    }
    return href === pathname;
  }

  function linkClass(href: string, mobile = false) {
    const active = isActive(href);
    const layout = mobile
      ? "relative flex w-full rounded-lg px-4 py-3"
      : "relative inline-flex whitespace-nowrap px-1 py-2";
    const fontSize = mobile ? "text-base" : "text-sm";
    const state = active
      ? mobile
        ? "bg-[#fbf7f0] font-semibold text-[#9b6b2e]"
        : "font-semibold text-[#9b6b2e] after:absolute after:inset-x-1 after:bottom-0 after:h-px after:bg-[#9b6b2e]"
      : "font-medium text-[#444444] hover:text-[#9b6b2e]";

    return `${layout} ${fontSize} transition-colors duration-200 ${state}`;
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#e7e5e4] bg-white/95 backdrop-blur">
        <div className="mx-auto grid min-h-[68px] max-w-[1400px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6 md:grid-cols-[1fr_auto_1fr] md:gap-5">
          <Link href="/" className="flex shrink-0 items-center">
            <Image
              src="/houseziffy-logo.png"
              alt="Houseziffy"
              width={150}
              height={65}
              priority
              className="h-12 w-auto object-contain"
            />
          </Link>

          <nav
            className="col-start-2 row-start-1 hidden items-center justify-center gap-7 whitespace-nowrap md:flex"
            aria-label="Main navigation"
          >
            {primaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={linkClass(link.href)}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="col-start-2 row-start-1 flex shrink-0 items-center justify-self-end gap-2 sm:gap-3 md:col-start-3">
            {children ?? (
              <Link
                href="/login"
                className="rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#333333]"
              >
                Login
              </Link>
            )}
            <button
              ref={menuButtonRef}
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="public-menu-drawer"
              onClick={() => setMenuOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-[#172c42] transition hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d6a85f]"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div
        aria-hidden={!menuOpen}
        onClick={closeMenu}
        className={`fixed inset-0 z-[60] bg-black/55 transition-opacity duration-300 ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        id="public-menu-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="public-menu-title"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        className={`fixed right-0 top-0 z-[61] flex h-[100dvh] w-80 max-w-[85vw] flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#e7e5e4] px-6 py-5">
          <h2 id="public-menu-title" className="text-xl font-semibold text-[#172c42]">
            Menu
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close menu"
            onClick={closeMenu}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#172c42] transition hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d6a85f]"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <nav
          aria-label="Menu navigation"
          className="flex flex-col gap-2 overflow-y-auto px-5 py-6 md:hidden"
        >
          {mobileLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenu}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={linkClass(link.href, true)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <nav
          aria-label="Menu navigation"
          className="hidden flex-col gap-2 overflow-y-auto px-5 py-6 md:flex"
        >
          {drawerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenu}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={linkClass(link.href, true)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
}
