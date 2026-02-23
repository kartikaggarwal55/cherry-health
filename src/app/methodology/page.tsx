import Link from "next/link";

export const metadata = {
  title: "How Prices Are Estimated - CherryHealth",
  description:
    "Learn how CherryHealth estimates healthcare costs using Medicare fee schedules and facility-type multipliers.",
};

export default function MethodologyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link
        href="/dashboard"
        className="text-sm text-red-600 hover:text-red-700 font-medium"
      >
        &larr; Back to Dashboard
      </Link>

      <h1 className="text-3xl font-bold text-gray-900 mt-6">
        How We Estimate Prices
      </h1>
      <p className="mt-2 text-gray-500 text-sm">
        Transparency into our methodology and data sources.
      </p>

      {/* Section 1 */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-gray-900">
          Medicare Fee Schedule Benchmarking
        </h2>
        <p className="mt-2 text-gray-600 text-sm leading-relaxed">
          We use the <strong>Medicare Physician Fee Schedule (MPFS)</strong> as
          our pricing baseline. Medicare publishes exact payment amounts for
          every CPT code, updated annually. Since commercial insurance rates are
          commonly expressed as a percentage of Medicare, this gives us a
          reliable starting point.
        </p>
        <p className="mt-2 text-gray-600 text-sm leading-relaxed">
          For each procedure, our estimate is calculated as:
        </p>
        <div className="mt-3 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 font-mono text-sm text-gray-700">
          Estimated rate = Medicare rate &times; facility-type multiplier
        </div>
      </section>

      {/* Section 2 */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-gray-900">
          Why This Works
        </h2>
        <p className="mt-2 text-gray-600 text-sm leading-relaxed">
          Research consistently shows that commercial insurance rates are
          <strong> 150&ndash;300% of Medicare</strong> rates. A 2020 RAND
          Corporation study found that, on average, hospitals charge private
          insurers 247% of what Medicare pays. The exact multiplier depends on
          the facility type, geographic region, and payer.
        </p>
      </section>

      {/* Section 3 */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-gray-900">
          Facility-Type Multipliers
        </h2>
        <p className="mt-2 text-gray-600 text-sm leading-relaxed">
          Different types of facilities negotiate different rates with insurers.
          Academic medical centers and large hospital systems command higher
          rates than ambulatory surgery centers or independent clinics.
        </p>
        <div className="mt-4 overflow-hidden border border-gray-200 rounded-lg">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-2.5 font-semibold text-gray-700">
                  Facility Type
                </th>
                <th className="text-left px-4 py-2.5 font-semibold text-gray-700">
                  Multiplier Range
                </th>
                <th className="text-left px-4 py-2.5 font-semibold text-gray-700">
                  % of Medicare
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="px-4 py-2.5 text-gray-700">Hospital (general/academic)</td>
                <td className="px-4 py-2.5 text-gray-600">2.0&ndash;3.0&times;</td>
                <td className="px-4 py-2.5 text-gray-600">200&ndash;300%</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 text-gray-700">Ambulatory Surgery Center</td>
                <td className="px-4 py-2.5 text-gray-600">1.5&ndash;2.0&times;</td>
                <td className="px-4 py-2.5 text-gray-600">150&ndash;200%</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 text-gray-700">Outpatient / Imaging Center</td>
                <td className="px-4 py-2.5 text-gray-600">1.3&ndash;1.8&times;</td>
                <td className="px-4 py-2.5 text-gray-600">130&ndash;180%</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 text-gray-700">Urgent Care</td>
                <td className="px-4 py-2.5 text-gray-600">1.3&ndash;1.8&times;</td>
                <td className="px-4 py-2.5 text-gray-600">130&ndash;180%</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 text-gray-700">Primary Care / Specialty Clinic</td>
                <td className="px-4 py-2.5 text-gray-600">1.2&ndash;1.5&times;</td>
                <td className="px-4 py-2.5 text-gray-600">120&ndash;150%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 4 */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-gray-900">Limitations</h2>
        <ul className="mt-3 space-y-2 text-sm text-gray-600">
          <li className="flex gap-2">
            <span className="text-red-400 mt-0.5">&#9679;</span>
            <span>
              These are <strong>estimates</strong>, not actual negotiated rates.
              Your insurer&apos;s specific contract with each provider may differ.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-red-400 mt-0.5">&#9679;</span>
            <span>
              We use national Medicare rates. Geographic adjustments (GPCI) are
              not yet applied, though California rates are typically close to
              national averages.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-red-400 mt-0.5">&#9679;</span>
            <span>
              The multiplier is based on facility type, not the specific
              provider&apos;s contract. A small community hospital and a large
              academic hospital both use the &ldquo;Hospital&rdquo; range.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-red-400 mt-0.5">&#9679;</span>
            <span>
              Actual charges may include additional facility fees, anesthesia,
              pathology, or other services not captured in a single CPT code.
            </span>
          </li>
        </ul>
      </section>

      {/* Section 5 */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-gray-900">
          Companies Doing This Better
        </h2>
        <p className="mt-2 text-gray-600 text-sm leading-relaxed">
          Several companies have access to actual negotiated rates or large
          claims databases, producing more precise estimates:
        </p>
        <div className="mt-4 space-y-3">
          {[
            {
              name: "Turquoise Health",
              url: "https://turquoise.health",
              desc: "Parses actual hospital & insurer Machine-Readable Files (MRFs) mandated by CMS. Shows real negotiated rates.",
            },
            {
              name: "FAIR Health",
              url: "https://fairhealthconsumer.org",
              desc: "Aggregates 57B+ commercial claims records. The gold standard for out-of-network cost benchmarks.",
            },
            {
              name: "Healthcare Bluebook",
              url: "https://healthcarebluebook.com",
              desc: "Uses a nationwide claims database to calculate a \"Fair Price\" for each procedure. Often offered through employers.",
            },
            {
              name: "Serif Health",
              url: "https://serifhealth.com",
              desc: "Processes 200+ payer MRFs monthly (275B rows/month) to show real contracted rates.",
            },
            {
              name: "MDsave",
              url: "https://mdsave.com",
              desc: "Marketplace where providers set bundled cash prices directly. Actual prices, not estimates.",
            },
          ].map((company) => (
            <div
              key={company.name}
              className="border border-gray-200 rounded-lg px-4 py-3"
            >
              <a
                href={company.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-red-600 hover:text-red-700"
              >
                {company.name} &rarr;
              </a>
              <p className="text-xs text-gray-500 mt-1">{company.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 6 */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-gray-900">
          Quality Data Source
        </h2>
        <p className="mt-2 text-gray-600 text-sm leading-relaxed">
          Hospital quality ratings come from the{" "}
          <strong>CMS Hospital Compare</strong> program, which publishes
          hospital performance data including overall star ratings, mortality,
          safety of care, readmission rates, and patient experience measures.
          This data is updated quarterly.
        </p>
        <p className="mt-2 text-gray-600 text-sm leading-relaxed">
          We fetch this data from the CMS Provider Data API (dataset{" "}
          <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">
            xubh-q36u
          </code>
          ) and match it to our provider database using facility name and city.
        </p>
      </section>

      {/* Section 7 */}
      <section className="mt-10 pb-12">
        <h2 className="text-xl font-semibold text-gray-900">
          CMS Data Sources
        </h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <a
              href="https://data.cms.gov/provider-data/dataset/xubh-q36u"
              target="_blank"
              rel="noopener noreferrer"
              className="text-red-600 hover:text-red-700 underline"
            >
              Hospital General Information
            </a>
            <span className="text-gray-500">
              {" "}&mdash; Ratings, ownership, emergency services, quality measures
            </span>
          </li>
          <li>
            <a
              href="https://www.cms.gov/medicare/payment/fee-schedules/physician"
              target="_blank"
              rel="noopener noreferrer"
              className="text-red-600 hover:text-red-700 underline"
            >
              Medicare Physician Fee Schedule (MPFS)
            </a>
            <span className="text-gray-500">
              {" "}&mdash; Payment rates by CPT code (2025 conversion factor: $32.35)
            </span>
          </li>
          <li>
            <a
              href="https://www.rand.org/health-care/projects/hospital-pricing.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-red-600 hover:text-red-700 underline"
            >
              RAND Hospital Price Transparency Study
            </a>
            <span className="text-gray-500">
              {" "}&mdash; Research on commercial-to-Medicare price ratios
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}
