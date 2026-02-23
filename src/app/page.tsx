import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 pt-20 pb-16 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
          Know what you&apos;ll pay{" "}
          <span className="text-red-600">before</span> you go
        </h1>
        <p className="mt-6 text-lg text-gray-600 max-w-2xl mx-auto">
          CherryHealth helps PPO-insured Californians estimate out-of-pocket
          costs for medical services across in-network providers. No surprises.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/signup"
            className="inline-flex items-center px-6 py-3 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition-colors"
          >
            Get Started Free
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center px-6 py-3 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white border-y border-gray-200 py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-12">
            How it works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Enter your plan",
                desc: "Input your deductible, coinsurance, and out-of-pocket max from your insurance card.",
              },
              {
                step: "2",
                title: "Pick a service",
                desc: "Choose from common medical services like office visits, MRIs, or surgeries.",
              },
              {
                step: "3",
                title: "Compare costs",
                desc: "See estimated out-of-pocket costs at every in-network provider, sorted by price.",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-10 h-10 bg-red-100 text-red-600 rounded-full flex items-center justify-center font-bold text-lg mx-auto">
                  {item.step}
                </div>
                <h3 className="mt-4 font-semibold text-gray-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-4 py-8 text-center">
        <p className="text-xs text-gray-400">
          CherryHealth is a prototype for educational purposes. Cost estimates
          are illustrative and should not be used for medical or financial
          decisions. Always verify with your insurance provider.
        </p>
      </footer>
    </div>
  );
}
