/**
 * Version web de l'appli, servie par le site Olaía sous /appli (aperçu sur
 * téléphone avant les stores). Exporte avec Expo dans ../public/appli, puis
 * renomme assets/node_modules en assets/modules : Vercel ne publie pas les
 * dossiers node_modules, les polices ne se chargeraient pas.
 */
import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SORTIE = "../public/appli";

rmSync(SORTIE, { recursive: true, force: true });
execSync(`npx expo export --platform web --output-dir ${SORTIE}`, { stdio: "inherit" });

const avant = join(SORTIE, "assets/node_modules");
if (existsSync(avant)) renameSync(avant, join(SORTIE, "assets/modules"));

const fichiers = (dossier) =>
  readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    return statSync(chemin).isDirectory() ? fichiers(chemin) : [chemin];
  });

let remplaces = 0;
for (const f of fichiers(SORTIE).filter((f) => /\.(js|html|css|json)$/.test(f))) {
  const texte = readFileSync(f, "utf8");
  const nouveau = texte.replaceAll("/assets/node_modules/", "/assets/modules/");
  if (nouveau !== texte) {
    writeFileSync(f, nouveau);
    remplaces++;
  }
}
console.log(`Version web prête dans public/appli (${remplaces} fichier(s) corrigé(s)).`);
