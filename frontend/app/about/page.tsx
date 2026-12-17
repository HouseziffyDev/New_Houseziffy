// Content must be reviewed by the founders.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PublicHeader from "@/components/PublicHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Houseziffy, a real estate platform for buying and selling resale properties in Noida, Greater Noida, Ghaziabad and Delhi.",
};

const services = [
  {
    title: "Expert Property Evaluation",
    description:
      "We visit the property and value it based on location, floor, orientation and more.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9M9 20v-6h6v6" />
        <circle cx="18" cy="6" r="2" />
      </svg>
    ),
  },
  {
    title: "Document Verification",
    description:
      "We verify property documents to support transparent property transactions.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 3h7l5 5v13H7z" />
        <path d="M14 3v5h5M10 14l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: "Renovation and Presentation",
    description:
      "We make resale properties attractive so they get good deals in less time.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9M9 20v-6h6v6" />
        <path d="m17 3 .6 1.4L19 5l-1.4.6L17 7l-.6-1.4L15 5l1.4-.6L17 3Z" />
      </svg>
    ),
  },
  {
    title: "Brokerage-Free Service",
    description: "Our service is brokerage-free and hassle-free.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M8 16 16 8M9 8h.01M15 16h.01" />
      </svg>
    ),
  },
];

const reasons = [
  "Verified properties",
  "Transparent dealings",
  "Brokerage-free and hassle-free",
  "Wide range of options",
  "Customer-centric approach",
];

type TeamMember = {
  name: string;
  initials: string;
  role: string;
  image: string | null;
  bio: string;
};

const teamMembers: TeamMember[] = [
  {
    name: "Dharmendra Bajaj",
    initials: "DB",
    role: "Co-founder",
    image: null,
    bio: "With over 30 years of experience in driving and managing diverse businesses, including two decades in the real estate sector, Mr. Dharmendra brings deep industry expertise, strategic leadership, and strong business acumen. His extensive market knowledge and customer-centric approach drive sustainable growth, trusted relationships, and value-driven property solutions.",
  },
  {
    name: "Akanksha Dubey",
    initials: "AD",
    role: "Co-founder",
    image: null,
    bio: "With 16 years of corporate leadership experience and an MBA in Data Analytics, Akanksha brings strategic vision, analytical expertise, and operational excellence to the real estate sector. She focuses on driving business growth, strengthening governance, and delivering value-driven, transparent property solutions.",
  },
];

const socialIconClass =
  "flex h-9 w-9 items-center justify-center rounded-full border border-[#172c42]/20 text-[#172c42] transition-colors hover:bg-[#172c42]/5";

function SectionHeading({
  children,
  description,
}: {
  children: React.ReactNode;
  description?: string;
}) {
  return (
    <div className="mb-8 text-center sm:mb-10">
      <h2 className="text-2xl font-semibold tracking-tight text-[#172c42] sm:text-3xl">
        {children}
      </h2>
      <div
        aria-hidden="true"
        className="mx-auto mt-3 h-1 w-12 rounded-full bg-[#d6a85f]"
      />
      {description && (
        <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-gray-600 sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#f7f6f3] text-[#172c42]">
      <PublicHeader />

      <main>
        <section className="bg-[#172c42] px-4 py-16 text-center text-white sm:px-6 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-[1200px]">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e2bd7a]">
              Houseziffy
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
              About Houseziffy
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">
              Transparent, hassle-free resale property solutions across Delhi
              NCR.
            </p>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[900px]">
            <SectionHeading>Our Story / Who We Are</SectionHeading>
            <div className="space-y-4 text-sm leading-7 text-gray-700 sm:text-base sm:leading-8">
              <p>
                Houseziffy is a real estate platform for buying and selling
                resale properties in Noida, Greater Noida, Ghaziabad and Delhi.
              </p>
              <p>
                Properties go through expert evaluation and document
                verification, so buyers and sellers get transparency.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-14 sm:px-6 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1200px]">
            <SectionHeading>Mission and Vision</SectionHeading>
            <div className="grid gap-5 md:grid-cols-2">
              <article className="rounded-2xl border border-[#e7e5e4] bg-[#fbfaf8] p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-8">
                <h3 className="text-xl font-semibold text-[#172c42]">
                  Our Mission
                </h3>
                <div
                  aria-hidden="true"
                  className="mt-3 h-1 w-10 rounded-full bg-[#d6a85f]"
                />
                <p className="mt-4 text-sm leading-7 text-gray-600 sm:text-base">
                  Make property transactions transparent, simple and
                  brokerage-free.
                </p>
              </article>
              <article className="rounded-2xl border border-[#e7e5e4] bg-[#fbfaf8] p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-8">
                <h3 className="text-xl font-semibold text-[#172c42]">
                  Our Vision
                </h3>
                <div
                  aria-hidden="true"
                  className="mt-3 h-1 w-10 rounded-full bg-[#d6a85f]"
                />
                <p className="mt-4 text-sm leading-7 text-gray-600 sm:text-base">
                  Become a trusted name for resale homes in Delhi NCR.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1200px]">
            <SectionHeading>What We Do</SectionHeading>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service) => (
                <article
                  key={service.title}
                  className="rounded-2xl border border-[#e7e5e4] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-6"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f7f2e9] text-[#9b6b2e]">
                    {service.icon}
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-[#172c42]">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-gray-600">
                    {service.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-14 sm:px-6 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1000px]">
            <SectionHeading>Why Choose Houseziffy</SectionHeading>
            <ul className="grid gap-4 sm:grid-cols-2">
              {reasons.map((reason) => (
                <li
                  key={reason}
                  className="flex items-center gap-3 rounded-xl border border-[#e7e5e4] bg-[#fbfaf8] px-4 py-4 text-sm font-medium text-[#172c42] sm:px-5 sm:text-base"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-5 w-5 shrink-0 text-[#9b6b2e]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                  {reason}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1100px]">
            <SectionHeading description="Discover the dedicated professionals who drive Houseziffy’s commitment to seamless property transactions.">
              Meet Our Expert Team
            </SectionHeading>
            <div className="grid gap-5 md:grid-cols-2">
              {teamMembers.map((member) => (
                <article
                  key={member.name}
                  className="rounded-2xl border border-[#e7e5e4] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-8"
                >
                  <div className="mx-auto relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-[#f7f2e9] bg-[#172c42] text-2xl font-semibold text-white">
                    {member.image ? (
                      <Image
                        src={member.image}
                        alt={member.name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      <span role="img" aria-label={`${member.name} initials`}>
                        {member.initials}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-5 text-center text-xl font-semibold text-[#172c42]">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-center text-sm font-semibold text-[#9b6b2e]">
                    {member.role}
                  </p>
                  <p className="mt-5 text-sm leading-7 text-gray-600 sm:text-base sm:leading-8">
                    {member.bio}
                  </p>
                  <div className="mt-6 flex justify-center gap-3">
                    {/* TODO: add link */}
                    <span
                      role="img"
                      aria-label="LinkedIn"
                      className={socialIconClass}
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="currentColor"
                      >
                        <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.34 18H5.67V9.4h2.67ZM7 8.23a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1ZM18.33 18h-2.66v-4.18c0-1-.02-2.28-1.39-2.28s-1.6 1.08-1.6 2.2V18h-2.66V9.4h2.55v1.18h.04a2.8 2.8 0 0 1 2.52-1.38c2.7 0 3.2 1.78 3.2 4.1Z" />
                      </svg>
                    </span>
                    {/* TODO: add link */}
                    <span
                      role="img"
                      aria-label="Instagram"
                      className={socialIconClass}
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle
                          cx="17.5"
                          cy="6.8"
                          r="1"
                          fill="currentColor"
                          stroke="none"
                        />
                      </svg>
                    </span>
                    {/* TODO: add link */}
                    <span
                      role="img"
                      aria-label="Email"
                      className={socialIconClass}
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="m4 7 8 6 8-6" />
                      </svg>
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pb-14 sm:px-6 sm:pb-16">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-5 rounded-2xl bg-[#172c42] px-6 py-9 text-center text-white sm:px-9 sm:py-10 md:flex-row md:text-left">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Looking for your next home?
            </h2>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-lg bg-[#d6a85f] px-6 py-3 text-sm font-semibold text-[#172c42] transition hover:bg-[#e2bd7a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Browse Properties
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
