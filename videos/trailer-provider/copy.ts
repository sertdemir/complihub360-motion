// Sprechertext und Einblendungen des Provider-Trailers. Wörtlich aus dem
// freigegebenen englischen Briefing (Freigabe Fachprüfung 2026-12-18).
// Nichts umformulieren, ohne neue Freigabe.
export const VO = {
  p1: ['The first call doesn’t have to start with ‘Tell me about your business.’', 'It can start with ‘Here’s how I think we can help.’'],
  p2: [
    'A new lead comes in.',
    'No company name. No clear scope.',
    'So you look up what you can, ask for the missing details, and suggest a call.',
    'While you wait, three other leads need your attention.',
  ],
  p3: [
    'In this case, it takes a few working days just to get a time on the calendar.',
    'Then there’s the call, the notes, the quote, and the follow-up.',
    'By the time the quote goes out, seven to ten days can have passed.',
    'And the client may still be comparing offers.',
  ],
  p5: [
    'You arrive ready to explain what you’d take on, how you’d do it, and what it would cost.',
    'That leaves more of the conversation for what matters: earning the client’s trust.',
  ],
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

// Aus dem Briefing wörtlich: die Anfrage-Mail.
export const MAIL = ['Hi, can you help us with', 'compliance in Germany?'] as const;

// Eigene Beschriftungen für P1 bis P3, nicht aus dem Briefing. Brauchen vor dem
// finalen Render die Freigabe. Die Tageszahlen in P3 sind ein Beispielablauf
// innerhalb der im Sprechertext genannten „seven to ten days“.
export const LABEL = {
  p1Soon: 'STARTS IN 1 MIN',
  p1Title: 'Consultation',
  p1Join: 'Join call',
  p2Mail: 'NEW MESSAGE',
  p2Notes: ['Company name?', 'Scope?'],
  p2Reply: 'REPLY',
  p3Head: 'TWO WEEKS · ILLUSTRATIVE CASE',
  p3Steps: [
    [1, 'Reply'],
    [3, 'Times'],
    [4, 'Booked'],
    [6, 'Call'],
    [7, 'Notes'],
    [9, 'Quote'],
  ],
  p3Follow: [10, 'Follow up'],
  p3Notes: 'NOTES',
  p3Quote: 'QUOTE',
} as const;

// P5: die vier Abschnitte des eigenen Angebots stehen so im Briefing.
export const PROPOSAL = ['Recommended services', 'Takeover approach', 'Scope', 'Pricing'] as const;
// P6: Einblendung wörtlich aus dem Briefing. Die Endcard kommt aus src/c360/EndCard.
export const CLOSE = ['Prepare for the client.', 'Spend the call earning their trust.'] as const;
// Eigene Beschriftungen in P5, noch nicht freigegeben.
export const LABEL_P5 = {doc: 'PROPOSAL', reminder: 'Call in 5 min'} as const;
