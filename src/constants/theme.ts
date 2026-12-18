/**
 * Couleurs de l'application en mode clair et en mode sombre.
 * Palette « bleu nuit / turquoise » issue de la maquette (docs/maquette/).
 *
 * Les 6 premiers noms viennent du starter Expo et sont conservés pour ne rien
 * casser dans les écrans existants ; les suivants sont les rôles ajoutés par la maquette.
 */

export const Colors = {
  light: {
    text: '#12292E',
    background: '#F2F7F9',
    backgroundElement: '#FFFFFF', // cartes et champs
    backgroundSelected: '#DCEEEE', // élément pressé ou sélectionné
    textSecondary: '#4F6B70',
    error: '#C62828',
    onError: '#FFFFFF', // texte posé sur un fond d'erreur (bouton Supprimer)
    accent: '#1E6B73', // bouton principal, onglet actif, type de rêve
    onAccent: '#FFFFFF', // texte posé sur l'accent
    border: '#CFE2E3', // bordures fines des cartes
    chipBackground: '#DCEEEE', // fond des puces de tags
    chipText: '#1E5A61',
    dotOff: '#BFD3D5', // point de clarté éteint
  },
  dark: {
    text: '#EAF3FB',
    background: '#070E15',
    backgroundElement: '#162A3D',
    backgroundSelected: '#1E3A52',
    textSecondary: '#9DB4C9',
    error: '#FF6B6B',
    onError: '#1A0B0B',
    accent: '#36B386',
    onAccent: '#0E1B2A',
    border: '#223F58',
    chipBackground: '#1E3A52',
    chipText: '#C4E9F7',
    dotOff: '#2E5069',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
