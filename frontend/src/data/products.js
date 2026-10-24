const CORE_PRODUCTS = [
  {
    id: 'classic-milanese',
    name: 'Classic Milanese Tiramisu Tin',
    edition: 'Signature Edition',
    category: 'tins',
    price: 42.00,
    priceBdt: 1650,
    weight: '500g',
    portion: 'shareable',
    rating: 4.9,
    reviews: 128,
    badge: 'Best Seller',
    badgeType: 'primary',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDKFHvzDRFk93Wv99KhoeZrvTgbtTVqEfbTC7jqGNx1uE0CN2DZv-0Jve7Qw22Usr75wDVrre1aauStGpduRF2OVTF19cGxInalZq7d7k2L5NxXgbJXQLgMNK9GQ_t4ps6r3XDxiQJfSKfFQaO82zVO_BCIq3cSre8jP_tQtPgKH6or0Han8A2GfVqBuRcNqXdwlQLhhVTvckQkJzg6w9sEXWwT7DyvIHvcv1eL5Nmq5zBtg_y2YkF7WQ',
    description: 'Lush mascarpone cream, single-origin Ethiopian espresso soak, artisanal cocoa sablé crisps.',
    flavorNotes: ['Dark Cacao', 'Single-Origin Espresso', 'Vanilla Bean'],
    dietary: []
  },
  {
    id: 'trilogy-flight',
    name: 'Trilogy Tasting Flight Box',
    edition: 'Gift Collection',
    category: 'flights',
    price: 54.00,
    priceBdt: 2150,
    weight: 'Flight of 3',
    portion: 'shareable',
    rating: 4.8,
    reviews: 89,
    badge: 'Tasting Flight',
    badgeType: 'tertiary',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBw1BRpTn7240DdM9q6x3ZMibuOf8MBdPgEuxSwOhsOG1sWtpVX4chPMnTIGiI-U33TN0PYHEYJDebs-aA3tA9UUn2H5TaZXrd1Ws6aQailJzfRqrwke-QjJLe8SoYaZdhChDpkLll6M2FSxyXNpdJ28jlehFSw5Gg8iyOjWh-3CBfZ9AE5b9aN22xDzddCFWl8V7sytlWOu1fNQNu-7ehKNz8j93WotLNKKGY9LoEMOcyyq1h-Ie2YhA',
    description: 'Three bespoke 200g tins: Classic Espresso, Hazelnut Praline, and Single-Origin Dark Cacao.',
    flavorNotes: ['Dark Cacao', 'Piedmont Hazelnut', 'Single-Origin Espresso'],
    dietary: []
  },
  {
    id: 'piedmont-hazelnut',
    name: 'Piedmont Hazelnut Tiramisu',
    edition: 'Hazelnut Edition',
    category: 'tins',
    price: 46.00,
    priceBdt: 1850,
    weight: '500g',
    portion: 'shareable',
    rating: 4.9,
    reviews: 64,
    badge: 'Winter Seasonal',
    badgeType: 'secondary',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCanSgTRjdC_gKHpLjgwLPTCLkk2U1nQLpvY0wRb8vURm7OxLS0QskyF3Ju4i77ZKeFVyO71IKoVc6CYmQzNIDgvkRSRfh7_EqPxolShgwcB67IfeQcFI_timlFwLep7KcreLn8StXczkPUFJH4T-WEZZDn4criEIv21-q0qmxMMb2eIuQH0k90rO899TU7pbsnD7x8a5cEAwu_VpjLLF3qSw1genKmHYTN3LfhJygtTcmdrHLNHIlXQA',
    description: 'Roasted gianduja mascarpone layer, espresso-soaked ladyfingers, and crunchy caramelized nut cluster.',
    flavorNotes: ['Piedmont Hazelnut', 'Dark Cacao'],
    dietary: []
  },
  {
    id: 'vanilla-decaf',
    name: 'Madagascar Vanilla Decaf Tin',
    edition: 'Evening Edition',
    category: 'tins',
    price: 40.00,
    priceBdt: 1600,
    weight: '500g',
    portion: 'shareable',
    rating: 4.7,
    reviews: 31,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDFuT5P5ebxc_YyQVur2BLxcsUrFLaY1vmBqaQhW8PQsP3pZgi3wmSUuOl5MRSRXU4WiSbYbmr1yid1c2iOG9ar6wO3DIctwLE3RquVqUyarUQ8Z0oPUA7JfWNwmLIZoYf_6wVS_naacR-uYbE4_69vwGXjOET0HGQ-EQZwuMNIcnXE-htiSmbZLtGi1b3YuAkv4Fj97DvA4Cq2b4a5lt2TEB9UyEWQqidxBWIkkZrBBQ7iD1HHcm_jwQ',
    description: 'Pure Tahitian vanilla bean folded into whipped mascarpone with smooth decaf espresso infusion.',
    flavorNotes: ['Vanilla Bean'],
    dietary: ['decaf']
  },
  {
    id: 'grand-keepsake',
    name: 'Grand Atelier Wooden Keepsake Slab',
    edition: 'Ceremonial Slab',
    category: 'cakes',
    price: 88.00,
    priceBdt: 3500,
    weight: '1.2kg',
    portion: 'ceremonial',
    rating: 5.0,
    reviews: 95,
    badge: 'Ceremonial Size',
    badgeType: 'primary',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCqqdiO8RU5KnWmw1Ml03hFUYFjSYjTRWF-ObBfXXmMxgiGGCjgG5Vel62SHLPXS1-lUdD6J_8iplmXl5bl0coEJ1MsRGvd1hLJMaF9-ifQU5JYyiK9x5BXdGthea_DRgphaNn-JydwTC9nxtWSvUP53wWMYjTS3xn5L7BOmZoqRP9lc6P8TrfdpPox7Q6neOZMmc75TY50srgi-xhpBQ7PX1gWJ4225LMn_zyt1oU9h6okfcgqYknCHg',
    description: 'Our master recipe scaled for celebrations, presented in a reusable pine wood keepsake box with gold foil note.',
    flavorNotes: ['Dark Cacao', 'Single-Origin Espresso', 'Marsala Wine'],
    dietary: []
  },
  {
    id: 'milanese-quartet',
    name: 'The Milanese Quartet Box',
    edition: 'Tasting Collection',
    category: 'flights',
    price: 35.00,
    priceBdt: 1370,
    weight: '4 Assorted Mini Tins • 800g',
    portion: 'shareable',
    rating: 4.9,
    reviews: 112,
    badge: 'Tasting Flight',
    badgeType: 'tertiary',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBJ7WdztIeHaC9RePnkPQi9E59oz7eXL-Xp90Y1cLrtgi4Ms48U7pI7Y2haSacEHaQZ7skBwbpcIMj102UYcMQXbipXwGglTe0Oe6q31QdKGRu7Gruf_vw2XI6X71quMrS17OFoGAwZtYyOjTH4Rlql6MfWoLhQmzX_V5xzF9btWryP9-dZdzwA0X1iLQIPg7SbkTCjVzEjvoKEoCfkcCELW4Ok2p4cPUjoLRSductNdZBcFlagSNarGw',
    description: 'A beautifully crafted artisanal tasting box featuring four mini tiramisu cups with distinct flavor profiles.',
    flavorNotes: ['Dark Cacao', 'Piedmont Hazelnut', 'Single-Origin Espresso'],
    dietary: []
  },
  {
    id: 'single-tin-marsala',
    name: 'Signature Dark Chocolate Tiramisu',
    edition: 'Single Tin (500g)',
    category: 'tins',
    price: 28.00,
    priceBdt: 1100,
    weight: '500g • Aged Marsala',
    portion: 'individual',
    rating: 4.8,
    reviews: 77,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDilXKPFAWVeEfTL-p5wVuAFRf7fvi1e6gzgfUejgcn4EvrJ8aTFH4Nyepj-VW7YtJzdk1pLKxNscDpEXJuwkrcMtF9oexFXCpK6Z2P-CXBa7VkxfHzG66UDSMNkOmkZKdmKqXvPHyyoTcX_-lz28i6DYQheIXx-0ddF3j9pihGVDaJuBhXTRTJ3nj_EWKMzOr6wrhnxHPSJs10KkGvbp9SUr1C3PR_HyNoQKbCJyl0XxBCRO_rTKpLEw',
    description: 'A delicate jar of signature chocolate tiramisu with dusted dark cocoa powder on top, infused with aged Marsala.',
    flavorNotes: ['Dark Cacao', 'Marsala Wine'],
    dietary: []
  }
];

const FLAVOR_COLLECTIONS = [
  { name: 'Venetian Dark Cacao', notes: ['Dark Cacao', 'Single-Origin Espresso'], detail: '72% Venezuelan cacao with a measured Ethiopian espresso finish.', dietary: [] },
  { name: 'Piedmont Hazelnut Praline', notes: ['Piedmont Hazelnut', 'Dark Cacao'], detail: 'Roasted Piedmont hazelnuts folded through gianduja mascarpone.', dietary: [] },
  { name: 'Madagascar Vanilla Bean', notes: ['Vanilla Bean', 'Single-Origin Espresso'], detail: 'Madagascar vanilla bean softens a delicate cold-brew espresso soak.', dietary: ['decaf'] },
  { name: 'Marsala Fig & Cacao', notes: ['Marsala Wine', 'Dark Cacao'], detail: 'Aged Marsala, ripe fig preserve, and a fine dark-cacao finish.', dietary: [] },
  { name: 'Espresso Crema', notes: ['Single-Origin Espresso', 'Vanilla Bean'], detail: 'Slow-steeped single-origin espresso with airy vanilla mascarpone.', dietary: [] },
  { name: 'Hazelnut Espresso', notes: ['Piedmont Hazelnut', 'Single-Origin Espresso'], detail: 'Piedmont hazelnut cream balanced with a double espresso soak.', dietary: [] },
  { name: 'Cacao & Vanilla', notes: ['Dark Cacao', 'Vanilla Bean'], detail: 'Dark cacao sablé layered with fragrant vanilla bean mascarpone.', dietary: ['alcohol-free'] },
  { name: 'Marsala Espresso Reserve', notes: ['Marsala Wine', 'Single-Origin Espresso'], detail: 'A restrained pour of aged Marsala meets a concentrated espresso soak.', dietary: [] },
  { name: 'Hazelnut Vanilla Silk', notes: ['Piedmont Hazelnut', 'Vanilla Bean'], detail: 'Toasted hazelnut praline and vanilla cream in soft, distinct layers.', dietary: ['alcohol-free'] },
  { name: 'Cacao Espresso Intenso', notes: ['Dark Cacao', 'Single-Origin Espresso'], detail: 'Intense dark chocolate and long-roast espresso with cocoa sablé.', dietary: ['gluten-friendly'] },
  { name: 'Marsala Vanilla Cream', notes: ['Marsala Wine', 'Vanilla Bean'], detail: 'Vanilla mascarpone carries the warm, mellow notes of aged Marsala.', dietary: [] },
  { name: 'Hazelnut & Marsala', notes: ['Piedmont Hazelnut', 'Marsala Wine'], detail: 'Nutty gianduja cream with a rounded Marsala-soaked sponge.', dietary: [] },
  { name: 'Cacao Marsala Nocturne', notes: ['Dark Cacao', 'Marsala Wine'], detail: 'Bittersweet Venezuelan cacao with a subtle wine-infused finish.', dietary: [] },
  { name: 'Vanilla Afterglow', notes: ['Vanilla Bean'], detail: 'A gentle, caffeine-free vanilla mascarpone with a delicate cocoa dusting.', dietary: ['decaf', 'alcohol-free'] },
  { name: 'Hazelnut Decaf Evening', notes: ['Piedmont Hazelnut', 'Vanilla Bean'], detail: 'Hazelnut praline and smooth decaffeinated coffee for an evening serve.', dietary: ['decaf'] },
  { name: 'Espresso & Cocoa Velvet', notes: ['Single-Origin Espresso', 'Dark Cacao'], detail: 'Silky mascarpone, espresso-soaked layers, and a dark cocoa veil.', dietary: ['gluten-friendly'] },
  { name: 'Vanilla Marsala Sonata', notes: ['Vanilla Bean', 'Marsala Wine'], detail: 'Vanilla bean cream and the soft fruit notes of traditional Marsala.', dietary: [] },
  { name: 'Piedmont Cacao Crunch', notes: ['Piedmont Hazelnut', 'Dark Cacao'], detail: 'Caramelized hazelnut pieces bring a crisp contrast to dark cacao cream.', dietary: ['gluten-friendly'] },
  { name: 'Espresso Marsala Classic', notes: ['Single-Origin Espresso', 'Marsala Wine'], detail: 'A classic pairing of slow-brewed espresso and aged Marsala.', dietary: [] },
  { name: 'Vanilla Cacao Cloud', notes: ['Vanilla Bean', 'Dark Cacao'], detail: 'Light vanilla mascarpone layered with fine-shaved dark chocolate.', dietary: ['alcohol-free'] },
  { name: 'Hazelnut Espresso No. 02', notes: ['Piedmont Hazelnut', 'Single-Origin Espresso'], detail: 'A deeper roast and praline cream give this edition a lasting finish.', dietary: ['gluten-friendly'] },
  { name: 'Cacao Reserve 72%', notes: ['Dark Cacao'], detail: 'A focused 72% cacao profile with delicate mascarpone and cocoa sablé.', dietary: ['alcohol-free'] },
  { name: 'Espresso Vanilla Decaf', notes: ['Single-Origin Espresso', 'Vanilla Bean'], detail: 'Decaffeinated espresso aroma paired with mellow vanilla bean cream.', dietary: ['decaf', 'alcohol-free'] },
  { name: 'Piedmont Hazelnut Decaf', notes: ['Piedmont Hazelnut', 'Vanilla Bean'], detail: 'Toasted Piedmont hazelnut with a smooth, decaffeinated coffee finish.', dietary: ['decaf'] }
];

const PRODUCT_FORMATS = [
  { key: 'individual', category: 'tins', suffix: 'Single Tiramisu Tin', edition: 'Individual Edition', price: 29, priceBdt: 1150, weight: '300g', portion: 'individual' },
  { key: 'shareable', category: 'tins', suffix: 'Shareable Tiramisu Tin', edition: 'Atelier Tin', price: 42, priceBdt: 1680, weight: '500g', portion: 'shareable' },
  { key: 'celebration', category: 'cakes', suffix: 'Celebration Tiramisu Cake', edition: 'Celebration Edition', price: 82, priceBdt: 3300, weight: '1.2kg', portion: 'ceremonial' },
  { key: 'flight', category: 'flights', suffix: 'Tasting Flight', edition: 'Tasting Collection', price: 56, priceBdt: 2250, weight: '4 × 120g', portion: 'shareable' }
];

const PRODUCT_IMAGES = CORE_PRODUCTS.map(product => product.image);

const CURATED_PRODUCTS = FLAVOR_COLLECTIONS.flatMap((collection, collectionIndex) =>
  PRODUCT_FORMATS.map((format, formatIndex) => {
    const priceAdjustment = ((collectionIndex * 7 + formatIndex * 3) % 9) - 4;
    const rating = 4.6 + ((collectionIndex * 3 + formatIndex) % 5) / 10;
    const badge = collectionIndex === 0 && formatIndex === 0
      ? 'Atelier Pick'
      : collectionIndex % 7 === 0 && formatIndex === 2
        ? 'Celebration Size'
        : collectionIndex % 6 === 0 && formatIndex === 3
          ? 'Tasting Flight'
          : '';

    return {
      id: `${collection.name}-${format.key}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      name: `${collection.name} ${format.suffix}`,
      edition: format.edition,
      category: format.category,
      price: format.price + priceAdjustment,
      priceBdt: format.priceBdt + priceAdjustment * 40,
      weight: format.weight,
      portion: format.portion,
      rating: Number(rating.toFixed(1)),
      reviews: 18 + ((collectionIndex * 37 + formatIndex * 19) % 190),
      ...(badge ? { badge, badgeType: formatIndex === 3 ? 'tertiary' : 'secondary' } : {}),
      image: PRODUCT_IMAGES[(collectionIndex + formatIndex) % PRODUCT_IMAGES.length],
      description: `${collection.detail} Prepared fresh in our ${format.suffix.toLowerCase()}.`,
      flavorNotes: [...collection.notes],
      dietary: [...collection.dietary]
    };
  })
);

export const PRODUCTS = [...CORE_PRODUCTS, ...CURATED_PRODUCTS];
