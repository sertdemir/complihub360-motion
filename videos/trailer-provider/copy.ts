// Sprechertext und Einblendungen des Provider-Trailers. Wörtlich aus dem
// freigegebenen englischen Briefing (Freigabe Fachprüfung 2026-12-18).
// Nichts umformulieren, ohne neue Freigabe.
export const VO = {
  p4: [
    'Now imagine opening your dashboard and seeing the consultation already booked.',
    'You have the time, the Risk Map, and the context the business shared.',
    'You can prepare what you’d recommend and what it would cost before you even join the call.',
  ],
} as const;

// Erfundene Beispieldaten. Die Bezeichnungen im Dashboard sind vor dem
// finalen Render mit dem Produkt abzugleichen (Hinweis im Briefing).
export const MOCK = {
  dashboard: 'Company dashboard',
  label: 'CONSULTATION BOOKED',
  date: 'Thu 14 Jan · 10:30',
  company: 'Brightleaf Goods Ltd.',
  chips: ['German VAT returns', 'Provider handover'],
  riskMap: 'RISK MAP',
  rows: [
    ['Priority 1', 'VAT returns', 'Germany · monthly'],
    ['Priority 2', 'OSS registration', 'EU'],
    ['Priority 2', 'Packaging (EPR)', 'Germany'],
    ['Priority 3', 'Record keeping', 'Germany'],
  ],
  sharedLabel: 'SHARED',
  shared: [
    ['Sells in', 'DE · AT · NL'],
    ['Current provider', 'handing over'],
    ['Returns', 'monthly'],
  ],
  notes: ['Scope', 'Pricing', 'Handover'],
} as const;
