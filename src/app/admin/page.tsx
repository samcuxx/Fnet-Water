"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import type { ApexOptions } from "apexcharts";
import AppLayout from "@/components/layout/AppLayout";
import EcommerceMetrics from "@/components/ecommerce/EcommerceMetrics";
import RecentOrders from "@/components/ecommerce/RecentOrders";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

const TEMPLATE_COLORS = ["#3182CE", "#38A169", "#D69E2E", "#E53E3E", "#805AD5", "#DD6B20", "#319795"];

export default function AdminDashboardPage() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";
  const labelColor = isDark ? "#9CA3AF" : "#4a5568";
  const gridColor = isDark ? "#1F2937" : "#e2e8f0";

  // 1. Donut / Pie Chart: Revenue by Water Category (matches frontend PieChart)
  const pieOptions: ApexOptions = {
    chart: {
      type: "donut",
      fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
      toolbar: { show: false },
    },
    labels: ["19L Refill Bottles", "Smart Dispensers", "24-Pack Cases", "Commercial Bulk", "Accessories"],
    colors: TEMPLATE_COLORS,
    stroke: {
      colors: [isDark ? "#111827" : "#ffffff"],
      width: 2,
    },
    plotOptions: {
      pie: {
        donut: {
          size: "48%",
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val: number) => `${val.toFixed(0)}%`,
    },
    legend: {
      position: "bottom",
      labels: { colors: labelColor },
    },
    tooltip: {
      y: {
        formatter: (val: number) => `GH₵ ${val.toLocaleString()}.00`,
      },
    },
  };
  const pieSeries = [58400, 28900, 14200, 8100, 3700];

  // 2. Bar Chart: Refill Revenue vs Dispenser Sales by Month (matches frontend BarChart)
  const barOptions: ApexOptions = {
    chart: {
      type: "bar",
      fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
      toolbar: { show: false },
    },
    colors: ["#3182CE", "#ED8936"],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "48%",
        borderRadius: 6,
        borderRadiusApplication: "end",
      },
    },
    dataLabels: { enabled: false },
    grid: {
      borderColor: gridColor,
      strokeDashArray: 3,
    },
    xaxis: {
      categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"],
      labels: { style: { colors: labelColor } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        style: { colors: labelColor },
        formatter: (val: number) => `GH₵${val}`,
      },
    },
    legend: {
      position: "bottom",
      labels: { colors: labelColor },
    },
    tooltip: {
      y: {
        formatter: (val: number) => `GH₵ ${val.toLocaleString()}.00`,
      },
    },
  };
  const barSeries = [
    {
      name: "Refill Revenue",
      data: [42000, 48000, 51000, 56000, 61000, 59000, 66000, 71000, 68000, 75000, 82400],
    },
    {
      name: "Dispenser Sales",
      data: [18000, 21000, 19500, 24000, 22500, 26000, 27500, 29000, 25500, 28000, 30900],
    },
  ];

  // 3. Area + Glowing Line Chart: Net Revenue Trend (matches frontend AreaChart)
  const areaOptions: ApexOptions = {
    chart: {
      type: "area",
      fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
      toolbar: { show: false },
      dropShadow: {
        enabled: true,
        top: 5,
        left: 2,
        blur: 4,
        color: "#d69e2e",
        opacity: 0.25,
      },
    },
    colors: ["#d69e2e"],
    stroke: {
      curve: "smooth",
      width: 3,
    },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.55,
        opacityTo: 0.05,
        colorStops: [
          { offset: 0, color: "#f6e05e", opacity: 0.65 },
          { offset: 100, color: "#d69e2e", opacity: 0.05 },
        ],
      },
    },
    markers: {
      size: 4,
      colors: ["#d69e2e"],
      strokeColors: "#ffffff",
      strokeWidth: 2,
      hover: { size: 6 },
    },
    dataLabels: { enabled: false },
    grid: {
      borderColor: gridColor,
      strokeDashArray: 3,
    },
    xaxis: {
      categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"],
      labels: { style: { colors: labelColor } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        style: { colors: labelColor },
        formatter: (val: number) => `GH₵${val}`,
      },
    },
    legend: {
      position: "bottom",
      labels: { colors: labelColor },
    },
    tooltip: {
      y: {
        formatter: (val: number) => `GH₵ ${val.toLocaleString()}.00`,
      },
    },
  };
  const areaSeries = [
    {
      name: "Net Revenue",
      data: [60000, 69000, 70500, 80000, 83500, 85000, 93500, 100000, 93500, 103000, 113300],
    },
  ];

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-6">
        {/* Centered Header matching frontend/src/pages/Dashboard.tsx */}
        <div className="flex flex-col items-center text-center gap-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              FNet Water Hub
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Welcome back. Here&apos;s your water supply &amp; dispenser overview.
            </p>
          </div>
        </div>

        {/* 4-Column KPI Grid with 3D Icons */}
        <EcommerceMetrics />

        {/* Stacked Full-Width Chart Cards matching frontend/src/pages/Dashboard.tsx */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Revenue by Water Category
            </h3>
            <Chart options={pieOptions} series={pieSeries} type="donut" height={300} />
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Refill Revenue vs Dispenser Sales by Month
            </h3>
            <Chart options={barOptions} series={barSeries} type="bar" height={300} />
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Net Revenue Trend
            </h3>
            <Chart options={areaOptions} series={areaSeries} type="area" height={300} />
          </div>
        </div>

        {/* Recent Orders Table */}
        <RecentOrders />
      </div>
    </AppLayout>
  );
}
