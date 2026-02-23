import { redirect } from "next/navigation";
import { getAuthFromCookie } from "@/lib/auth";
import Card from "@/components/ui/Card";
import InsuranceForm from "@/components/InsuranceForm";
import ServiceSelector from "@/components/ServiceSelector";

export default async function DashboardPage() {
  const auth = await getAuthFromCookie();
  if (!auth) redirect("/login");

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Enter your insurance details, then select a service to estimate costs.
        </p>
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Insurance Information
        </h2>
        <InsuranceForm />
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Find Cost Estimates
        </h2>
        <ServiceSelector />
      </Card>
    </div>
  );
}
