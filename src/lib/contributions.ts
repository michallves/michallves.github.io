"use client";

import { useEffect, useState } from "react";

export type ContributionDay = [count: number, level: number] | null;

export type ContributionYear = {
  year: number;
  total: number;
  weeks: ContributionDay[][];
};

export type ContributionData = {
  updatedAt: string;
  login: string;
  total: number;
  years: ContributionYear[];
};

export function useContributions() {
  const [data, setData] = useState<ContributionData | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/data/github-contributions.json")
      .then((response) => (response.ok ? response.json() : null))
      .then((json: ContributionData | null) => {
        if (active && json && Array.isArray(json.years) && json.years.length > 0) setData(json);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return data;
}
