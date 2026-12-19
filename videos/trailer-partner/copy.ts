// Texte des Partner-Trailers. Wörtlich aus dem freigegebenen englischen
// Briefing (Freigabe Fachprüfung 2026-12-18). Nichts umformulieren, ohne neue
// Freigabe. Land und Compliance-Leistung bleiben laut Briefing unbenannt.
export const TEXT = {
  t2Draft: 'Can you help with this?',
  t3Message: ['They can help with part of it.', 'What should we do about the rest?'],
  t3Super: 'A quick introduction turns into hours of work your team never planned for.',
} as const;

// Beschriftungen im Bild, die nicht aus dem Briefing stammen. Sie benennen nur,
// was das Briefing als Handlung beschreibt, und sind vor dem finalen Render
// freizugeben.
export const LABEL = {
  project: 'CLIENT PROJECT',
  draft: 'DRAFT',
  later: 'DAYS LATER',
  loop: ['Introduce', 'Reply', 'Forward', 'Search again'],
} as const;
