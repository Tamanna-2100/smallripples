export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <section className="sketch-card notebook-panel p-6 sm:p-8">
        <h1 className="font-serif text-4xl text-amber-900">Privacy Diary Promise</h1>
        <p className="mt-3 text-amber-900/90">
          This page is our friendly community contract. We protect your data with the same care we ask you to show while supporting nonprofits.
        </p>

        <article className="mt-6 rounded-[24px] border-2 border-amber-800/25 bg-[#fffdf7] p-4 sm:p-5">
          <h2 className="font-serif text-2xl text-amber-900">Absolute User Protection</h2>
          <p className="mt-2 text-amber-900/90">
            Your sensitive account information, including email, phone number, and encrypted password credentials, will never be rented, sold, bartered, licensed, or distributed to any third party under any circumstances.
          </p>
          <p className="mt-2 text-amber-900/90">
            The only exception is when you directly choose and trigger an explicit sharing option yourself.
          </p>
        </article>

        <article className="mt-4 rounded-[24px] border-2 border-amber-800/25 bg-[#fffdf7] p-4 sm:p-5">
          <h2 className="font-serif text-2xl text-amber-900">Data Boundaries</h2>
          <p className="mt-2 text-amber-900/90">
            Your credentials remain inside secure database architecture strictly for authenticating your account, validating monthly donation history proof, and sending approved digital rewards.
          </p>
          <p className="mt-2 text-amber-900/90">
            Proof uploads are reviewed by the designated master account for approval. Only after approval is your reward marked ready for dispatch.
          </p>
        </article>

        <p className="mt-6 text-sm text-amber-800/85">
          If we ever change this promise, we will post the update here in plain human language before it takes effect.
        </p>
      </section>
    </main>
  );
}
