// src/lib/text.ts
// Petites fonctions utilitaires sur les textes saisis par l'utilisateur.

/**
 * Normalise un libellé pour pouvoir le comparer :
 * « #Rêve  Lucide » → « reve lucide »
 * - supprime le # initial et les espaces en trop
 * - met en minuscules
 * - retire les accents
 */
export function normalizeLabel(label: string): string {
  return label
    .trim()
    .replace(/^#+/, '')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

/**
 * Transforme « vol, ville , ,nuit » en ['vol', 'ville', 'nuit'] :
 * découpe sur les virgules, retire les éléments vides et les doublons.
 */
export function splitList(input: string): string[] {
  const result: string[] = [];
  const seen = new Set<string>();
  for (const raw of input.split(',')) {
    const label = raw.trim().replace(/^#+/, '');
    const key = normalizeLabel(label);
    if (key && !seen.has(key)) {
      seen.add(key);
      result.push(label);
    }
  }
  return result;
}

/** Affiche une date ISO au format français : « 2 déc. 2026 ». */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Découpe une date ISO en trois morceaux pour la colonne de la frise du Journal :
 * « 2026-12-02 » → { weekday: 'mer.', day: '2', month: 'déc.' }
 */
export function formatDateParts(iso: string): { weekday: string; day: string; month: string } {
  const date = new Date(iso);
  return {
    weekday: date.toLocaleDateString('fr-FR', { weekday: 'short' }),
    day: date.toLocaleDateString('fr-FR', { day: 'numeric' }),
    month: date.toLocaleDateString('fr-FR', { month: 'short' }),
  };
}
