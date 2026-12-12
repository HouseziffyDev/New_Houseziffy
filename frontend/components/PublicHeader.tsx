"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

const links = [
  { label: "Home", href: "/" },
  { label: "Buy", href: "/#properties" },
  { label: "About Us", href: "/#about" },
  { label: "Contact", href: "/#contact" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
];

export default function PublicHeader({
  children,
}: {
  children?: ReactNode;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  function isActive(href: string) {
    return (
      (href === "/" && pathname === "/") ||
      href === pathname
    );
  }

  function linkClass(href: string, mobile = false) {
    const active = isActive(href);
    const layout = mobile
      ? "relative flex w-full justify-center rounded-lg px-3 py-3"
      : "relative inline-flex whitespace-nowrap px-1 py-2";
    const fontSize = mobile ? "text-sm" : "text-xs lg:text-[13px] xl:text-sm";
    const state = active
      ? "font-semibold text-[#9b6b2e] after:absolute after:inset-x-1 after:bottom-0 after:h-px after:bg-[#9b6b2e]"
      : "font-medium text-[#444444] hover:text-[#9b6b2e]";

    return `${layout} ${fontSize} transition-colors duration-200 ${state}`;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#e7e5e4] bg-white/95 backdrop-blur">
      <div className="mx-auto grid min-h-[68px] max-w-[1400px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-5">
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
          className="hidden items-center justify-center gap-4 whitespace-nowrap lg:col-start-2 lg:row-start-1 lg:flex xl:gap-7"
          aria-label="Main navigation"
        >
          {links.map((link) => (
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

        <div className="col-start-2 row-start-1 flex shrink-0 items-center justify-self-end gap-2 sm:gap-3 lg:col-start-3">
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-2xl text-[#171717] lg:hidden"
          >
            {menuOpen ? "×" : "☰"}
          </button>
          {children}
        </div>
      </div>

      {menuOpen && (
        <nav
          className="border-t border-[#e7e5e4] bg-white px-4 py-2 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="mx-auto flex max-w-[1400px] flex-col items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={linkClass(link.href, true)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
