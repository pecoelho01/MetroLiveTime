import type { Metadata } from "next";
import { AdminStatus } from "@/features/admin-status/AdminStatus";
import "@/styles/admin.css";

export const metadata: Metadata = {
  title: "Estado da API",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminStatusPage() {
  return <div className="admin-page"><AdminStatus /></div>;
}
