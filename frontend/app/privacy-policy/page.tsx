import PublicHeader from "@/components/PublicHeader";
import SiteFooter from "@/components/SiteFooter";

// TODO: A qualified lawyer must review this starter policy before publication.
export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#f7f6f3] text-[#172c42]">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <header className="border-b border-[#e7e5e4] pb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#9b6b2e]">
            Houseziffy
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-gray-500">Last updated: 10 December 2026</p>
        </header>

        <div className="prose-copy mt-8 space-y-8 text-sm leading-7 text-gray-700 sm:text-base">
          <p>
            This Privacy Policy explains how Houseziffy handles information
            when you visit our website and browse real estate listings. It is
            a starter notice and should be adapted to our actual practices
            before it is relied upon.
          </p>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Information we collect</h2>
            <p className="mt-2">
              We may receive information you choose to provide, such as your
              name, email address, telephone number, account identifiers and
              messages. We may also collect basic technical information,
              including browser, device, log and website usage data.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">How we use information</h2>
            <p className="mt-2">
              Information may be used to operate and secure the website,
              display property listings, respond to requests, maintain user
              accounts, improve our services, and meet legal obligations. We
              use information only for purposes consistent with the notice
              presented when it is collected and applicable Indian law.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Cookies and similar technologies</h2>
            <p className="mt-2">
              The website or its service providers may use cookies or similar
              technologies for essential operation, security, preferences and
              usage measurement. You can manage cookies through your browser;
              disabling them may affect some website functions.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Service providers and third parties</h2>
            <p className="mt-2">
              We may rely on providers to support the website, including
              Firebase for authentication and related account services, and
              Cloudinary for property media hosting and delivery. These
              providers process information under their own terms and
              applicable agreements. Listings may also contain links or
              information provided by property owners and other third parties.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Retention and security</h2>
            <p className="mt-2">
              We retain information for as long as reasonably necessary for
              the purposes described above, subject to legal and operational
              requirements. We use reasonable safeguards, but no online
              service can guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Your choices and rights</h2>
            <p className="mt-2">
              Subject to applicable law, you may request access to, correction
              or deletion of personal information, withdraw consent where
              processing is based on consent, or raise a concern about how
              information is handled. We may need to verify your identity
              before acting on a request.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Children</h2>
            <p className="mt-2">
              This website is intended for adults. We do not knowingly seek
              personal information from children through the website.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Contact</h2>
            <p className="mt-2">
              For privacy questions or requests, contact Houseziffy at{" "}
              <a className="font-semibold text-[#9b6b2e] hover:underline" href="mailto:info@houseziffy.in">
                info@houseziffy.in
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
