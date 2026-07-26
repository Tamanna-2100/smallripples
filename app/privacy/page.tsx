export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-24 sm:px-6">
      <section className="sketch-card notebook-panel p-6 sm:p-8">
        <h1 className="font-serif text-4xl text-amber-900">Privacy Diary Promise</h1>
        <p className="mt-3 text-amber-900/90 leading-relaxed">
          This page is our friendly community contract. We protect your data with the same care we ask you to show while supporting nonprofits. Below, we explain in clear, honest language how we collect, use, and respect your personal information, in compliance with GDPR and CCPA.
        </p>

        {/* Section 1: Core Protection */}
        <article className="mt-6 rounded-[24px] border-2 border-amber-800/25 bg-[#fffdf7] p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-amber-900">Absolute User Protection</h2>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            Your sensitive account information, including email, username, and encrypted password credentials, will never be rented, sold, bartered, licensed, or distributed to any third party under any circumstances.
          </p>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            The only exception is when you directly choose and trigger an explicit sharing option yourself, or when required by legal processes.
          </p>
        </article>

        {/* Section 2: Data We Collect */}
        <article className="mt-4 rounded-[24px] border-2 border-amber-800/25 bg-[#fffdf7] p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-amber-900">Information We Collect & Why</h2>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            To make Cozy Deeds work beautifully, we collect minimal data for specific purposes:
          </p>
          <ul className="mt-3 list-disc pl-5 space-y-2 text-amber-900/90 leading-relaxed">
            <li>
              <strong>Account Information:</strong> Your email address and password when you register. This is handled securely through Supabase Auth to verify who you are and save your progress.
            </li>
            <li>
              <strong>Donation Proof Uploads:</strong> When you submit a receipt image, screenshot, or PDF to prove your NGO donation, we temporarily store it in our secure database. These files are reviewed by our platform administrator solely to approve your goodies.
            </li>
            <li>
              <strong>Local Browser Storage:</strong> We use local storage to save your session information so you stay logged in, and to remember your cookie consent preferences.
            </li>
          </ul>
        </article>

        {/* Section 3: GDPR Rights */}
        <article className="mt-4 rounded-[24px] border-2 border-amber-800/25 bg-[#fffdf7] p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-amber-900">For Our Friends in Europe (GDPR)</h2>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            If you reside in the European Economic Area (EEA), you have strong, legally protected rights regarding your personal information:
          </p>
          <ul className="mt-3 list-disc pl-5 space-y-2 text-amber-900/90 leading-relaxed">
            <li><strong>Right to Access:</strong> You can request a copy of all the personal data we store about you.</li>
            <li><strong>Right to Rectification:</strong> You can ask us to correct any incorrect or incomplete information.</li>
            <li><strong>Right to Erasure ("Right to be Forgotten"):</strong> You can request that we delete your account and all associated donation proofs.</li>
            <li><strong>Right to Data Portability:</strong> You can request a copy of your data in a structured, machine-readable format.</li>
            <li><strong>Right to Withdraw Consent:</strong> You can withdraw your consent to data processing at any time.</li>
          </ul>
          <p className="mt-3 text-amber-900/90 leading-relaxed">
            Our lawful bases for processing are: <em>Performance of a Contract</em> (to manage your account) and <em>Consent</em> (when you upload proof files or choose to opt-in).
          </p>
        </article>

        {/* Section 4: California Rights (CCPA) */}
        <article className="mt-4 rounded-[24px] border-2 border-amber-800/25 bg-[#fffdf7] p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-amber-900">For Our Friends in California (CCPA/CPRA)</h2>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            If you are a California resident, the California Consumer Privacy Act grants you specific rights:
          </p>
          <ul className="mt-3 list-disc pl-5 space-y-2 text-amber-900/90 leading-relaxed">
            <li><strong>Right to Know:</strong> You can request information about what personal data we have collected, its sources, and its business purpose over the last 12 months.</li>
            <li><strong>Right to Delete:</strong> You can ask us to delete personal information we have collected from you.</li>
            <li><strong>Right to Correct:</strong> You can request correction of inaccurate personal data we maintain.</li>
            <li><strong>Right to Opt-Out:</strong> We do not sell or share your personal information, so no opt-out is necessary.</li>
            <li><strong>Right to Non-Discrimination:</strong> We will never deny services or charge different prices if you exercise your rights.</li>
          </ul>
        </article>

        {/* Section 5: Exercising Rights */}
        <article className="mt-4 rounded-[24px] border-2 border-amber-800/25 bg-[#fffdf7] p-5 sm:p-6">
          <h2 className="font-serif text-2xl text-amber-900">How to Exercise Your Rights</h2>
          <p className="mt-2 text-amber-900/90 leading-relaxed">
            If you want to view, edit, download, or delete your account and data, simply write a letter to our inbox at:
          </p>
          <div className="mt-3 p-3 bg-amber-50/50 rounded-xl border border-amber-800/15 text-center">
            <a href="mailto:support@cozydeeds.org" className="text-amber-950 font-bold hover:underline">
              support@cozydeeds.org
            </a>
          </div>
          <p className="mt-3 text-amber-900/90 leading-relaxed">
            We will verify your identity before processing any requests and respond within 30 days.
          </p>
        </article>

        <p className="mt-8 text-sm text-amber-800/85">
          If we ever change this promise, we will post the update here in plain human language before it takes effect. Last updated: July 25, 2026.
        </p>
      </section>
    </main>
  );
}
