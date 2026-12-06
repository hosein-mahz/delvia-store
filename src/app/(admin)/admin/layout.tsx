import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "مدیریت | دلویا", template: "%s | مدیریت دلویا" },
  robots: { index: false, follow: false },
};

// The parent (admin) route-group layout owns the isolated AdminShell.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
