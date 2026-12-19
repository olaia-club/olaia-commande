import Image from "next/image";
import Link from "next/link";

import { seDeconnecter } from "@/app/admin/actions";
import { Navigation } from "@/components/admin/navigation";

export default function EspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-1">
      <aside className="sticky top-0 flex h-dvh w-60 shrink-0 flex-col border-r border-trait bg-papier/60 px-4 py-6">
        <Link href="/admin" className="px-4">
          <Image src="/brand/olaia-logo-marron.svg" alt="Olaía" width={96} height={48} className="h-9 w-auto" />
        </Link>
        <p className="mt-1 px-4 text-xs font-semibold tracking-wide text-marron-doux uppercase">Back-office</p>
        <div className="mt-8 flex-1">
          <Navigation />
        </div>
        <div className="flex flex-col gap-1 border-t border-trait pt-4">
          <Link href="/borne" target="_blank" className="rounded-xl px-4 py-2 text-sm font-medium hover:bg-sable/70">
            Voir l&apos;appli iPad ↗
          </Link>
          <form action={seDeconnecter}>
            <button type="submit" className="w-full rounded-xl px-4 py-2 text-left text-sm font-medium text-marron-doux hover:bg-sable/70">
              Se déconnecter
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-10 py-10">{children}</main>
    </div>
  );
}
