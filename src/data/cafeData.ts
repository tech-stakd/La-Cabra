export type MenuCategory = 'bakery' | 'coffee' | 'roastery';

export type ArtifactId = 'stoneware-cup' | 'cardamom-bun' | 'pourover-carafe' | 'roastery-box';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  subtitle: string;
  description: string;
  priceLabel: string;
  originOrDetail: string;
  image: string;
  imageAlt: string;
  artifactId: ArtifactId;
  availabilityNote: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Bakery' | 'Coffee' | 'Interior' | 'Exterior' | 'Roastery';
  caption: string;
  image: string;
  alt: string;
  aspect: 'wide' | 'portrait' | 'square';
}

export interface SpatialHotspot {
  id: string;
  label: string;
  material: string;
  description: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  markerPosition: [number, number, number];
}

export const CAFE_INFO = {
  brandName: 'La Cabra',
  locationTitle: 'East Village',
  addressLine1: '152 2nd Avenue',
  addressLine2: 'New York, NY 10003',
  neighborhood: 'Between E 9th & E 10th Street · East Village, Manhattan',
  coordinates: {
    lat: 40.7294459,
    lng: -73.9868353,
  },
  plusCode: 'P2H7+Q7 New York',
  googleMapsUrl: 'https://maps.app.goo.gl/qAwdjgdng3e1uGuf6?g_st=ac',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=40.7294459,-73.9868353',
  officialWebsite: 'https://us.lacabra.com/pages/east-village',
  instagramUrl: 'https://www.instagram.com/lacabracoffee/',
  bakeryEmail: 'bakery@lacabrany.com',
  rating: {
    score: '4.6',
    source: 'Google Maps',
  },
  hours: [
    { days: 'Monday – Friday', time: '7:00 AM – 6:00 PM' },
    { days: 'Saturday – Sunday', time: '8:00 AM – 6:00 PM' },
  ],
  seatingPolicy: 'Walk-in counter & window seating only — we do not accept table reservations.',
  founded: 'Aarhus, Denmark · 2012',
  nyOpening: 'First New York Home · East Village',
};

export const CAFE_IMAGES = {
  exterior: '/src/assets/images/lacabra_storefront_exterior_1796144770943.jpg',
  cardamomBun: '/src/assets/images/lacabra_cardamom_bun_1796144770888.jpg',
  pourOver: '/src/assets/images/lacabra_pourover_stoneware_1796144771969.jpg',
  interiorBar: '/src/assets/images/lacabra_interior_bar_1796144772344.jpg',
  sourdoughCroissants: '/src/assets/images/lacabra_sourdough_croissants_1796144773073.jpg',
  roasteryBoxes: '/src/assets/images/lacabra_roastery_boxes_1796144773273.jpg',
} as const;

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'cardamom-bun',
    name: 'Cardamom Bun',
    category: 'bakery',
    subtitle: 'Signature Knotted Brioche',
    description:
      'Hand-twisted laminated dough layered with freshly cracked green cardamom, warm brown butter, and crunchy pearl sugar.',
    priceLabel: 'Baked Daily at Counter',
    originOrDetail: 'East Village Bakery',
    image: CAFE_IMAGES.cardamomBun,
    imageAlt: 'Knotted Nordic cardamom buns topped with pearl sugar on a speckled stoneware plate',
    artifactId: 'cardamom-bun',
    availabilityNote: 'Served warm in batches from 7:00 AM',
  },
  {
    id: 'laminated-croissant',
    name: 'Hand-Laminated Croissant',
    category: 'bakery',
    subtitle: 'Cultured Butter Pastry',
    description:
      'Three-day cold-fermented and hand-laminated for shattering golden layers and an open, fragrant honeycomb interior.',
    priceLabel: 'Baked Daily at Counter',
    originOrDetail: 'Regional Stone-Milled Flour',
    image: CAFE_IMAGES.sourdoughCroissants,
    imageAlt: 'Hand-laminated croissants beside naturally leavened sourdough loaves on linen',
    artifactId: 'cardamom-bun',
    availabilityNote: 'Available plain & rotating seasonal fillings',
  },
  {
    id: 'country-sourdough',
    name: 'Naturally Leavened Sourdough',
    category: 'bakery',
    subtitle: 'Slow-Fermented Loaf',
    description:
      '100% naturally leavened country loaves crafted with high-extraction regional grains, blistered dark crust, and tender crumb.',
    priceLabel: 'Baked Daily at Counter',
    originOrDetail: 'Whole & Half Loaves',
    image: CAFE_IMAGES.sourdoughCroissants,
    imageAlt: 'Blistered naturally leavened country sourdough loaf on natural linen',
    artifactId: 'cardamom-bun',
    availabilityNote: 'Morning bake · Bakery pre-orders welcome',
  },
  {
    id: 'filter-pourover',
    name: 'Single-Origin Pour-Over',
    category: 'coffee',
    subtitle: 'Scandinavian Light Roast',
    description:
      'Bright, transparent single-origin filter coffees brewed to order by hand and served in handleless K.H. Würtz stoneware.',
    priceLabel: 'Brewed to Order',
    originOrDetail: 'Rotating Micro-Lots',
    image: CAFE_IMAGES.pourOver,
    imageAlt: 'Copper gooseneck kettle pouring filter coffee into a handmade speckled stoneware cup',
    artifactId: 'pourover-carafe',
    availabilityNote: 'Served hot or over crystal ice',
  },
  {
    id: 'espresso-milk',
    name: 'Espresso & Cortado',
    category: 'coffee',
    subtitle: 'Precision-Pulled Single Origin',
    description:
      'Light-roasted espresso dialed daily for sweetness and texture, served straight or paired with steamed dairy or oat milk.',
    priceLabel: 'Brewed to Order',
    originOrDetail: 'K.H. Würtz Aarhus Cup',
    image: CAFE_IMAGES.pourOver,
    imageAlt: 'Specialty coffee poured into handmade Danish ceramic stoneware cup',
    artifactId: 'stoneware-cup',
    availabilityNote: 'Whole dairy & oat milk available',
  },
  {
    id: 'matcha-tea',
    name: 'Ceremonial Matcha & Teas',
    category: 'coffee',
    subtitle: 'Whisked to Order',
    description:
      'Stone-ground ceremonial matcha whisked smooth alongside curated loose-leaf infusions for quiet afternoons on 2nd Avenue.',
    priceLabel: 'Brewed to Order',
    originOrDetail: 'Hot or Iced',
    image: CAFE_IMAGES.interiorBar,
    imageAlt: 'Minimalist ceramic counter bar inside La Cabra East Village',
    artifactId: 'stoneware-cup',
    availabilityNote: 'Available all day until 6:00 PM',
  },
  {
    id: 'la-negrita',
    name: 'La Negrita — Colombia',
    category: 'roastery',
    subtitle: 'Rare Release · 100g (3.53oz)',
    description:
      'Rare single-estate micro-lot roasted in small batches to preserve delicate florals and articulated stone-fruit clarity.',
    priceLabel: '$72.00 USD',
    originOrDetail: 'Colombia · 100g Box',
    image: CAFE_IMAGES.roasteryBoxes,
    imageAlt: 'Minimalist matte paper coffee boxes and roasted whole beans on limestone',
    artifactId: 'roastery-box',
    availabilityNote: 'Roastery Shelf · Whole Bean',
  },
  {
    id: 'altos-natural',
    name: 'Altos Natural — Costa Rica',
    category: 'roastery',
    subtitle: 'Highlight Release · 250g / 1kg',
    description:
      'Naturally processed high-altitude Costa Rican harvest balancing sun-dried berry sweetness with clean Scandinavian roast clarity.',
    priceLabel: 'From $23.00 USD',
    originOrDetail: 'Costa Rica · 250g',
    image: CAFE_IMAGES.roasteryBoxes,
    imageAlt: 'Roastery whole bean coffee box and ceramic dosing tray',
    artifactId: 'roastery-box',
    availabilityNote: 'Roastery Shelf · Whole Bean',
  },
  {
    id: 'herbazu',
    name: 'Herbazu — Costa Rica',
    category: 'roastery',
    subtitle: 'Highlight Release · 200g / 1kg',
    description:
      'Long-standing producer partnership offering refined honeyed citrus and silky body tailored for morning filter brewing.',
    priceLabel: 'From $26.00 USD',
    originOrDetail: 'Costa Rica · 200g',
    image: CAFE_IMAGES.roasteryBoxes,
    imageAlt: 'Minimalist coffee packaging beside roasted whole beans',
    artifactId: 'roastery-box',
    availabilityNote: 'Roastery Shelf · Whole Bean',
  },
  {
    id: 'kiangoi',
    name: 'Kiangoi — Kenya',
    category: 'roastery',
    subtitle: 'Seasonal Release · 250g / 1kg',
    description:
      'Vibrant Kenyan SL28 & SL34 lot showcasing blackcurrant aromatics and crisp, sparkling acidity.',
    priceLabel: 'From $25.00 USD',
    originOrDetail: 'Kenya · 250g',
    image: CAFE_IMAGES.roasteryBoxes,
    imageAlt: 'Specialty light-roast whole coffee beans in stoneware dosing tray',
    artifactId: 'roastery-box',
    availabilityNote: 'Roastery Shelf · Whole Bean',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-interior',
    title: 'Second Avenue Espresso Bar',
    category: 'Interior',
    caption: 'Bespoke hand-glazed K.H. Würtz ceramic counter tiles paired with pale oak Hans Wegner seating.',
    image: CAFE_IMAGES.interiorBar,
    alt: 'Sunlit Scandinavian cafe interior with grey glazed ceramic tiled bar and oak chairs',
    aspect: 'wide',
  },
  {
    id: 'gal-cardamom',
    title: 'Morning Cardamom Bun',
    category: 'Bakery',
    caption: 'Signature knotted brioche baked warm in small morning waves with crushed green cardamom and pearl sugar.',
    image: CAFE_IMAGES.cardamomBun,
    alt: 'Freshly baked cardamom buns on a speckled Danish stoneware plate',
    aspect: 'portrait',
  },
  {
    id: 'gal-pourover',
    title: 'Hand-Poured Filter Ritual',
    category: 'Coffee',
    caption: 'Lightly roasted single-origin coffee poured into handleless Danish stoneware by morning window light.',
    image: CAFE_IMAGES.pourOver,
    alt: 'Copper kettle pouring filter coffee into a matte speckled stoneware cup',
    aspect: 'square',
  },
  {
    id: 'gal-sourdough',
    title: 'Sourdough & Laminated Viennoiserie',
    category: 'Bakery',
    caption: 'Naturally leavened country loaves and three-day cultured butter croissants resting on unbleached linen.',
    image: CAFE_IMAGES.sourdoughCroissants,
    alt: 'Artisan sourdough bread and flaky croissants on linen cloth',
    aspect: 'wide',
  },
  {
    id: 'gal-roastery',
    title: 'Light-Roast Coffee Boxes',
    category: 'Roastery',
    caption: 'Seasonal and rare micro-lots packaged in minimalist paper boxes for brewing at home.',
    image: CAFE_IMAGES.roasteryBoxes,
    alt: 'Minimalist coffee boxes and ceramic dosing dish with light-roasted beans',
    aspect: 'square',
  },
  {
    id: 'gal-exterior',
    title: 'Prelude on 2nd Avenue',
    category: 'Exterior',
    caption: 'Our East Village threshold between E 9th and E 10th Street, welcoming morning commuters from 7 AM.',
    image: CAFE_IMAGES.exterior,
    alt: 'Minimalist New York brick cafe storefront with black steel window frames',
    aspect: 'wide',
  },
];

export const SPATIAL_HOTSPOTS: SpatialHotspot[] = [
  {
    id: 'counter-tiles',
    label: 'K.H. Würtz Ceramic Counter',
    material: 'Hand-Glazed Danish Stoneware Tiles',
    description:
      'Custom-fired in Horsens, Denmark by Kasper Würtz. Each vertical tile carries subtle ash-glaze variation that catches changing 2nd Avenue daylight.',
    cameraPosition: [2.35, 2.05, 3.55],
    cameraTarget: [-0.2, 0.88, 0.0],
    markerPosition: [-0.45, 1.07, 0.44],
  },
  {
    id: 'espresso-station',
    label: 'Precision Espresso & Pour-Over',
    material: 'Brushed Steel & Copper Kettle Bar',
    description:
      'Engineered for unhurried extraction. Single-origin espresso and hand-poured filter coffees are dialed daily to match seasonal roast curves.',
    cameraPosition: [0.45, 1.98, 2.75],
    cameraTarget: [-1.15, 1.28, -0.05],
    markerPosition: [-1.25, 1.56, 0.12],
  },
  {
    id: 'pastry-display',
    label: 'Morning Pastry & Sourdough',
    material: 'Oak Plinth & Linen Service',
    description:
      'Small-batch cardamom buns, laminated croissants, and naturally leavened sourdough arrive fresh from the ovens throughout the morning.',
    cameraPosition: [3.05, 1.85, 2.25],
    cameraTarget: [0.85, 1.12, 0.08],
    markerPosition: [1.14, 1.14, 0.18],
  },
  {
    id: 'wegner-seating',
    label: 'Hans Wegner Window Seating',
    material: 'Soap-Treated Oak & Paper Cord',
    description:
      'Compact, tactile window seating grounded by iconic Danish oak chairs—designed for standing espresso stops and unhurried morning moments.',
    cameraPosition: [3.45, 1.85, 1.35],
    cameraTarget: [2.15, 0.65, -0.95],
    markerPosition: [2.15, 0.84, -0.95],
  },
];

export const ARTIFACT_LABELS: Record<
  ArtifactId,
  { title: string; subtitle: string; materialNote: string }
> = {
  'stoneware-cup': {
    title: 'K.H. Würtz Aarhus Cup',
    subtitle: 'Hand-thrown stoneware',
    materialNote: 'Matte ash-speckled glaze · Handleless tactile vessel',
  },
  'cardamom-bun': {
    title: 'Knotted Cardamom Bun',
    subtitle: 'Signature East Village pastry',
    materialNote: 'Laminated brioche · Crushed green cardamom · Pearl sugar',
  },
  'pourover-carafe': {
    title: 'V60 Glass Server & Dripper',
    subtitle: 'Filter coffee ritual',
    materialNote: 'Borosilicate glass · Oak collar · Ceramic cone',
  },
  'roastery-box': {
    title: 'Single-Origin Roastery Box',
    subtitle: 'Light-profile whole bean',
    materialNote: 'Uncoated cotton paper · Twine tie · Ceramic dosing tray',
  },
};
