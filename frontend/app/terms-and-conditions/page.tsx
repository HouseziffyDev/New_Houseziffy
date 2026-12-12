import PublicHeader from "@/components/PublicHeader";
import SiteFooter from "@/components/SiteFooter";

// TODO: A qualified lawyer must review these starter terms before publication.
export default function TermsAndConditionsPage() {
  return (
    <div className="min-h-screen bg-[#f7f6f3] text-[#172c42]">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <header className="border-b border-[#e7e5e4] pb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#9b6b2e]">
            Houseziffy
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Terms &amp; Conditions
          </h1>
          <p className="mt-3 text-sm text-gray-500">Last updated: 10 December 2026</p>
        </header>

        <div className="mt-8 space-y-8 text-sm leading-7 text-gray-700 sm:text-base">
          <p>
            These terms govern your access to and use of the Houseziffy
            website. By using the website, you agree to these terms. If you do
            not agree, please do not use the website.
          </p>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Use of the website</h2>
            <p className="mt-2">
              Use the website lawfully and for personal property discovery.
              Do not interfere with its operation, attempt unauthorized
              access, misuse listing content, or use the website to transmit
              unlawful or misleading material.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Listings and accuracy</h2>
            <p className="mt-2">
              Property descriptions, prices, photographs, availability,
              location and other listing information are provided for general
              information and may be supplied or updated by property owners
              or other sources. While we seek to present useful information,
              we do not warrant that every listing is current, complete or
              error-free. Independently verify details, title, approvals,
              measurements, price and availability with the relevant parties
              before making a decision or transaction.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">No transaction or professional advice</h2>
            <p className="mt-2">
              A listing on this website is not an offer, guarantee or legal,
              financial or property advice. Any transaction is between the
              relevant parties and is subject to their own due diligence,
              documentation and applicable requirements.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Intellectual property</h2>
            <p className="mt-2">
              The website design, branding, text and other original materials
              are owned by Houseziffy or its licensors and are protected by
              applicable intellectual property laws. You may view and use
              the website for personal, non-commercial purposes. You may not
              reproduce or redistribute website materials without permission,
              except as permitted by law.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Third-party services and links</h2>
            <p className="mt-2">
              The website may rely on third-party services or contain links
              to third-party websites. We do not control and are not
              responsible for their content, availability or practices.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Limitation of liability</h2>
            <p className="mt-2">
              To the extent permitted by applicable law, Houseziffy is not
              liable for indirect or consequential loss, or loss resulting
              from reliance on listing information, service interruptions or
              third-party content. Nothing in these terms excludes
              liability that cannot lawfully be excluded.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Changes and termination</h2>
            <p className="mt-2">
              We may update these terms or change website features from time
              to time. Continued use after an update means you accept the
              revised terms. We may suspend access where reasonably necessary
              to protect the website or comply with law.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Governing law</h2>
            <p className="mt-2">
              These terms are governed by the laws of India. Subject to
              applicable law, courts of competent jurisdiction in India will
              have jurisdiction over disputes relating to these terms or the
              website.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#172c42]">Contact</h2>
            <p className="mt-2">
              Questions about these terms may be sent to{" "}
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
