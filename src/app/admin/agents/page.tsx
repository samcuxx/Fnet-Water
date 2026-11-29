"use client";

import React from "react";
import AppLayout from "@/components/layout/AppLayout";
import StatCard from "@/components/common/StatCard";
import Badge from "@/components/ui/badge/Badge";

interface FieldAgent {
  id: string;
  name: string;
  phone: string;
  territory: string;
  activeAccounts: number;
  dispensersDeployed: number;
  monthlyCommission: number;
  status: "ACTIVE" | "ON_LEAVE";
}

const mockAgents: FieldAgent[] = [
  {
    id: "agt_001",
    name: "Kofi Mensah",
    phone: "0245000004",
    territory: "East Legon & Adjiringanor",
    activeAccounts: 48,
    dispensersDeployed: 14,
    monthlyCommission: 720.0,
    status: "ACTIVE",
  },
  {
    id: "agt_002",
    name: "Akosua Frimpong",
    phone: "0201122445",
    territory: "Osu, Cantonments & Ridge",
    activeAccounts: 36,
    dispensersDeployed: 9,
    monthlyCommission: 540.0,
    status: "ACTIVE",
  },
  {
    id: "agt_003",
    name: "Emmanuel Tetteh",
    phone: "0278899001",
    territory: "Spintex Road & Sakumono",
    activeAccounts: 29,
    dispensersDeployed: 7,
    monthlyCommission: 410.0,
    status: "ACTIVE",
  },
];

export default function AdminAgentsPage() {
  return (
    <AppLayout role="ADMIN">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-100 dark:border-gray-800/80">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Field Sales Agents
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Community agents onboarding new residential, shop, and corporate pure water accounts across Ghana.
            </p>
          </div>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Active Field Agents"
            value={`${mockAgents.length} Agents`}
            subtitle="Operational across assigned territories"
            c1="#4299e1"
            c2="#2b6cb0"
            icon={
              <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
              </svg>
            }
          />
          <StatCard
            title="Agent Customer Accounts"
            value={`${mockAgents.reduce((acc, a) => acc + a.activeAccounts, 0)} Accounts`}
            subtitle="Onboarded through field sales"
            c1="#9f7aea"
            c2="#6b46c1"
            valueClassName="text-[#0055a4] dark:text-sky-400"
            icon={
              <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
            }
          />
          <StatCard
            title="Dispensers Deployed"
            value={`${mockAgents.reduce((acc, a) => acc + a.dispensersDeployed, 0)} Units`}
            subtitle="Rent-to-own signed via agents"
            c1="#48bb78"
            c2="#2f855a"
            valueClassName="text-emerald-600 dark:text-emerald-400"
            icon={
              <svg className="w-6 h-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.993.883L4 8v8a2 2 0 001.85 1.995L6 18h8a2 2 0 001.995-1.85L16 16V8a1 1 0 00-.883-.993L15 7h-1V6a4 4 0 00-4-4zm0 2a2 2 0 012 2v1H8V6a2 2 0 012-2z" />
              </svg>
            }
          />
        </div>

        {/* Agents Table */}
        <div className="overflow-hidden rounded-xl border border-gray-100 dark:border-gray-800/80 bg-white dark:bg-gray-900/70 shadow-sm">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 text-gray-500 font-semibold bg-gray-50/50 dark:bg-gray-800/50">
                <th className="py-3 px-4">Agent Name</th>
                <th className="py-3 px-4">Phone Number</th>
                <th className="py-3 px-4">Territory Area</th>
                <th className="py-3 px-4">Onboarded Accounts</th>
                <th className="py-3 px-4">Dispensers Deployed</th>
                <th className="py-3 px-4">Commission (GH₵)</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {mockAgents.map((agt) => (
                <tr key={agt.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                  <td className="py-3 px-4">
                    <span className="font-semibold text-gray-900 dark:text-white block">
                      {agt.name}
                    </span>
                    <span className="text-[11px] font-mono text-gray-400">{agt.id}</span>
                  </td>
                  <td className="py-3 px-4 font-mono text-gray-700 dark:text-gray-300">
                    {agt.phone}
                  </td>
                  <td className="py-3 px-4 text-gray-800 dark:text-gray-200">
                    {agt.territory}
                  </td>
                  <td className="py-3 px-4 font-bold text-gray-900 dark:text-white">
                    {agt.activeAccounts} Accounts
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#0055a4] dark:text-blue-light-400">
                    {agt.dispensersDeployed} Units
                  </td>
                  <td className="py-3 px-4 font-bold text-emerald-600">
                    GH₵ {agt.monthlyCommission.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Badge color="success" size="sm">
                      Active
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
