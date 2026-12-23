import Image from "next/image";
import { Suspense } from "react";

import { FormulaireConnexion } from "@/components/admin/formulaire-connexion";
import { supabasePublicEnv } from "@/lib/supabase/env";

export default function PageConnexion() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <Image src="/brand/olaia-logo-marron.svg" alt="Olaía" width={120} height={60} priority className="h-11 w-auto" />
        <h1 className="mt-8 font-serif text-4xl">Back-office</h1>
        <p className="mt-2 mb-8 text-[15px] text-marron-doux">Réservé à l&apos;équipe Olaía.</p>
        <Suspense>
          <FormulaireConnexion configure={supabasePublicEnv() !== null} />
        </Suspense>
      </div>
    </main>
  );
}
