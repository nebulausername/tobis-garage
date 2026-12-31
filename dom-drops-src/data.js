/* ==========================================================================
   4 · PRODUCT DATA · Beispieldaten (Sortiment, Preise und Bestand sind Demo-Werte)
   ========================================================================== */
/* §105 · Produkte mit Beispielfoto (/app-icons/p/<id>-s|m|l.webp, 256/512/860 px). Erzeugte Bilder, keine echten Waren – in der App als „Beispielbild“
   gekennzeichnet. Lädt der Inhaber ein eigenes Foto hoch, gewinnt immer seines. */
const PHOTOS = ['sour-ribbons', 'peach-rings', 'blue-raspberry-gummies', 'melon-soda', 'korean-strawberry-soda', 'japanese-peach-soda', 'bbq-monster-chips'];
const CATALOG = (() => {
  const P = (id, name, category, country, description, priceInCents, weight, flavor, color, illustration, stock, isNew, isFeatured, tags) =>
    ({ id, name, category, country, description, priceInCents, depositInCents: category === 'drinks' ? 25 : 0, weight, flavor, color, illustration, stock, isNew, isFeatured, tags, active: true, photo: PHOTOS.includes(id) });
  const pouch = (c1, c2, gum, g, motif, label, extra) => Object.assign({ type: 'pouch', c1, c2, gum, g, motif, label }, extra || {});
  const can = (c1, c2, motif, label, extra) => Object.assign({ type: 'can', c1, c2, motif, label }, extra || {});
  const bag = (c1, c2, motif, label, extra) => Object.assign({ type: 'bag', c1, c2, motif, label }, extra || {});
  return [
    // CANDY
    P('sour-ribbons', 'Sour Ribbons', 'candy', 'USA', 'Lange Fruchtgummi-Bänder mit saurem Zuckermantel – Erdbeere trifft grünen Apfel.', 349, '142 g', 'Sauer · Erdbeere & Apfel', '#FFF0A6', pouch('#3DDC97', '#FFDC45', 'ribbons', ['#FF4D6D', '#FFDC45', '#FFFFFF'], 'strawberry', ['SOUR', 'RIBBONS']), 24, false, true, ['sour', 'fruity']),
    P('peach-rings', 'Peach Rings', 'candy', 'USA', 'Weiche Pfirsich-Ringe mit feinem Zuckerkristall-Mantel. Ein Klassiker der amerikanischen Candy-Kultur.', 279, '127 g', 'Süß · Pfirsich', '#FFDFCB', pouch('#FF8A5B', '#FFD6A5', 'rings', ['#FF9E5E', '#FFD45C'], 'peach', ['PEACH', 'RINGS'], { win: '#FFF1E6' }), 30, false, true, ['sweet', 'fruity']),
    P('berry-clouds', 'Berry Clouds', 'candy', 'Japan', 'Luftige Schaumzucker-Wolken mit Beerenaroma – leicht, fluffig, unverschämt weich.', 359, '100 g', 'Süß · Beerenmix', '#ECDDFF', pouch('#B69CFF', '#FFFFFF', 'clouds', ['#FFC4E1', '#D9CCFF', '#FFFFFF'], 'raspberry', ['BERRY', 'CLOUDS'], { win: '#F6EEFF' }), 16, true, false, ['sweet', 'fruity']),
    P('watermelon-bites', 'Watermelon Bites', 'candy', 'USA', 'Fruchtgummi-Happen in Wassermelonen-Optik mit grüner Rinde.', 299, '150 g', 'Fruchtig · Wassermelone', '#D8F6E2', pouch('#2FBF71', '#FF5D73', 'bites', ['#FF5D73', '#2FBF71'], 'watermelon', ['MELON', 'BITES'], { ink: '#FFFFFF' }), 22, false, false, ['fruity', 'sweet']),
    P('blue-raspberry-gummies', 'Blue Raspberry Gummies', 'candy', 'USA', 'Blaue Himbeer-Gummis mit leichter Säure – knallige Farbe, weicher Biss.', 399, '160 g', 'Sauer-süß · Blaue Himbeere', '#D7E5FF', pouch('#2F5BFF', '#7CC4FF', 'bears', ['#2F7BFF', '#7CC4FF', '#5A8CFF'], 'blueberry', ['BLUE RAZZ', 'GUMMIES'], { ink: '#FFFFFF', win: '#EEF4FF' }), 18, false, true, ['sour', 'sweet', 'fruity']),
    P('strawberry-twists', 'Strawberry Twists', 'candy', 'USA', 'Gedrehte Erdbeer-Sticks zum Ziehen, Teilen und Knoten.', 249, '113 g', 'Süß · Erdbeere', '#FFD8E0', pouch('#E8344E', '#FFBDD5', 'twists', ['#E8344E', '#FF8FA8'], 'strawberry', ['STRAWBERRY', 'TWISTS'], { ink: '#FFFFFF' }), 28, false, false, ['sweet', 'fruity']),
    P('sour-apple-cubes', 'Sour Apple Cubes', 'candy', 'Südkorea', 'Kleine Würfel mit grünem Apfel und kräftigem Sauer-Kick.', 329, '120 g', 'Sauer · Grüner Apfel', '#E4F8CB', pouch('#7ED957', '#E8FFB0', 'cubes', ['#9BE15D', '#D7F75B', '#B8F06A'], 'apple', ['SOUR APPLE', 'CUBES']), 14, true, false, ['sour', 'fruity']),
    P('rainbow-candy', 'Rainbow Candy', 'candy', 'USA', 'Bunte Kau-Dragees in sechs Fruchtsorten – ein Regenbogen in der Tüte.', 379, '170 g', 'Fruchtig · Regenbogenmix', '#FFEFF5', pouch('#6236E8', '#FFDC45', 'rainbow', ['#FF4D6D', '#FF9E3D', '#FFDC45', '#3DDC97', '#4D8BFF', '#9B5DE5'], 'rainbow', ['RAINBOW', 'CANDY'], { ink: '#FFFFFF', win: '#FFFFFF' }), 20, false, false, ['sweet', 'fruity']),
    // DRINKS
    P('melon-soda', 'Melon Soda', 'drinks', 'Japan', 'Leuchtend grüne Limonade mit süßem Melonenaroma – japanischer Kult in der Dose.', 299, '350 ml', 'Melone · Spritzig', '#D6F7CF', can('#3FBF5A', '#E9FFD9', 'melon', ['MELON', 'SODA']), 36, false, true, ['sweet', 'fruity']),
    P('grape-pop', 'Grape Pop', 'drinks', 'USA', 'Traubenlimonade mit kräftigem Geschmack und feiner Kohlensäure.', 329, '355 ml', 'Traube', '#E7DAFF', can('#6B2FD6', '#C9A7FF', 'grape', ['GRAPE', 'POP']), 20, false, false, ['sweet', 'fruity']),
    P('lemon-fizz', 'Lemon Fizz', 'drinks', 'Italien', 'Spritzige Zitronenlimonade – frisch, prickelnd, angenehm herb.', 299, '330 ml', 'Zitrone · Prickelnd', '#FFF6B6', can('#FFE14D', '#FFFFFF', 'lemon', ['LEMON', 'FIZZ'], { ink: '#220E18' }), 26, false, false, ['sour', 'fruity']),
    P('cherry-vanilla-soda', 'Cherry Vanilla Soda', 'drinks', 'USA', 'Kirsche trifft Vanille – cremig-fruchtige Soda im Diner-Stil.', 349, '355 ml', 'Kirsche & Vanille', '#FFD9DF', can('#B5122E', '#FFF1D6', 'cherry', ['CHERRY', 'VANILLA']), 18, false, false, ['sweet']),
    P('japanese-peach-soda', 'Japanese Peach Soda', 'drinks', 'Japan', 'Zarte Pfirsichlimonade aus Japan, mild und duftig.', 399, '350 ml', 'Pfirsich', '#FFE2D5', can('#FFB4A2', '#FFFFFF', 'peach', ['PEACH', 'SODA'], { ink: '#220E18' }), 15, true, true, ['sweet', 'fruity']),
    P('mango-splash', 'Mango Splash', 'drinks', 'Thailand', 'Tropische Mango-Limonade mit sonnigem Geschmack.', 279, '325 ml', 'Mango', '#FFEAC0', can('#FF9F1C', '#FFE066', 'mango', ['MANGO', 'SPLASH'], { ink: '#220E18' }), 24, false, false, ['fruity', 'sweet']),
    P('blueberry-spark', 'Blueberry Spark', 'drinks', 'Kanada', 'Blaubeerlimonade mit lebhafter Kohlensäure.', 349, '355 ml', 'Blaubeere', '#DCE2FF', can('#2B3A8F', '#8EA2FF', 'blueberry', ['BLUEBERRY', 'SPARK']), 17, false, false, ['fruity']),
    P('korean-strawberry-soda', 'Korean Strawberry Soda', 'drinks', 'Südkorea', 'Rosa Erdbeerlimonade aus Korea – süß, fruchtig und sehr fotogen.', 399, '350 ml', 'Erdbeere', '#FFDFEA', can('#FF6B8B', '#FFFFFF', 'strawberry', ['STRAWBERRY', 'SODA']), 12, true, false, ['sweet', 'fruity']),
    // SNACKS
    P('chili-crunch', 'Chili Crunch', 'snacks', 'Mexiko', 'Knusprige Maischips mit Chili und Limette.', 399, '150 g', 'Scharf · Chili-Limette', '#FFD7CB', bag('#E63A1F', '#FFDC45', 'chili', ['CHILI', 'CRUNCH']), 22, false, false, ['spicy', 'salty']),
    P('corn-bites', 'Corn Bites', 'snacks', 'Südkorea', 'Luftige Mais-Snacks, leicht süß und salzig zugleich.', 249, '90 g', 'Süß-salzig · Mais', '#FFF2B3', bag('#FFC93C', '#FFFFFF', 'corn', ['CORN', 'BITES'], { ink: '#220E18' }), 30, false, false, ['sweet', 'salty']),
    P('honey-butter-chips', 'Honey Butter Chips', 'snacks', 'Südkorea', 'Kartoffelchips mit Honig und Butter – süß-salziger Hype aus Korea.', 449, '120 g', 'Honig & Butter', '#FFEEC6', bag('#F5B82E', '#FFF7DA', 'honey', ['HONEY', 'BUTTER'], { ink: '#220E18' }), 10, true, false, ['sweet', 'salty']),
    P('flaming-nachos', 'Flaming Nachos', 'snacks', 'USA', 'Sehr scharfe Käse-Chili-Nachos für Mutige.', 399, '170 g', 'Sehr scharf · Käse-Chili', '#FFE0C8', bag('#FF5A1F', '#220E18', 'flame', ['FLAMING', 'NACHOS']), 19, false, false, ['spicy', 'salty']),
    P('wasabi-crunch', 'Wasabi Crunch', 'snacks', 'Japan', 'Knusprige Erbsen-Snacks mit Wasabi-Schärfe, die in die Nase steigt.', 349, '120 g', 'Scharf · Wasabi', '#E2F5D2', bag('#7CB342', '#F1FFE0', 'wasabi', ['WASABI', 'CRUNCH']), 13, true, false, ['spicy', 'salty']),
    P('bbq-monster-chips', 'BBQ Monster Chips', 'snacks', 'USA', 'Dicke Riffelchips mit rauchiger BBQ-Würze – das Monster unter den Chips.', 499, '200 g', 'Rauchig · BBQ', '#E5DBFF', bag('#6236E8', '#FFDC45', 'monster', ['BBQ', 'MONSTER']), 16, false, true, ['salty', 'spicy']),
    P('sweet-potato-crisps', 'Sweet Potato Crisps', 'snacks', 'Japan', 'Hauchdünne Süßkartoffel-Chips mit feiner Meersalznote.', 379, '110 g', 'Süßkartoffel', '#F6E0FF', bag('#9C4DCC', '#FFD3A5', 'potato', ['SWEET POTATO', 'CRISPS']), 14, false, false, ['sweet', 'salty']),
    P('korean-spicy-chips', 'Korean Spicy Chips', 'snacks', 'Südkorea', 'Chips mit Gochujang-Würze – scharf, leicht süß, sehr intensiv.', 429, '130 g', 'Scharf · Gochujang', '#FFD6D6', bag('#C8102E', '#FFFFFF', 'chili', ['KOREAN', 'SPICY']), 15, false, false, ['spicy', 'salty'])
  ];
})();

/* Kategorie-Filter (horizontal scrollbar) */
const CATS = [
  { id: 'all', label: 'Alle Produkte', test: () => true },
  { id: 'american', label: 'American Candy', test: (p) => p.category === 'candy' && p.country === 'USA' },
  { id: 'asia', label: 'Japan & Korea', test: (p) => p.country === 'Japan' || p.country === 'Südkorea' },
  { id: 'drinks', label: 'Exotic Drinks', test: (p) => p.category === 'drinks' },
  { id: 'snacks', label: 'Chips & Snacks', test: (p) => p.category === 'snacks' },
  { id: 'sour', label: 'Sauer', test: (p) => p.tags.includes('sour') },
  { id: 'spicy', label: 'Scharf', test: (p) => p.tags.includes('spicy') },
  { id: 'new', label: 'Neuheiten', test: (p) => p.isNew },
  { id: 'favs', label: 'Favoriten', test: (p, S) => S.favs.includes(p.id) }
];
const FLAVORS = [
  { id: 'sweet', label: 'Süß' }, { id: 'sour', label: 'Sauer' }, { id: 'spicy', label: 'Scharf' }, { id: 'fruity', label: 'Fruchtig' }, { id: 'surprise', label: 'Überraschung' }
];
/* Vape · nur ab 18. Beispielsortiment ohne echte Marken, EU-konforme Größen (Kartusche ≤ 2 ml, Flasche 10 ml, ≤ 20 mg/ml).
   Eigene Kategorie: nicht im Mix Studio, nicht auf der Startseite, kein Abholrabatt, keine Stempel, keine Prämie. */
const VAPE = (() => {
  const V = (id, name, description, priceInCents, weight, flavor, nic, color, c1, c2, label, stock, tags) =>
    ({ id, name, category: 'vape', country: 'EU', description, priceInCents, depositInCents: 0, weight, flavor, nic, color, illustration: { type: 'box', c1, c2, label, nic }, stock, isNew: false, isFeatured: false, tags, active: true, adult: true });
  return [
    V('vape-pod-tabak', 'Pod-Kartuschen Tabak', 'Zwei Wechselkartuschen für das Pod-System Basic. Klassische Tabaknote.', 699, '2 × 2 ml', 'Tabak', '20 mg/ml', '#ECE6E0', '#3F3833', '#D9CEC3', ['POD', 'TABAK'], 20, ['pod']),
    V('vape-pod-menthol', 'Pod-Kartuschen Menthol', 'Zwei Wechselkartuschen für das Pod-System Basic. Kühle Mentholnote.', 699, '2 × 2 ml', 'Menthol', '20 mg/ml', '#E0EDEC', '#21524F', '#BCD8D4', ['POD', 'MENTHOL'], 18, ['pod']),
    V('vape-liquid-tabak', 'Liquid Tabak 10 ml', 'Nachfüll-Liquid in kindergesicherter 10-ml-Flasche.', 499, '10 ml', 'Tabak', '12 mg/ml', '#EFE7DD', '#5A4632', '#E2D2BE', ['LIQUID', 'TABAK'], 16, ['liquid']),
    V('vape-liquid-minze', 'Liquid Minze 10 ml', 'Nachfüll-Liquid in kindergesicherter 10-ml-Flasche.', 499, '10 ml', 'Minze', '6 mg/ml', '#E3F0E8', '#2D5B45', '#C3E0CF', ['LIQUID', 'MINZE'], 14, ['liquid']),
    V('vape-liquid-zero', 'Liquid Minze nikotinfrei', 'Nachfüll-Liquid ohne Nikotin in kindergesicherter 10-ml-Flasche.', 449, '10 ml', 'Minze', '0 mg/ml', '#E9EEF2', '#3D4E5C', '#CFDAE3', ['LIQUID', '0 MG'], 12, ['liquid', 'zero']),
    V('vape-device-basic', 'Pod-System Basic', 'Wiederaufladbares Pod-Gerät mit USB-C-Ladebuchse. Kartuschen separat.', 1999, '1 Gerät', 'Zubehör', '', '#E7E5EE', '#2C2A3A', '#CFCBE0', ['POD', 'SYSTEM'], 9, ['device'])
  ];
})();
const NIC_WARN = 'Dieses Produkt enthält Nikotin, einen Stoff, der sehr stark abhängig macht. Es wird nicht empfohlen, dass Nichtraucher es verwenden.';
const hasNic = (p) => !!(p && p.adult && p.nic && !/^0\b/.test(p.nic));
const DOM_MIX = ['sour-ribbons', 'melon-soda', 'chili-crunch', 'peach-rings', 'corn-bites'];
const REWARDS = ['peach-rings', 'corn-bites', 'strawberry-twists'];
const HERO = ['melon-soda', 'peach-rings', 'bbq-monster-chips', 'blue-raspberry-gummies', 'japanese-peach-soda'];

/* Wunschprodukte · Abstimmung (Demo-Startwerte) */
const POLL = {
  id: 'next-2026-w',
  q: 'Was sollen wir als Nächstes holen?',
  options: [
    { id: 'yuzu', name: 'Yuzu Sparkling', sub: 'Japan · Zitrus-Limonade', base: 128, art: { name: 'Yuzu Sparkling', weight: '330 ml', illustration: { type: 'can', c1: '#F7D63E', c2: '#FFFFFF', motif: 'lemon', label: ['YUZU', 'SPARKLING'], ink: '#220E18' } } },
    { id: 'mochi', name: 'Mango Mochi Bites', sub: 'Taiwan · Reiskuchen-Snack', base: 96, art: { name: 'Mango Mochi Bites', weight: '120 g', illustration: { type: 'pouch', c1: '#FFB627', c2: '#FFF1C2', gum: 'clouds', g: ['#FFE08A', '#FFFFFF'], motif: 'mango', label: ['MANGO', 'MOCHI'] } } },
    { id: 'honeypop', name: 'Hot Honey Popcorn', sub: 'USA · süß-scharf', base: 143, art: { name: 'Hot Honey Popcorn', weight: '90 g', illustration: { type: 'bag', c1: '#D91E3A', c2: '#FFDC45', motif: 'honey', label: ['HOT HONEY', 'POPCORN'] } } },
    { id: 'ube', name: 'Ube Cookies', sub: 'Philippinen · Süßkartoffel-Gebäck', base: 71, art: { name: 'Ube Cookies', weight: '150 g', illustration: { type: 'pouch', c1: '#7B4BC9', c2: '#E6D2FF', gum: 'rainbow', g: ['#B98CF0', '#E6D2FF', '#8E5BD8'], motif: 'potato', label: ['UBE', 'COOKIES'], ink: '#FFFFFF' } } }
  ]
};
