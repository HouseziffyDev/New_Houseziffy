import Image from "next/image";
import Link from "next/link";
import CurrentYear from "@/components/CurrentYear";

const socialIconClass =
  "flex h-10 w-10 items-center justify-center rounded-full border border-white/25 transition-colors hover:bg-white/10";

const linkClass =
  "text-sm text-slate-300 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d6a85f]";

export default function SiteFooter() {
  return (
    <footer className="bg-[#172c42] px-5 py-10 text-white sm:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-9 text-center sm:grid-cols-2 sm:text-left lg:grid-cols-4 lg:gap-8">
          <div className="flex flex-col items-center sm:items-start">
            <Link href="/" aria-label="Houseziffy home" className="inline-flex items-center gap-3">
              <Image
                src="/houseziffy-logo.png"
                alt=""
                width={110}
                height={48}
                className="h-10 w-auto object-contain"
              />
              <span className="text-xl font-bold tracking-wide">Houseziffy</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-slate-300">
              Find a home that feels right for you.
            </p>
          </div>

          <nav aria-label="Quick links">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-3">
              <li><Link href="/" className={linkClass}>Home</Link></li>
              <li><Link href="/#properties" className={linkClass}>Buy</Link></li>
              <li><Link href="/#about" className={linkClass}>About Us</Link></li>
              <li><Link href="/#contact" className={linkClass}>Contact</Link></li>
            </ul>
          </nav>

          <nav aria-label="Legal">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Legal
            </h2>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/privacy-policy" className={linkClass}>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className={linkClass}>
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Follow Us
            </h2>
            <div className="mt-4 flex justify-center gap-3 sm:justify-start">
              {/* TODO: add link */}
              <span
                role="img"
                aria-label="LinkedIn"
                className={`${socialIconClass} text-[#5aa7ff] hover:border-[#5aa7ff]`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                  <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.34 18H5.67V9.4h2.67ZM7 8.23a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1ZM18.33 18h-2.66v-4.18c0-1-.02-2.28-1.39-2.28s-1.6 1.08-1.6 2.2V18h-2.66V9.4h2.55v1.18h.04a2.8 2.8 0 0 1 2.52-1.38c2.7 0 3.2 1.78 3.2 4.1Z" />
                </svg>
              </span>
              {/* TODO: add link */}
              <span
                role="img"
                aria-label="Instagram"
                className={`${socialIconClass} text-[#ff8298] hover:border-[#ff8298]`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.8" r="1" fill="currentColor" stroke="none" />
                </svg>
              </span>
              {/* TODO: add link */}
              <span
                role="img"
                aria-label="Facebook"
                className={`${socialIconClass} text-[#78aaff] hover:border-[#78aaff]`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                  <path d="M13.5 21v-8.2h2.76l.41-3.2H13.5V7.56c0-.93.26-1.56 1.6-1.56h1.7V3.14A22.4 22.4 0 0 0 14.32 3c-2.46 0-4.15 1.5-4.15 4.26V9.6H7.4v3.2h2.77V21Z" />
                </svg>
              </span>
              {/* TODO: add link */}
              <span
                role="img"
                aria-label="Gmail"
                className={`${socialIconClass} text-[#ff8175] hover:border-[#ff8175]`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M4 6.5 12 13l8-6.5" />
                  <path d="M4 6.5V18h16V6.5" />
                  <path d="M4 7l8 6 8-6" stroke="#fbbc04" />
                  <path d="M4 7v11" stroke="#34a853" />
                  <path d="M20 7v11" stroke="#4285f4" />
                </svg>
              </span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 border-t border-white/15 pt-5 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="text-xs text-slate-400">
            © <CurrentYear /> Houseziffy. All rights reserved.
          </p>
          <p className="flex flex-col items-center gap-2 text-xs text-slate-400 sm:flex-row sm:gap-3">
            <Link href="/privacy-policy" className="transition hover:text-white">
              Privacy Policy
            </Link>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <Link href="/terms-and-conditions" className="transition hover:text-white">
              Terms &amp; Conditions
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
