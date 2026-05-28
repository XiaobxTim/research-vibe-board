"use client";

import { useEffect, useState } from "react";
import { useResearchStore } from "@/lib/store";
import { HeroInput } from "@/components/HeroInput";
import { ResearchBoard } from "@/components/ResearchBoard";
import { ProviderSetup } from "@/components/ProviderSetup";
import { getProviderConfig, hasValidProviderConfig } from "@/lib/providerConfig";

export default function Home() {
  const tree = useResearchStore((s) => s.tree);
  const hydrate = useResearchStore((s) => s.hydrate);
  const [configured, setConfigured] = useState(() => {
    const config = getProviderConfig();
    return !!(config && hasValidProviderConfig(config));
  });

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const handleConfigured = () => setConfigured(true);
  const handleResetProvider = () => setConfigured(false);

  if (!configured) {
    return <ProviderSetup onConfigured={handleConfigured} />;
  }

  if (tree) {
    return <ResearchBoard onResetProvider={handleResetProvider} />;
  }

  return <HeroInput onResetProvider={handleResetProvider} />;
}
