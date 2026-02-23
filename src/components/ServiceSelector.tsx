"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";

interface Service {
  id: string;
  name: string;
  cptCode: string;
}

export default function ServiceSelector() {
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/services")
      .then((res) => res.json())
      .then((data) => setServices(data.services || []))
      .finally(() => setLoading(false));
  }, []);

  function handleEstimate() {
    if (!selected) return;
    router.push(`/results?cptCode=${selected}`);
  }

  if (loading) {
    return <div className="h-10 bg-gray-200 rounded animate-pulse" />;
  }

  return (
    <div className="space-y-4">
      <Select
        label="Select a medical service"
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
        options={services.map((s) => ({
          value: s.cptCode,
          label: `${s.name} (CPT ${s.cptCode})`,
        }))}
      />

      <Button
        onClick={handleEstimate}
        disabled={!selected}
        className="w-full"
      >
        Get Cost Estimates
      </Button>
    </div>
  );
}
