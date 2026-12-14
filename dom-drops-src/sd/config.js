/* ==========================================================================
   SÖMMERDA DRINKS · Variante von DOM DROPS · Konfiguration
   Alle Werte sind Pilotwerte bzw. Beispieldaten. Adresse, Öffnungszeiten,
   Preise, Sorten und Mengen vor dem Start mit dem Inhaber abgleichen.
   ========================================================================== */
const SD_CONFIG = {
  store: {
    name: 'Sömmerda Drinks',
    city: 'Sömmerda',
    handle: '@soemmerda_drinks',
    /* null = noch nicht verifiziert → keine Route, keine erfundene Adresse */
    address: null,
    /* null = niemand beantwortet Fragen verlässlich → Frageweg bleibt ausgeblendet */
    questionChannel: null,
    /* Beispielzeiten, Minuten ab Mitternacht; Index 0 = Sonntag */
    hours: [null, [600, 1140], [600, 1140], [600, 1140], [600, 1140], [600, 1140], [600, 1080]],
    hoursVerified: false,
    holidays: 'TH'
  },
  pilot: {
    mode: 'reserve',            // 'reserve' = unverbindlich reservieren · 'order' = verbindlich (nur Simulation)
    slotMin: 15, leadMin: 15, slotCap: 3, slotDays: 3,
    autoRejectMin: 20,          // ohne Teamreaktion: ausdrücklich kommunizierte Absage
    staleHours: 12,             // Kontingent älter → keine Sofortzusagen
    maxQty: 5,
    rewards: [[3, 30], [5, 50], [10, 100]],   // Punkte → Cent
    rewardMin: 500,             // anrechenbarer Warenwert ohne Pfand
    oldPercentRule: false,      // alte 10-%-Regel für neue Pilotkonten aus
    guestClaimDays: 14,
    remind: {
      emailFirst: 7, emailLast: 21, emailFactor: 1.25,
      smsFirst: 30, smsLast: 45, smsFactor: 1.5,
      gapAll: 14, gapSms: 45, restockHours: 48,
      hour: 16, windowFrom: 11, windowTo: 18, minPoints: 3
    }
  },
  /* Sortiment für den Pilot: 16 Lebensmittel aus dem DOM-DROPS-Beispielkatalog */
  items: ['sour-ribbons', 'peach-rings', 'berry-clouds', 'blue-raspberry-gummies', 'sour-apple-cubes', 'rainbow-candy',
    'melon-soda', 'lemon-fizz', 'japanese-peach-soda', 'mango-splash', 'korean-strawberry-soda',
    'chili-crunch', 'corn-bites', 'honey-butter-chips', 'flaming-nachos', 'wasabi-crunch'],
  /* höchstens drei feste Tüten · Preis = Summe der Einzelpreise, keine fiktive Ersparnis */
  bundles: [
    { id: 'suess-sauer', name: 'Süß-Sauer-Tüte', sub: 'Zum Probieren', items: ['sour-ribbons', 'peach-rings', 'lemon-fizz'], c: '#FFD1DF' },
    { id: 'scharf', name: 'Scharfe Tüte', sub: 'Für Mutige', items: ['chili-crunch', 'wasabi-crunch', 'melon-soda'], c: '#FFD2C2' },
    { id: 'kino', name: 'Kinoabend', sub: 'Salzig & süß fürs Sofa', items: ['corn-bites', 'honey-butter-chips', 'berry-clouds', 'korean-strawberry-soda'], c: '#E4D4FF' }
  ],
  /* Demo-PINs nur als gesalzener SHA-256-Hash, je Mitarbeiter eigenes Salz. Simulation – kein Schutz für echte Daten.
     In Produktion: persönliches Konto beim Identitätsanbieter mit zweitem Faktor, PIN-Prüfung nur serverseitig. */
  team: {
    lockMin: 3, maxTries: 5, lockSec: 30,
    staff: [
      { id: 'inhaber', name: 'Inhaber', role: 'inhaber', salt: 'sd-demo-7f3a', hash: '71fce944916c66da84c3aca27e8ce0c74a8797cc6caa2746c37c5694251db255' },
      { id: 'kasse', name: 'Kasse', role: 'kasse', salt: 'sd-kasse-91c2', hash: '4066acb99663d33fbfa0413a73ecff868e206a07226cd14cd20fec24f3c87f8d' }
    ]
  }
};
if (typeof module !== 'undefined') module.exports = SD_CONFIG;
