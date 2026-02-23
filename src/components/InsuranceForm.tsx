"use client";

import { useState, useEffect, FormEvent } from "react";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { CARRIERS, PLAN_TYPES } from "@/lib/constants";

interface InsurancePlan {
  carrier: string;
  planType: string;
  deductible: number;
  deductibleRemaining: number;
  coinsurance: number;
  oopMax: number;
  oopRemaining: number;
}

export default function InsuranceForm({
  onSaved,
}: {
  onSaved?: () => void;
}) {
  const [form, setForm] = useState<InsurancePlan>({
    carrier: "",
    planType: "",
    deductible: 2000,
    deductibleRemaining: 2000,
    coinsurance: 20,
    oopMax: 8000,
    oopRemaining: 8000,
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    fetch("/api/insurance")
      .then((res) => res.json())
      .then((data) => {
        if (data.plan) {
          setForm(data.plan);
          setSaved(true);
        }
      })
      .finally(() => setFetching(false));
  }, []);

  function updateField(field: string, value: string | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/insurance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save");
        return;
      }

      setSaved(true);
      onSaved?.();
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  if (fetching) {
    return (
      <div className="animate-pulse space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-10 bg-gray-200 rounded" />
        ))}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {saved && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
          Insurance information saved
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Carrier"
          value={form.carrier}
          onChange={(e) => updateField("carrier", e.target.value)}
          options={CARRIERS.map((c) => ({ value: c, label: c }))}
          required
        />

        <Select
          label="Plan Type"
          value={form.planType}
          onChange={(e) => updateField("planType", e.target.value)}
          options={PLAN_TYPES.map((t) => ({ value: t, label: t }))}
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Annual Deductible ($)"
          type="number"
          min={0}
          step={100}
          value={form.deductible}
          onChange={(e) => updateField("deductible", Number(e.target.value))}
          required
        />

        <Input
          label="Deductible Remaining ($)"
          type="number"
          min={0}
          step={100}
          value={form.deductibleRemaining}
          onChange={(e) =>
            updateField("deductibleRemaining", Number(e.target.value))
          }
          required
        />
      </div>

      <Input
        label="Coinsurance (%)"
        type="number"
        min={0}
        max={100}
        value={form.coinsurance}
        onChange={(e) => updateField("coinsurance", Number(e.target.value))}
        required
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Out-of-Pocket Max ($)"
          type="number"
          min={0}
          step={100}
          value={form.oopMax}
          onChange={(e) => updateField("oopMax", Number(e.target.value))}
          required
        />

        <Input
          label="OOP Remaining ($)"
          type="number"
          min={0}
          step={100}
          value={form.oopRemaining}
          onChange={(e) => updateField("oopRemaining", Number(e.target.value))}
          required
        />
      </div>

      <Button type="submit" isLoading={loading} className="w-full">
        {saved ? "Update Insurance Info" : "Save Insurance Info"}
      </Button>
    </form>
  );
}
