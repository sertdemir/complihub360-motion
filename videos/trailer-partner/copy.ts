// Texte des Partner-Trailers. Wörtlich aus dem freigegebenen englischen
// Briefing (Freigabe Fachprüfung 2026-12-18). Nichts umformulieren, ohne neue
// Freigabe. Land und Compliance-Leistung bleiben laut Briefing unbenannt.
export const TEXT = {
  question: ['How do we know what we need,', 'and who can help us?'],
  t4Super: 'One link gives your clients a place to start, even when they don’t know what compliance support they need.',
  t5: [
    ['Help your clients find the right', 'compliance support.'],
    ['Stay focused on the work', 'they hired you to do.'],
  ],
  t5Cta: 'Partner with CompliHub360.',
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

// Eigene Beschriftungen in T4, noch nicht freigegeben. Die beiden Stufen der
// Risk Map folgen dem Briefing („what needs attention and what still needs
// checking“); Land und Leistung bleiben unbenannt, deshalb nur Platzhalterzeilen.
export const LABEL_T4 = {
  link: 'CompliHub360 link',
  riskMap: 'RISK MAP',
  levels: ['Needs attention', 'Needs attention', 'Still to check'],
  provider: 'VERIFIED PROVIDER',
  book: 'Book',
} as const;
