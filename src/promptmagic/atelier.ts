/**
 * atelier.ts — Les 1 440 idées de l'Atelier d'idées Alphabette, chargées à la demande
 * depuis public/atelier-idees.json (régénéré par `node scripts/sync-atelier.mjs`).
 * Chaque idée est convertie en IdeeHumaine pour réutiliser tout l'atelier existant.
 */
import type { IdeeHumaine } from './data';

export interface IdeeAtelier {
  n: number;
  a: number;
  u: string;
  g: number;
  t: string;
  q: string;
  i: string;
  o: string;
  p: string;
}

export interface DonneesAtelier {
  total: number;
  groupes: Record<string, string>;
  idees: IdeeAtelier[];
}

export const UNIVERS: { id: string; nom: string; emoji: string }[] = [
  { id: 'd', nom: 'Applis qui devinent', emoji: '🔮' },
  { id: 'q', nom: 'Quotidien', emoji: '🏠' },
  { id: 'i', nom: 'Informatique', emoji: '💻' },
  { id: 'b', nom: 'Bien-être', emoji: '🧘' },
  { id: 'r', nom: 'Bricolage', emoji: '🔧' },
  { id: 's', nom: 'Sport', emoji: '🏃' },
  { id: 'c', nom: 'Création & arts', emoji: '🎨' },
  { id: 'f', nom: 'Famille & école', emoji: '👨‍👩‍👧' },
  { id: 'j', nom: 'Jeux & soirées', emoji: '🎲' },
  { id: 'v', nom: 'Voyages', emoji: '🧭' },
  { id: 'x', nom: 'Culture & sciences', emoji: '🔬' },
  { id: 'e', nom: 'Écologie & citoyenneté', emoji: '🌱' },
];

let enCours: Promise<DonneesAtelier> | null = null;

/** Charge (une seule fois) les 1 440 idées. */
export function chargerAtelier(): Promise<DonneesAtelier> {
  if (!enCours) {
    enCours = fetch(new URL('atelier-idees.json', document.baseURI).href)
      .then((r) => {
        if (!r.ok) throw new Error(`Atelier indisponible (${r.status})`);
        return r.json() as Promise<DonneesAtelier>;
      })
      .catch((e) => {
        enCours = null;
        throw e;
      });
  }
  return enCours;
}

/** Même gabarit de prompt que « Copier le prompt » dans l'Atelier d'idées. */
export function promptAtelier(c: IdeeAtelier): string {
  const tete =
    'SESSION ALPHABETTE — nouvelle application\n' +
    'Lis BRIEFING-ALPHABETTE.md (sinon AGENTS.md) avant de coder.\n\n' +
    (c.u !== 'd'
      ? 'PRINCIPE DIRECTEUR : utile tout de suite, sobre et privé par défaut.\n' +
        'Traitement local dans le navigateur dès que possible. Un geste simple = un résultat clair.\n' +
        'Données sur l’appareil (stockage local), sans compte, sans pub, sans traceur.\n\n'
      : 'PRINCIPE DIRECTEUR : zéro effort. L’utilisateur ne décrit rien et ne cherche rien.\n' +
        'Il donne un signal déjà présent (photo, voix, geste, position, historique)\n' +
        'et l’application lui rend une réponse unique, prête à l’emploi.\n\n') +
    (c.u === 'b'
      ? 'ÉTHIQUE BIEN-ÊTRE : ton bienveillant et non culpabilisant, données 100 % privées, et rappel sobre\n' +
        'qu’un outil de bien-être ne remplace pas un suivi médical ou psychologique.\n\n'
      : '') +
    (c.u === 'r'
      ? 'SÉCURITÉ CHANTIER : afficher les réflexes vitaux du métier (couper le disjoncteur, fermer la vanne,\n' +
        'EPI) ; ne jamais toucher au gaz, à l’amiante ou aux murs porteurs sans professionnel.\n\n'
      : '') +
    (c.u === 'f'
      ? 'ÉTHIQUE ENFANT & ÉCOLE : zéro publicité, zéro pistage de mineurs, aucune mécanique addictive,\n' +
        'données 100 % locales, pédagogie active plutôt que réponse brute.\n\n'
      : '');
  return (
    tete +
    `APPLICATION : « ${c.t} »\n` +
    `Question posée à l'utilisateur : « ${c.q} »\n` +
    `Entrée (zéro effort) : ${c.i}\n` +
    `Sortie (une seule) : ${c.o}\n\n` +
    `PROMPT DE L'IDÉE\n${c.p}\n\n` +
    'MVP ATTENDU\n' +
    `- 1 écran d'entrée qui accepte : ${c.i}\n` +
    `- 1 écran de résultat : ${c.o}, avec un bouton d'action concret\n\n` +
    'CONTRAINTES\n- Mobile-first, accessibilité WCAG AAA, zéro pub, zéro compte, zéro traceur\n' +
    '- IA : clé de l’utilisateur (BYOK) avec repli local si aucune clé\n' +
    '- Livrer : build sans erreur et un aperçu réel (capture mobile + bureau)'
  );
}

/** Convertit une idée de l'Atelier en idée Prompt Magic (3 prompts prêts). */
export function versIdeeHumaine(c: IdeeAtelier, groupes: Record<string, string>): IdeeHumaine {
  const univers = UNIVERS.find((u) => u.id === c.u);
  const complet = promptAtelier(c);
  return {
    id: 100000 + c.n,
    titre: c.t,
    domaine: univers?.nom ?? 'Atelier',
    emoji: univers?.emoji ?? '💡',
    impact: 0,
    probleme: c.q,
    publicCible: groupes[String(c.g)] ?? 'Tout public',
    fonctions: [`Entrée : ${c.i}`, `Sortie : ${c.o}`],
    prompts: { court: c.p, standard: complet, detaille: complet },
  };
}
