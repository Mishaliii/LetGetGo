import React from "react";
import { PlanClient } from "./plan-client";

interface PlanPageProps {
  searchParams: Promise<{
    destination?: string;
    start?: string;
    budget?: string;
  }>;
}

export const metadata = {
  title: "Trip with AI Planner | LetGetGo Kerala",
  description:
    "AI-planned Kerala itineraries grounded in verified pilot destinations, transparent transfer pricing, and curated local stays."
};

export default async function PlanPage({ searchParams }: PlanPageProps) {
  const params = await searchParams;

  return (
    <PlanClient
      initialDestination={params.destination}
      initialStart={params.start}
      initialBudget={params.budget}
    />
  );
}
