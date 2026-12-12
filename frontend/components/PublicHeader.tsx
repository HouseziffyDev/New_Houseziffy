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
    return `${mobile ? "block rounded-lg px-3 py-3" : "whitespace-nowrap"} text-sm transition ${
      active
        ? "font-semibold text-[#9b6b2e]"
        : "font-medium text-[#444444] hover:text-black"
    }`;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#e7e5e4] bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-[68px] max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:flex-nowrap lg:gap-5">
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

        <nav className="hidden min-w-0 items-center gap-4 lg:flex xl:gap-6" aria-label="Main navigation">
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

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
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
          <div className="mx-auto flex max-w-[1250px] flex-col">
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
