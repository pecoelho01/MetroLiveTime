import type { Metadata } from "next";
import { AdminStatus } from "@/app/admin/status/ui/AdminStatus";
import "@/app/admin/status/page.css";

export const metadata: Metadata = {
  title: "Centro de operações",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminStatusPage() {
  return <div className="admin-page"><AdminStatus /></div>;
}
