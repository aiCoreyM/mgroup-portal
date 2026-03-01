"use client";
import dynamic from "next/dynamic";

const ExecutiveDashboardContent = dynamic(
  () => import("./ExecutiveDashboardContent"),
  { ssr: false }
);

export default function ExecutiveDashboard() {
  return <ExecutiveDashboardContent />;
}
