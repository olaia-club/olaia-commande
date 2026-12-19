import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Olaía · Back-office",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="flex min-h-dvh flex-1 flex-col bg-creme">{children}</div>;
}
