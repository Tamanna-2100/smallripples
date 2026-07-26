export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-24 sm:px-6">
      <section className="sketch-card notebook-panel p-6 sm:p-8">
        <h1 className="font-serif text-4xl text-amber-900">Terms of Use</h1>
        <p className="mt-3 text-amber-900/90 leading-relaxed">
          Welcome to Cozy Deeds! We are a cozy small-web platform designed to help you discover wonderful NGOs, share proof of your monthly donations, and collect lovely digital goodies. By accessing or using our platform, you agree to follow these Terms of Use.
        </p>

        {/* Section 1: Agreement */}
        <article className="mt-6 rounded-[24px] border-2 border-amber-800/25 bg-[#fffdf7] p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-amber-900">1. Cozy Agreement</h2>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            By creating an account or browsing Cozy Deeds, you enter into a friendly contract with us. If you do not agree to these terms, please do not use the platform. We promise to keep our terms simple and clear.
          </p>
        </article>

        {/* Section 2: Account Responsibility */}
        <article className="mt-4 rounded-[24px] border-2 border-amber-800/25 bg-[#fffdf7] p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-amber-900">2. Keeping Your Account Safe</h2>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            When you register, you create a key to your own corner of Cozy Deeds. You are responsible for:
          </p>
          <ul className="mt-3 list-disc pl-5 space-y-2 text-amber-900/90 leading-relaxed">
            <li>Maintaining the confidentiality of your password.</li>
            <li>Providing accurate info (like a valid email address) so we can send you rewards.</li>
            <li>Not sharing your account or using it for malicious activities.</li>
          </ul>
        </article>

        {/* Section 3: Donations & Proof Uploads */}
        <article className="mt-4 rounded-[24px] border-2 border-amber-800/25 bg-[#fffdf7] p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-amber-900">3. Donation Receipts & Integrity</h2>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            Cozy Deeds is an informational platform. **We do not process donations or handle financial transactions.** All donations are made directly on the respective NGO's official payment page.
          </p>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            When you upload proof of a donation:
          </p>
          <ul className="mt-3 list-disc pl-5 space-y-2 text-amber-900/90 leading-relaxed">
            <li>You guarantee that the receipt/proof is genuine, unaltered, and represents an actual donation made by you.</li>
            <li>You agree not to upload fraudulent documents, fake screenshots, or receipts belonging to other people.</li>
            <li>You understand that uploading fake proof will result in permanent suspension of your account.</li>
          </ul>
        </article>

        {/* Section 4: Goodies & Rewards */}
        <article className="mt-4 rounded-[24px] border-2 border-amber-800/25 bg-[#fffdf7] p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-amber-900">4. Digital Goodies & Rewards</h2>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            The rewards and goodies offered on Cozy Deeds are digital tokens of appreciation created by the platform and contributing artists.
          </p>
          <ul className="mt-3 list-disc pl-5 space-y-2 text-amber-900/90 leading-relaxed">
            <li>Rewards are distributed at the sole discretion of our administration upon review and approval of donation proofs.</li>
            <li>Goodies have no cash or monetary value, cannot be redeemed for legal currency, and cannot be resold.</li>
            <li>We reserve the right to change, replace, or discontinue rewards at any time without prior notice.</li>
          </ul>
        </article>

        {/* Section 5: Intellectual Property */}
        <article className="mt-4 rounded-[24px] border-2 border-amber-800/25 bg-[#fffdf7] p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-amber-900">5. Doodles & Designs</h2>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            All code, custom illustrations, doodles, text, and styles displayed on Cozy Deeds are the intellectual property of Cozy Deeds and its creators. You are welcome to browse and use the site for personal enjoyment, but you may not scrape, copy, or redistribute our assets or graphics for commercial use without express permission.
          </p>
        </article>

        {/* Section 6: Limitation of Liability */}
        <article className="mt-4 rounded-[24px] border-2 border-amber-800/25 bg-[#fffdf7] p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-amber-900">6. Disclaimers & Limitations</h2>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            Cozy Deeds is provided on an "as is" and "as available" basis. We want this to be a cozy and stable home, but we cannot promise that it will always be online or error-free.
          </p>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            We are not responsible for any disputes, transactions, or issues that occur between you and the NGOs or third-party donation systems. Please perform your own diligence when donating.
          </p>
        </article>

        {/* Section 7: Contact */}
        <article className="mt-4 rounded-[24px] border-2 border-amber-800/25 bg-[#fffdf7] p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-amber-900">7. Questions & Say Hello</h2>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            If you have any questions or want to clarify any part of these terms, feel free to send us an email at:
          </p>
          <div className="mt-3 p-3 bg-amber-50/50 rounded-xl border border-amber-800/15 text-center">
            <a href="mailto:hello@cozydeeds.org" className="text-amber-950 font-bold hover:underline">
              hello@cozydeeds.org
            </a>
          </div>
        </article>

        <p className="mt-8 text-sm text-amber-800/85">
          These terms were last updated on July 25, 2026. If we make substantial changes, we will post them here with a fresh update date.
        </p>
      </section>
    </main>
  );
}
