/**
 * SEASONAL (New Year) — one switch drives the festive touches:
 *   • the big ambient fireworks layer behind every page
 *   • the hero wordmark: "AFRISH PETALS" becomes "HAPPY NEW / YEAR 2027"
 *   • the label + destination of the floating action button (bottom-right)
 *
 * After the holidays set `enabled: false`: the hero returns to AFRISH PETALS,
 * the fireworks stop, and the button returns to "View full menu". Nothing else
 * to undo. (The two hero lines are kept short so they stay big and readable.)
 */
export const newYear = {
  enabled: true,
  hero: { a: 'HAPPY NEW', b: 'YEAR 2027', aria: 'Happy New Year 2027' },
  cta: { label: 'Book for New Year Eve', to: '/book' },
}
