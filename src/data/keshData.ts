import type {
  FaqItem,
  FabricItem,
  GalleryCategory,
  MeasurementFields,
  OrderFormState,
  OrderServiceType,
  PortfolioItem,
  ServiceItem,
  StyleCategoryOption,
} from '../types';

export const REAL_BRAND_PHOTOS = {
  ceoAtelierMachine: '/assets/aistudio/funbi_models__1__4abe496d.jpg',
  ceoWhiteLaceAngle: '/assets/aistudio/Funbi_Keshinro__CEO___4__6079b99a.jpg',
  ceoWhiteLaceFront: '/assets/aistudio/Funbi_Keshinro__CEO___3__d09fcb33.jpg',
  goldDamaskFront: '/assets/aistudio/funbi_models__14__9c589a8d.jpg',
  goldDamaskProfile: '/assets/aistudio/funbi_models__12__95b121b7.jpg',
  asoOkeGlamEditorial: '/assets/aistudio/funbi_models__13__75711099.jpg',
  asoOkeFullLength: '/assets/aistudio/funbi_models__11__499991dc.jpg',
  asoOkeGlamCloseup: '/assets/aistudio/Funbi_Keshinro__CEO___1__d3988f82.jpg',
  emeraldChevronLace: '/assets/aistudio/funbi_models__10__38450477.jpg',
  botanicalBustierGown: '/assets/aistudio/funbi_models__15__dc064e0e.jpg',
  geometricAnkaraBelted: '/assets/aistudio/funbi_models__2__64ce0e6a.jpg',
  floralBoubouPalazzo: '/assets/aistudio/funbi_models__9__d235d2b3.jpg',
  mauveSatinSlipGown: '/assets/aistudio/funbi_models__3__b4f40a2d.jpg',
  mintPalmBellDress: '/assets/aistudio/funbi_models__6__48d2e85d.jpg',
  adireLaceYokeUpright: '/assets/aistudio/funbi_models__7__bcb4acb9.jpg',
  adireLaceYokeCandid: '/assets/aistudio/funbi_models__8__cd690cf2.jpg',
  pinkFloralMaxi: '/assets/aistudio/funbi_models__5__ea700361.jpg',
  sunsetTieDyeSkirt: '/assets/aistudio/funbi_models__16__af3b54a0.jpg',
  blueFloralPeplumTop: '/assets/aistudio/funbi_models__4__cb59d748.jpg',
} as const;

export const BRAND_IMAGES = {
  heroCouture: '/src/assets/images/kesh_hero_couture_owner_1796096115416.jpg',
  corporateTailoring: '/src/assets/images/kesh_corporate_owner_1796096116441.jpg',
  ankaraNative: REAL_BRAND_PHOTOS.geometricAnkaraBelted,
  bridalLace: '/src/assets/images/kesh_bridal_owner_1796096122114.jpg',
  founderPortrait: '/src/assets/images/kesh_founder_portrait_1796096123097.jpg',
  fabricCollection: '/src/assets/images/kesh_fabric_collection_1795898031948.jpg',
  atelierStudio: '/src/assets/images/kesh_atelier_studio_1795898034702.jpg',
} as const;

export const BRAND_INFO = {
  name: 'Kesh Design',
  tagline: 'Tailored Elegance for Every Woman',
  founder: 'Keshinro Funbi Adunni',
  foundedYear: 2018,
  location: 'Ibadan, Oyo State, Nigeria',
  coordinates: { lat: 7.3775, lng: 3.947 },
  whatsappNumberRaw: '2348052891926',
  whatsappDisplay: '+234 805 289 1926',
  whatsappUrl: 'https://wa.me/2348052891926',
  phones: ['08052891926', '09073250107'],
  email: 'funbikesh@gmail.com',
  driveFolderId: '12uJlu_OTjXJnV50CVUESw46qKajR079O',
  driveFolderUrl:
    'https://drive.google.com/drive/folders/12uJlu_OTjXJnV50CVUESw46qKajR079O?usp=sharing',
  hours: [
    { days: 'Monday – Friday', time: '8:00 AM – 5:00 PM' },
    { days: 'Saturday', time: '9:00 AM – 4:00 PM' },
    { days: 'Sunday', time: 'Closed' },
  ],
  socials: [
    { name: 'Instagram', handle: '@keshdesign_ng', url: 'https://instagram.com' },
    { name: 'Facebook', handle: 'Kesh Design Atelier', url: 'https://facebook.com' },
    { name: 'TikTok', handle: '@keshdesign', url: 'https://tiktok.com' },
    { name: 'WhatsApp', handle: '08052891926', url: 'https://wa.me/2348052891926' },
  ],
};

export const TRUST_BAR_ITEMS = [
  'Established Since 2018',
  'Premium Tailoring Experts',
  'Custom-Made Designs',
  'Nationwide Delivery',
  'Premium Quality Fabrics',
  'Customer-Centered Service',
];

export const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Choose Service',
    description:
      'Select bespoke dressmaking, corporate wear, bridal couture, native attire, alterations, or luxury fabric sourcing.',
  },
  {
    number: '02',
    title: 'Upload Inspiration Photos',
    description:
      'Pick a signature silhouette from our gallery or upload up to 10 sketches and reference looks you love.',
  },
  {
    number: '03',
    title: 'Submit Measurements',
    description:
      'Provide your centimeter measurements using our visual guide—or request guided measurement assistance.',
  },
  {
    number: '04',
    title: 'Receive Consultation',
    description:
      'Our creative team confirms styling nuances, fabric drape, timeline, and investment via WhatsApp or in-studio.',
  },
  {
    number: '05',
    title: 'Production Begins',
    description:
      'Expert pattern drafting, hand-finishing, and precision tailoring bring your unique piece to life in Ibadan.',
  },
  {
    number: '06',
    title: 'Nationwide Delivery',
    description:
      'Collect from our Ibadan studio or enjoy secure, tracked doorstep delivery anywhere in Nigeria.',
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    title: 'Expert Craftsmanship',
    description:
      'Every seam, dart, corset channel, and hem is constructed with couture-grade discipline for flattering poise.',
  },
  {
    title: 'Fully Personalized Designs',
    description:
      'No cookie-cutter templates—each silhouette is drafted around your exact body proportions and personal presence.',
  },
  {
    title: 'Luxury Finishing',
    description:
      'Clean French seams, breathable linings, invisible zippers, and hand-tacked beadwork that look refined inside and out.',
  },
  {
    title: 'Quality Fabric Options',
    description:
      'Direct access to vetted French lace, handwoven Aso-Oke, lustrous silk, rich Ankara, and structured corporate crepes.',
  },
  {
    title: 'Timely Delivery',
    description:
      'Structured production milestones ensure your outfit is ready well ahead of your ceremony, boardroom, or celebration.',
  },
  {
    title: 'Trusted Since 2018',
    description:
      'Over eight years of loyal returning clients across Ibadan, Lagos, Abuja, Port Harcourt, and the Nigerian diaspora.',
  },
  {
    title: 'Excellent Customer Service',
    description:
      'Warm, responsive guidance from initial fabric pairing to final fitting checks and aftercare advice.',
  },
  {
    title: 'Nationwide Reach',
    description:
      'Seamless remote consultations and reliably packaged logistics reaching every major Nigerian city and beyond.',
  },
];

export const FEATURED_COLLECTIONS: {
  id: string;
  title: string;
  galleryCategory: Exclude<GalleryCategory, 'All'>;
  subtitle: string;
  imageUrl: string;
}[] = [
  {
    id: 'col-bridal',
    title: 'Bridal Couture',
    galleryCategory: 'Bridal Wear',
    subtitle: 'Heirloom white-wedding, reception, and traditional engagement couture crafted for unforgettable entrances.',
    imageUrl: BRAND_IMAGES.bridalLace,
  },
  {
    id: 'col-corporate',
    title: 'Corporate Wear',
    galleryCategory: 'Corporate Wear',
    subtitle: 'Architectural blazer dresses, power suits, and refined executive tailoring.',
    imageUrl: BRAND_IMAGES.corporateTailoring,
  },
  {
    id: 'col-traditional',
    title: 'Traditional Wear',
    galleryCategory: 'Native Wear',
    subtitle: 'Regal brocade damask, handwoven Aso-Oke, and modern Nigerian heritage looks.',
    imageUrl: REAL_BRAND_PHOTOS.goldDamaskFront,
  },
  {
    id: 'col-ankara',
    title: 'Ankara Collection',
    galleryCategory: 'Ankara',
    subtitle: 'Sculpted geometric wax prints tailored with signature waist detailing.',
    imageUrl: REAL_BRAND_PHOTOS.geometricAnkaraBelted,
  },
  {
    id: 'col-lace',
    title: 'Lace Collection',
    galleryCategory: 'Lace',
    subtitle: 'Corded chevron lace, Swiss eyelet cutwork, and hand-finished scalloped necklines.',
    imageUrl: REAL_BRAND_PHOTOS.emeraldChevronLace,
  },
  {
    id: 'col-occasion',
    title: 'Occasion Dresses',
    galleryCategory: 'Occasion Dresses',
    subtitle: 'Statement gowns for galas, birthdays, anniversaries, church, and owambes.',
    imageUrl: REAL_BRAND_PHOTOS.botanicalBustierGown,
  },
  {
    id: 'col-rtw',
    title: 'Ready-to-Wear',
    galleryCategory: 'Ready-to-Wear',
    subtitle: 'Effortless silk boubou sets, resort prints, and chic everyday capsules.',
    imageUrl: REAL_BRAND_PHOTOS.floralBoubouPalazzo,
  },
];

export const TESTIMONIALS = [
  {
    id: 't-1',
    quote:
      'The attention to detail was incredible. My outfit fit perfectly and exceeded my expectations.',
    author: 'Adeola Ogunleye',
    role: 'Corporate Executive · Lagos',
    occasion: 'Bespoke Gala Gown',
    rating: 5,
  },
  {
    id: 't-2',
    quote:
      'Kesh Design delivered exactly what I envisioned. Professional service and excellent finishing.',
    author: 'Dr. Bukola Adesina',
    role: 'Bride & Consultant · Ibadan',
    occasion: 'Bridal Reception Couture',
    rating: 5,
  },
  {
    id: 't-3',
    quote:
      "Every outfit I've made receives compliments. Their creativity is exceptional.",
    author: 'Chidinma Nwosu',
    role: 'Entrepreneur · Abuja',
    occasion: 'Executive & Native Wardrobe',
    rating: 5,
  },
];

export const CORE_VALUES = [
  {
    number: '01',
    title: 'Excellence',
    description:
      'We hold every stitch, drape, and fitting to uncompromising atelier standards so every woman steps out assured.',
  },
  {
    number: '02',
    title: 'Creativity',
    description:
      'We blend contemporary global silhouettes with the rich soul of Nigerian textiles to craft timeless originals.',
  },
  {
    number: '03',
    title: 'Integrity',
    description:
      'Transparent pricing, honest fabric counsel, and kept delivery promises form the foundation of every client relationship.',
  },
  {
    number: '04',
    title: 'Quality',
    description:
      'From internal fusing and boning to hand-selected fabrics, we invest in enduring craftsmanship that wears beautifully.',
  },
  {
    number: '05',
    title: 'Customer Satisfaction',
    description:
      'Your comfort, confidence, and joy when you see yourself in the mirror guide every decision inside our studio.',
  },
];

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'srv-bespoke',
    slug: 'bespoke-fashion-design',
    title: 'Bespoke Fashion Design',
    shortTitle: 'Bespoke Design',
    iconName: 'Scissors',
    tagline: 'One-of-one couture silhouettes drafted exclusively around your proportions.',
    shortDescription:
      'Original custom dressmaking designed from concept sketches and inspiration photos to immaculate final fitting.',
    overview:
      'Our flagship bespoke service translates your vision—whether a sketch, Pinterest inspiration, or fresh creative brief—into an extraordinary garment cut solely for your body. From internal corsetry and sculpted draping to delicate hand-finishing, every piece celebrates your individuality.',
    imageUrl: BRAND_IMAGES.heroCouture,
    turnaround: '10 – 18 working days',
    benefits: [
      'Individual pattern block drafted to your exact centimeter measurements',
      'Personalized neckline, sleeve, and silhouette consultation with Keshinro Funbi Adunni’s team',
      'Couture internal finishing with breathable linings and structured support',
      'Seamless remote fittings and progress updates for nationwide clients',
    ],
    process: [
      { step: 'Creative Discovery', detail: 'Share your occasion, silhouette preferences, and inspiration images.' },
      { step: 'Fabric & Sketch Lock', detail: 'Select your textile and finalize structural and embellishment details.' },
      { step: 'Precision Tailoring', detail: 'Custom pattern cutting, basting, and couture seam construction.' },
      { step: 'Quality Inspection & Delivery', detail: 'Final steaming, garment-bag packaging, and studio pickup or dispatch.' },
    ],
    faqs: [
      {
        question: 'Can I recreate or adapt an inspiration look to suit my body type?',
        answer: 'Yes. We study your inspiration references and thoughtfully refine proportions, neckline depth, and drape so the final outfit flatters your frame uniquely.',
      },
      {
        question: 'Do I need to visit Ibadan in person for a bespoke outfit?',
        answer: 'Not at all. Many of our bespoke clients order from Lagos, Abuja, Port Harcourt, and abroad using our guided CM measurement system.',
      },
    ],
    galleryCategories: ['Occasion Dresses', 'Ready-to-Wear', 'Lace'],
    orderServiceOption: 'Custom Dress',
  },
  {
    id: 'srv-corporate',
    slug: 'corporate-wear',
    title: 'Corporate Wear',
    shortTitle: 'Corporate Wear',
    iconName: 'Briefcase',
    tagline: 'Authoritative, feminine power tailoring built for executive presence.',
    shortDescription:
      'Crisp structured blazer dresses, tailored trousers, sheath dresses, and sharp workwear capsules.',
    overview:
      'Command every boardroom, conference, and client presentation in impeccably tailored corporate wear. We engineer structured shoulders, clean lapels, and comfortable all-day movement using breathable luxury crepes, suiting wools, and stretch twills.',
    imageUrl: BRAND_IMAGES.corporateTailoring,
    turnaround: '7 – 10 working days',
    benefits: [
      'Sharp structured lapels and precision waist shaping without restricting comfort',
      'Crease-resistant executive fabrics selected for Nigeria’s warm climate',
      'Coordinated capsule sets—mix-and-match blazers, midi skirts, and wide-leg trousers',
      'Consistent fit profile saved on file for effortless future reorders',
    ],
    process: [
      { step: 'Wardrobe Consultation', detail: 'Define your workplace dress code, color palette, and preferred silhouettes.' },
      { step: 'Suiting Selection', detail: 'Choose from luxury crepe, satin-lined suiting, or subtle textured weaves.' },
      { step: 'Architectural Cut', detail: 'Tailored canvas interfacing and crisp pressing for lasting structure.' },
      { step: 'Ready to Wear', detail: 'Delivered pressed and ready for your week ahead.' },
    ],
    faqs: [
      {
        question: 'Can you tailor a 5-piece corporate capsule wardrobe at once?',
        answer: 'Yes. We offer curated executive bundles so your weekly workwear transitions effortlessly from morning meetings to evening dinners.',
      },
    ],
    galleryCategories: ['Corporate Wear', 'Ready-to-Wear'],
    orderServiceOption: 'Corporate Wear',
  },
  {
    id: 'srv-traditional',
    slug: 'traditional-fashion',
    title: 'Traditional Fashion',
    shortTitle: 'Traditional Wear',
    iconName: 'Crown',
    tagline: 'Contemporary Nigerian native attire honoring heritage with modern poise.',
    shortDescription:
      'Elevated Ankara couture, beaded lace iro & buba reimaginings, Aso-Ebi masterpieces, and boubous.',
    overview:
      'Celebrate culture with sophistication. From regal metallic damask gowns and handwoven Aso-Oke sets to sculptural Ankara dresses and vibrant Adire-lace fusions, Kesh Design elevates indigenous textiles into modern heirloom pieces.',
    imageUrl: REAL_BRAND_PHOTOS.goldDamaskFront,
    turnaround: '7 – 14 working days',
    benefits: [
      'Masterful pattern alignment on bold Ankara prints and delicate lace motifs',
      'Custom Aso-Ebi styling for wedding guests, mothers of the bride, and celebrations',
      'Balanced structure combining traditional modesty with modern elegance',
      'Optional fabric sourcing for matching family or group ensembles',
    ],
    process: [
      { step: 'Textile Review', detail: 'Inspect print direction, lace scallop borders, or weave weight.' },
      { step: 'Silhouette Styling', detail: 'Design statement sleeves, peplums, wrappers, or draped trains.' },
      { step: 'Artisanal Construction', detail: 'Precise motif placement, lining, and optional hand-stoning.' },
      { step: 'Celebration Ready', detail: 'Delivered securely ahead of your owambe or cultural ceremony.' },
    ],
    faqs: [
      {
        question: 'Can I send my Aso-Ebi fabric to your Ibadan studio from another state?',
        answer: 'Yes. Clients nationwide waybill their Aso-Ebi directly to our studio, and we ship the finished outfit straight to your doorstep.',
      },
    ],
    galleryCategories: ['Native Wear', 'Ankara', 'Lace'],
    orderServiceOption: 'Traditional Wear',
  },
  {
    id: 'srv-bridal',
    slug: 'bridal-fashion',
    title: 'Bridal Fashion',
    shortTitle: 'Bridal Wear',
    iconName: 'Heart',
    tagline: 'Heirloom bridal couture crafted for the most unforgettable walk of your life.',
    shortDescription:
      'Bespoke wedding gowns, reception dresses, civil ceremony looks, bridal robes, and bridesmaid ensembles.',
    overview:
      'Every bride deserves a gown that feels effortlessly radiant and deeply personal. From hand-beaded Chantilly lace corsetry and dramatic cathedral trains to modern second-look reception dresses and traditional engagement outfits, we walk beside you through every fitting.',
    imageUrl: BRAND_IMAGES.bridalLace,
    turnaround: '3 – 6 weeks',
    benefits: [
      'Private bridal consultations and curated French lace, mikado, and tulle sourcing',
      'Sculpted internal bridal corsetry engineered for comfort through dancing',
      'Dedicated timeline covering engagement, white wedding, and reception looks',
      'Coordinated bridesmaid and bridal-party tailoring options',
    ],
    process: [
      { step: 'Bridal Vision Session', detail: 'Explore silhouettes, veils, beading density, and wedding dates.' },
      { step: 'Curated Fabric Approval', detail: 'Approve lace appliqués, ivory/champagne tones, and silk linings.' },
      { step: 'Couture Construction & Fittings', detail: 'Structured bodice build, hand appliqué placement, and precision fittings.' },
      { step: 'Bridal Garment Presentation', detail: 'Steamed, boxed, and delivered with day-of dressing tips.' },
    ],
    faqs: [
      {
        question: 'How early should I book my bridal gown with Kesh Design?',
        answer: 'We recommend booking 6 to 12 weeks before your wedding date to allow relaxed fabric curation and unhurried couture finishing.',
      },
    ],
    galleryCategories: ['Bridal Wear', 'Lace'],
    orderServiceOption: 'Bridal Wear',
  },
  {
    id: 'srv-occasion',
    slug: 'occasion-dresses',
    title: 'Occasion Dresses',
    shortTitle: 'Occasion Dresses',
    iconName: 'Sparkles',
    tagline: 'Statement evening wear designed to own every milestone moment.',
    shortDescription:
      'Red-carpet evening gowns, milestone birthday dresses, dinner silhouettes, and luxury church wear.',
    overview:
      'Whether it is a 40th birthday soirée, gala dinner, graduation banquet, or thanksgiving service, our occasion dresses balance dramatic artistry with refined wearability—crafted in silk satin, beaded tulle, botanical prints, and luxury lace.',
    imageUrl: REAL_BRAND_PHOTOS.botanicalBustierGown,
    turnaround: '10 – 14 working days',
    benefits: [
      'Dramatic couture silhouettes tailored for photogenic poise from every angle',
      'Thoughtful comfort engineering—secure straps, smooth zippers, balanced hems',
      'Custom embellishment options including crystal beading and pleated organza',
      'Timely nationwide dispatch for out-of-state events',
    ],
    process: [
      { step: 'Event Brief', detail: 'Share your venue, dress code, date, and desired mood.' },
      { step: 'Design & Swatch Pairing', detail: 'Match fabric sheen and color to complement your complexion.' },
      { step: 'Tailored Execution', detail: 'Detailed draping, pleating, and couture finishing.' },
      { step: 'Final Polish', detail: 'Quality checked and carefully packaged for travel or immediate wear.' },
    ],
    faqs: [
      {
        question: 'Do you accept express orders for upcoming birthdays or events?',
        answer: 'Express slots are occasionally available depending on our studio calendar—reach out on WhatsApp with your event date to confirm availability.',
      },
    ],
    galleryCategories: ['Occasion Dresses', 'Lace', 'Ankara'],
    orderServiceOption: 'Occasion Wear',
  },
  {
    id: 'srv-fabrics',
    slug: 'fabric-sales',
    title: 'Fabric Sales',
    shortTitle: 'Fabric Sales',
    iconName: 'Layers',
    tagline: 'Hand-selected luxury textiles vetted by professional dressmakers.',
    shortDescription:
      'Premium Ankara, French lace, silk, satin, chiffon, crepe, Aso-Oke, and bridal fabrics delivered nationwide.',
    overview:
      'Great tailoring begins with extraordinary cloth. Our Fabric Store offers textiles personally vetted by Keshinro Funbi Adunni for drape, colorfastness, weave integrity, and tactile luxury—available to purchase fabric-only or paired seamlessly with bespoke tailoring.',
    imageUrl: BRAND_IMAGES.fabricCollection,
    turnaround: '1 – 4 working days delivery',
    benefits: [
      'Designer-vetted quality—no thin, bleeding, or stiff imitations',
      'Expert yardage advice so you buy the exact length your style requires',
      'Purchase fabrics standalone or send straight to our cutting table',
      'Color-matched linings, trims, and bridal appliqués available on request',
    ],
    process: [
      { step: 'Browse Collection', detail: 'Explore Ankara, Lace, Satin, Silk, Chiffon, Crepe, Aso-Oke, and Bridal fabrics.' },
      { step: 'WhatsApp Live Swatch Check', detail: 'Request close-up daylight photos or video of fabric drape and sheen.' },
      { step: 'Yardage Confirmation', detail: 'Confirm yards needed and delivery destination.' },
      { step: 'Secure Dispatch', detail: 'Folded in protective packaging and dispatched nationwide.' },
    ],
    faqs: [
      {
        question: 'Can I buy fabrics without sewing with Kesh Design?',
        answer: 'Yes! Our Fabric Store serves both standalone fabric buyers and tailoring clients across Nigeria.',
      },
    ],
    galleryCategories: ['Fabric Collections'],
    orderServiceOption: 'Fabric Purchase',
  },
  {
    id: 'srv-consultation',
    slug: 'fashion-consultation',
    title: 'Fashion Consultation',
    shortTitle: 'Consultation',
    iconName: 'Compass',
    tagline: 'Personal styling direction, body-shape curation, and bridal/wardrobe planning.',
    shortDescription:
      'One-on-one creative advisory for silhouettes, color harmony, fabric selection, and executive wardrobe building.',
    overview:
      'Unsure which neckline elongates your frame, which fabric suits an outdoor ceremony, or how to elevate your executive wardrobe? Our Fashion Consultation pairs you directly with Kesh Design’s styling insight—available in-studio in Ibadan or remotely via WhatsApp video.',
    imageUrl: REAL_BRAND_PHOTOS.asoOkeGlamEditorial,
    turnaround: 'Scheduled within 24 – 48 hours',
    benefits: [
      'Tailored silhouette recommendations based on your proportions and lifestyle',
      'Fabric, color palette, and accessory harmony guidance for major events',
      'Curated capsule wardrobe roadmap for executives and entrepreneurs',
      'Guided remote measurement coaching so future custom orders fit effortlessly',
    ],
    process: [
      { step: 'Book Slot', detail: 'Message us on WhatsApp or via the Order page with your goals.' },
      { step: 'Style Review', detail: 'Share current wardrobe inspirations, upcoming events, and preferences.' },
      { step: 'Personalized Session', detail: 'In-studio or virtual session covering silhouettes, textiles, and fit.' },
      { step: 'Actionable Style Plan', detail: 'Walk away with fabric notes and clear bespoke recommendations.' },
    ],
    faqs: [
      {
        question: 'Can consultation sessions happen virtually if I am outside Ibadan?',
        answer: 'Yes, we conduct seamless virtual consultations via WhatsApp voice and video for clients across Nigeria and abroad.',
      },
    ],
    galleryCategories: ['Corporate Wear', 'Ready-to-Wear', 'Occasion Dresses'],
    orderServiceOption: 'Custom Dress',
  },
  {
    id: 'srv-alterations',
    slug: 'alterations-and-adjustments',
    title: 'Alterations & Adjustments',
    shortTitle: 'Alterations',
    iconName: 'Ruler',
    tagline: 'Precision tailoring refinements that make cherished garments fit like couture.',
    shortDescription:
      'Expert resizing, hem balancing, bodice restyling, zipper replacements, and bridal garment adjustments.',
    overview:
      'Even a luxury off-the-rack dress or heirloom gown only reaches its full elegance when tailored to your exact frame. We handle delicate lace resizing, waist taking-in, sleeve modifications, neckline refinements, and structured hem alterations with invisible precision.',
    imageUrl: REAL_BRAND_PHOTOS.ceoAtelierMachine,
    turnaround: '2 – 5 working days',
    benefits: [
      'Invisible seam work that preserves original designer linings and beadwork',
      'Special care for delicate silks, Chantilly lace, sequins, and bridal gowns',
      'Restyling options to modernize beloved pieces already in your closet',
      'Quick turnaround for urgent event fittings in Ibadan',
    ],
    process: [
      { step: 'Garment Assessment', detail: 'Bring your garment or share photos detailing the fit adjustment needed.' },
      { step: 'Pinning & Spec Confirmation', detail: 'Mark exact adjustments for length, bust, waist, or sleeve ease.' },
      { step: 'Precision Refit', detail: 'Careful unpicking, tailoring, and couture re-finishing.' },
      { step: 'Final Try-On', detail: 'Verify movement and comfort before taking your refreshed garment home.' },
    ],
    faqs: [
      {
        question: 'Do you alter outfits that were not originally made by Kesh Design?',
        answer: 'Yes. We provide professional alterations for ready-to-wear purchases, bridal gowns, corporate suits, and traditional wear.',
      },
    ],
    galleryCategories: ['Ready-to-Wear', 'Corporate Wear'],
    orderServiceOption: 'Alteration Service',
  },
];

export const FABRIC_STORE_ITEMS: FabricItem[] = [
  {
    id: 'fab-ankara',
    name: 'Heritage Wax & Luxe Ankara',
    category: 'Ankara',
    description:
      '100% premium cotton wax prints with rich color saturation, crisp hand-feel, and striking architectural motifs that hold pleats and sculpted silhouettes effortlessly.',
    idealFor: 'Contemporary native gowns, structured peplums, belted midi dresses, and church wear',
    originNote: 'Designer-vetted 6-yard signature cuts · Zero color bleed',
    availability: 'In Stock',
    priceGuidance: 'Available in 6-yard bundles & custom cuts',
    imageUrl: REAL_BRAND_PHOTOS.geometricAnkaraBelted,
    swatches: ['#1A3B8E', '#0E8A6E', '#C8A44D', '#FAF7F2'],
  },
  {
    id: 'fab-lace',
    name: 'French Corded, Chevron & Swiss Eyelet Lace',
    category: 'Lace',
    description:
      'Delicate floral embroidery, deep chevron corded weaves, and crisp Swiss eyelet cutwork laces sourced for refined drape and subtle luminosity.',
    idealFor: 'Aso-Ebi statements, traditional engagements, receptions, and evening gowns',
    originNote: '5-yard luxury couture cuts · Soft skin-friendly mesh backing',
    availability: 'In Stock',
    priceGuidance: 'Available per 5 yards or matched with silk lining',
    imageUrl: REAL_BRAND_PHOTOS.emeraldChevronLace,
    swatches: ['#112A24', '#FAF7F2', '#C8A44D', '#111111'],
  },
  {
    id: 'fab-satin',
    name: 'Duchess & Liquid Silk-Blend Satin',
    category: 'Satin',
    description:
      'Sumptuous luminous sheen with graceful fluidity or structured bridal body—ideal for bias-cut slip gowns, crisp bell-sleeve bubas, and draped evening silhouettes.',
    idealFor: 'Reception dresses, liquid slip gowns, silk bubas, and bridesmaid ensembles',
    originNote: 'Medium-to-heavy couture weight · Smooth matte reverse',
    availability: 'In Stock',
    priceGuidance: 'Sold per yard with color-matched lining options',
    imageUrl: REAL_BRAND_PHOTOS.mauveSatinSlipGown,
    swatches: ['#9A8A96', '#F3E5D0', '#C8A44D', '#2A2A2A'],
  },
  {
    id: 'fab-silk',
    name: 'Pure Mulberry & Printed Fluid Silk',
    category: 'Silk',
    description:
      'Feather-light, breathable silk with effortless movement and radiant editorial prints—crafted for humid Nigerian elegance from brunch to evening celebrations.',
    idealFor: 'Luxury butterfly boubous, palazzo two-piece sets, executive blouses, and resort wear',
    originNote: 'Breathable natural fiber · Elevated fluid drape',
    availability: 'Limited Edition',
    priceGuidance: 'Sold per yard · Curated seasonal shades & florals',
    imageUrl: REAL_BRAND_PHOTOS.floralBoubouPalazzo,
    swatches: ['#E04F82', '#C8A44D', '#FAF7F2', '#1C1C1C'],
  },
  {
    id: 'fab-chiffon',
    name: 'Fine Silk-Touch & Resort Print Chiffon',
    category: 'Chiffon',
    description:
      'Airy, graceful elegance that floats effortlessly with every step—perfect for flared bell sleeves, flowing resort dresses, and modest church gowns.',
    idealFor: 'Flared sleeve dresses, modest occasion layers, church wear, and daytime maxis',
    originNote: 'Sheer breathable weave · Pairs beautifully with crepe linings',
    availability: 'In Stock',
    priceGuidance: 'Sold per yard · Solids & botanical resort prints',
    imageUrl: REAL_BRAND_PHOTOS.mintPalmBellDress,
    swatches: ['#9BE3B6', '#FFFFFF', '#C8A44D', '#23302B'],
  },
  {
    id: 'fab-crepe',
    name: 'Architectural Italian & Scuba Crepe',
    category: 'Crepe',
    description:
      'Our signature executive textile: matte pebbled texture, crisp wrinkle resistance, and sculptural structure that tailors cleanly into sharp corporate silhouettes.',
    idealFor: 'Blazer dresses, executive sheath dresses, tailored trousers, and jumpsuits',
    originNote: 'Medium-heavy tailored drape · All-day crease resilience',
    availability: 'In Stock',
    priceGuidance: 'Sold per yard · Classic neutrals & jewel tones',
    imageUrl: BRAND_IMAGES.corporateTailoring,
    swatches: ['#111111', '#2F2F2F', '#EFE9DF', '#9E7E38'],
  },
  {
    id: 'fab-asooke',
    name: 'Handwoven Luxury & Metallic Aso-Oke',
    category: 'Aso-Oke',
    description:
      'Authentic Yoruba loom-woven strips in royal indigo, terracotta, and antique gold metallic threads, crafted for contemporary skirts, structured wrappers, and sculpted geles.',
    idealFor: 'Traditional bridal attire, studio Aso-Oke sets, ipele & gele ensembles',
    originNote: 'Artisan woven in South-West Nigeria · Custom palette weaving available',
    availability: 'Curated to Order',
    priceGuidance: 'Complete sets or custom woven yards on request',
    imageUrl: REAL_BRAND_PHOTOS.asoOkeGlamEditorial,
    swatches: ['#1D2E7A', '#D97B6C', '#C8A44D', '#FAF7F2'],
  },
  {
    id: 'fab-bridal',
    name: 'Bridal Couture Damask, Brocade & Lace',
    category: 'Bridal Fabrics',
    description:
      'Museum-grade ivory bridal lace, metallic gold-and-espresso brocade damask, glittery illusion mesh, and pearl-encrusted appliqués curated for white and traditional brides.',
    idealFor: 'Traditional engagement gowns, white wedding gowns, and reception couture',
    originNote: 'Curated bridal vault · Private swatch viewing available',
    availability: 'Curated to Order',
    priceGuidance: 'Bespoke bridal sourcing based on gown yardage',
    imageUrl: REAL_BRAND_PHOTOS.goldDamaskFront,
    swatches: ['#C8A44D', '#5B4028', '#FFFFFF', '#FAF7F2'],
  },
];

export const CURATED_PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'kesh-real-1',
    title: 'Royal Gold & Espresso Brocade Traditional Couture',
    category: 'Native Wear',
    subCategory: 'Traditional Engagement & Owambe',
    imageUrl: REAL_BRAND_PHOTOS.goldDamaskFront,
    aspect: 'tall',
    description:
      'Regal metallic gold and espresso brocade damask gown finished with sheer shimmering bronze illusion sleeves, structured sweetheart bodice, and sculpted bronze-gold gele.',
    craftsmanshipNote: 'Contoured traditional corset bodice paired with precision-matched brocade motifs and illusion mesh sleeves.',
    fabricUsed: 'Metallic Gold Brocade Damask & Shimmer Illusion Lace',
    source: 'curated',
    isHeroCandidate: true,
  },
  {
    id: 'kesh-real-2',
    title: 'Royal Indigo Aso-Oke & Crisp White Satin Buba Set',
    category: 'Native Wear',
    subCategory: 'Contemporary Aso-Oke Couture',
    imageUrl: REAL_BRAND_PHOTOS.asoOkeGlamEditorial,
    aspect: 'tall',
    description:
      'Modern Yoruba studio look combining a luminous white satin bell-sleeve buba with handwoven royal indigo, coral, and silver striped Aso-Oke skirt and sculpted matching gele.',
    craftsmanshipNote: 'Crisp boat-neck satin tailoring balanced with clean bias-hemmed bell sleeves and structured Aso-Oke wrap.',
    fabricUsed: 'Handwoven Striped Aso-Oke & Duchess White Satin',
    source: 'curated',
  },
  {
    id: 'kesh-real-3',
    title: 'Deep Emerald Chevron Corded Lace Bell-Sleeve Dress',
    category: 'Lace',
    subCategory: 'Luxury Lace Tailoring',
    imageUrl: REAL_BRAND_PHOTOS.emeraldChevronLace,
    aspect: 'portrait',
    description:
      'Rich forest-emerald and obsidian chevron corded lace dress detailed with a scalloped V-neckline and fluid sheer bell sleeves.',
    craftsmanshipNote: 'Hand-trimmed scalloped lace neckline with breathable nude-toned inner lining and aligned chevron seams.',
    fabricUsed: 'French Chevron Corded Lace',
    source: 'curated',
  },
  {
    id: 'kesh-real-4',
    title: 'Botanical Flame & Emerald Sweetheart Bustier Gown',
    category: 'Occasion Dresses',
    subCategory: 'Statement Evening & Birthday Wear',
    imageUrl: REAL_BRAND_PHOTOS.botanicalBustierGown,
    aspect: 'tall',
    description:
      'Tailored black, emerald, and sunset-orange botanical print bustier dress featuring ruffled shoulder straps and a delicate front keyhole tie.',
    craftsmanshipNote: 'Sculpted bust cups and structured waist seam designed for effortless poise and flattering drape.',
    fabricUsed: 'Printed Luxury Crepe & Cotton Satin Lining',
    source: 'curated',
  },
  {
    id: 'kesh-real-5',
    title: 'Cobalt & Emerald Geometric Belted Ankara Midi',
    category: 'Ankara',
    subCategory: 'Contemporary Ankara Tailoring',
    imageUrl: REAL_BRAND_PHOTOS.geometricAnkaraBelted,
    aspect: 'portrait',
    description:
      'Vibrant cobalt blue, emerald, and gold geometric Ankara dress tailored with relaxed short sleeves, tassel notch neckline, and an accent gold-trim waist sash.',
    craftsmanshipNote: 'Balanced print placement across the front bodice with artisanal tassel and metallic trim belt detailing.',
    fabricUsed: '100% Premium Heritage Wax Ankara',
    source: 'curated',
  },
  {
    id: 'kesh-real-6',
    title: 'Rose & Crimson Floral Butterfly Boubou Two-Piece',
    category: 'Ready-to-Wear',
    subCategory: 'Luxury Boubou & Palazzo Set',
    imageUrl: REAL_BRAND_PHOTOS.floralBoubouPalazzo,
    aspect: 'tall',
    description:
      'Effortlessly fluid floral printed silk-chiffon draped kaftan top paired with matching wide-leg palazzo trousers and a coordinated headwrap.',
    craftsmanshipNote: 'Billowing winged drape cut for airy elegance, movement, and all-day Nigerian climate comfort.',
    fabricUsed: 'Printed Fluid Silk-Chiffon',
    source: 'curated',
  },
  {
    id: 'kesh-real-7',
    title: 'Traditional Engagement Gold Damask & Illusion Gown',
    category: 'Bridal Wear',
    subCategory: 'Traditional Bridal Couture',
    imageUrl: REAL_BRAND_PHOTOS.goldDamaskProfile,
    aspect: 'tall',
    description:
      'Close-up profile of our gold and espresso traditional bridal ensemble showcasing sheer beaded bronze sleeves, sweetheart neckline framing, and royal coral jewelry harmony.',
    craftsmanshipNote: 'Custom-fitted bodice with sheer bronze lace sleeves and crisp damask pattern alignment.',
    fabricUsed: 'Gold Brocade Damask & Beaded Bronze Net Lace',
    source: 'curated',
  },
  {
    id: 'kesh-real-8',
    title: 'Full-Length Indigo Aso-Oke & White Satin Ensemble',
    category: 'Native Wear',
    subCategory: 'Modern Heritage Set',
    imageUrl: REAL_BRAND_PHOTOS.asoOkeFullLength,
    aspect: 'tall',
    description:
      'Full silhouette presentation of the contemporary Aso-Oke pencil skirt paired with a luminous white satin buba and matching hand-tied gele.',
    craftsmanshipNote: 'Tailored Aso-Oke darting for a sleek sculpted hip line without bulk.',
    fabricUsed: 'Loom-Woven Aso-Oke & White Silk Satin',
    source: 'curated',
  },
  {
    id: 'kesh-real-9',
    title: 'Liquid Mauve Satin Maxi Slip with Sheer Mesh Overlay',
    category: 'Occasion Dresses',
    subCategory: 'Contemporary Evening & Brunch Couture',
    imageUrl: REAL_BRAND_PHOTOS.mauveSatinSlipGown,
    aspect: 'tall',
    description:
      'Floor-grazing metallic mauve liquid satin slip dress styled with a crisp cropped white mesh shrug and subtle side slits for graceful movement.',
    craftsmanshipNote: 'Bias-inspired skim cut with clean rolled hems and understated side walking slits.',
    fabricUsed: 'Luminous Mauve Liquid Satin & Structured White Mesh',
    source: 'curated',
  },
  {
    id: 'kesh-real-10',
    title: 'Purple & Indigo Hand-Dyed Adire Eyelet Yoke Dress',
    category: 'Native Wear',
    subCategory: 'Artisanal Adire Fusion',
    imageUrl: REAL_BRAND_PHOTOS.adireLaceYokeUpright,
    aspect: 'tall',
    description:
      'Vibrant violet and cobalt hand-dyed Adire shift dress elevated with a crisp white Swiss eyelet lace bib yoke and twin braided white tassels.',
    craftsmanshipNote: 'Clean contrast yoke inset joining delicate eyelet cotton seamlessly with vibrant hand-dyed Adire.',
    fabricUsed: 'Artisanal Hand-Dyed Adire & White Swiss Eyelet Lace',
    source: 'curated',
  },
  {
    id: 'kesh-real-11',
    title: 'Mint Botanical Palm Flared-Sleeve Resort Dress',
    category: 'Ready-to-Wear',
    subCategory: 'Resort & Casual Chic',
    imageUrl: REAL_BRAND_PHOTOS.mintPalmBellDress,
    aspect: 'tall',
    description:
      'Breezy pastel mint dress accented with dramatic monochrome tropical palm prints cascading along the flared bell sleeves and asymmetric hem panel.',
    craftsmanshipNote: 'Border-print engineering aligning the palm motif across both flared cuffs and skirt panel.',
    fabricUsed: 'Border-Printed Silk-Touch Crepe Chiffon',
    source: 'curated',
  },
  {
    id: 'kesh-real-12',
    title: 'Blush Hibiscus Modest Floor-Length Maxi Gown',
    category: 'Occasion Dresses',
    subCategory: 'Church & Modest Celebration Wear',
    imageUrl: REAL_BRAND_PHOTOS.pinkFloralMaxi,
    aspect: 'tall',
    description:
      'Graceful modest floor-length dress in romantic blush-pink hibiscus print with tailored short sleeves, softly gathered waist, and coordinated headwrap.',
    craftsmanshipNote: 'Full sweeping A-line skirt cut for poised modesty and effortless comfort at daytime ceremonies.',
    fabricUsed: 'Soft Printed Cotton-Chiffon Blend',
    source: 'curated',
  },
  {
    id: 'kesh-real-13',
    title: 'Traditional Bridal Aso-Oke & Pearl Glam Portrait',
    category: 'Bridal Wear',
    subCategory: 'Traditional Bridal Styling',
    imageUrl: REAL_BRAND_PHOTOS.asoOkeGlamCloseup,
    aspect: 'tall',
    description:
      'Radiant bridal styling portrait featuring Kesh Design’s luminous white satin buba neckline paired with handwoven indigo-and-terracotta Aso-Oke gele and layered beads.',
    craftsmanshipNote: 'Refined wide boat neckline engineered to frame traditional bridal coral beads gracefully.',
    fabricUsed: 'Duchess White Satin & Handwoven Aso-Oke',
    source: 'curated',
  },
  {
    id: 'kesh-real-14',
    title: 'Bespoke White Swiss Eyelet Cutwork Lace (Founder’s Atelier)',
    category: 'Lace',
    subCategory: 'Founder’s Personal Craft',
    imageUrl: REAL_BRAND_PHOTOS.ceoAtelierMachine,
    aspect: 'tall',
    description:
      'Creative Director Keshinro Funbi Adunni in our Ibadan studio beside her sewing machine, wearing a crisp bespoke white Swiss eyelet cutwork lace boubou.',
    craftsmanshipNote: 'Delicate scalloped V-neck edging finished directly in-house at our Ibadan atelier.',
    fabricUsed: 'Premium White Swiss Dry-Lace Eyelet Cotton',
    source: 'curated',
    isBehindTheScenes: true,
  },
  {
    id: 'kesh-real-15',
    title: 'White Eyelet Cutwork Lace Close-Up Detail',
    category: 'Lace',
    subCategory: 'Bespoke Eyelet Tailoring',
    imageUrl: REAL_BRAND_PHOTOS.ceoWhiteLaceAngle,
    aspect: 'portrait',
    description:
      'Intricate circular eyelet embroidery and soft scalloped neckline finishing in luminous pure white dry lace worn by Founder Keshinro Funbi Adunni.',
    craftsmanshipNote: 'Soft-faced neckline seams preserving the delicate open-work lace geometry.',
    fabricUsed: 'Swiss Cutwork Eyelet Cotton Lace',
    source: 'curated',
  },
  {
    id: 'kesh-real-16',
    title: 'Sunset Abstract Print Flowing Maxi Skirt Set',
    category: 'Ready-to-Wear',
    subCategory: 'Everyday Effortless Chic',
    imageUrl: REAL_BRAND_PHOTOS.sunsetTieDyeSkirt,
    aspect: 'portrait',
    description:
      'Fluid amber, coral, and cream painterly print maxi skirt tailored with a flattering high waist and paired effortlessly with a sleek black fitted tee.',
    craftsmanshipNote: 'Clean concealed waist finish and airy panel flare for relaxed weekend polish.',
    fabricUsed: 'Printed Fluid Viscose-Crepe',
    source: 'curated',
  },
  {
    id: 'kesh-real-17',
    title: 'Cobalt & Noir Floral Tailored Sleeveless Top',
    category: 'Ready-to-Wear',
    subCategory: 'Smart Casual Capsule',
    imageUrl: REAL_BRAND_PHOTOS.blueFloralPeplumTop,
    aspect: 'tall',
    description:
      'Crisp sleeveless royal blue and onyx botanical print top accented with a vertical contrast placket and subtle front keyhole neckline.',
    craftsmanshipNote: 'Clean armhole binding and centered vertical motif alignment for a polished smart-casual finish.',
    fabricUsed: 'Structured Printed Cotton-Crepe',
    source: 'curated',
  },
  {
    id: 'kesh-real-18',
    title: 'Violet & Royal Adire Casual Shift Dress',
    category: 'Ready-to-Wear',
    subCategory: 'Weekend Native Chic',
    imageUrl: REAL_BRAND_PHOTOS.adireLaceYokeCandid,
    aspect: 'portrait',
    description:
      'Playful lifestyle view of our knee-length purple and royal blue Adire dress featuring crisp white eyelet lace paneling and hand-knotted tassels.',
    craftsmanshipNote: 'Relaxed shift tailoring with reinforced tassel ties and breathable cotton comfort.',
    fabricUsed: 'Hand-Dyed Adire Cotton & Eyelet Lace',
    source: 'curated',
  },
  {
    id: 'kesh-real-19',
    title: 'Signature White Eyelet Atelier Portrait',
    category: 'Lace',
    subCategory: 'Founder’s Signature Look',
    imageUrl: REAL_BRAND_PHOTOS.ceoWhiteLaceFront,
    aspect: 'portrait',
    description:
      'Front portrait showcasing the structured drape and intricate medallion eyelet pattern of Kesh Design’s signature white dry-lace craftsmanship.',
    craftsmanshipNote: 'Precision motif symmetry across shoulder and neckline panels.',
    fabricUsed: 'Premium White Swiss Eyelet Lace',
    source: 'curated',
  },
  {
    id: 'curated-1',
    title: 'Ivory & Champagne Sculpted Couture Gown',
    category: 'Occasion Dresses',
    subCategory: 'Couture Evening Wear',
    imageUrl: BRAND_IMAGES.heroCouture,
    aspect: 'tall',
    description:
      'Architectural draped ivory silk shoulders paired with an intricately gold-embroidered corseted bodice and fluid sweeping train.',
    craftsmanshipNote: 'Hand-beaded metallic embroidery with 14-boning internal couture corset.',
    fabricUsed: 'Duchess Ivory Silk & Hand-Beaded Champagne Tulle',
    source: 'curated',
    isHeroCandidate: true,
  },
  {
    id: 'curated-2',
    title: 'The Adunni Executive Blazer Dress',
    category: 'Corporate Wear',
    subCategory: 'Boardroom Tailoring',
    imageUrl: BRAND_IMAGES.corporateTailoring,
    aspect: 'portrait',
    description:
      'Double-breasted matte black tailored blazer dress featuring sculpted lapels, brushed gold buttons, and an elongated cinched waist.',
    craftsmanshipNote: 'Canvas-interfaced peak lapels with breathable satin lining.',
    fabricUsed: 'Architectural Italian Matte Crepe',
    source: 'curated',
  },
  {
    id: 'curated-4',
    title: 'Luminous Ivory Chantilly White Wedding Gown',
    category: 'Bridal Wear',
    subCategory: 'White Wedding Couture',
    imageUrl: BRAND_IMAGES.bridalLace,
    aspect: 'tall',
    description:
      'Timeless hand-beaded French Chantilly lace corset wedding gown enriched with delicate champagne botanical embroidery and sheer cathedral veil.',
    craftsmanshipNote: 'Over 45 hours of hand-placed lace appliqué along bodice and train.',
    fabricUsed: 'French Chantilly Lace & Silk Illusion Tulle',
    source: 'curated',
  },
  {
    id: 'curated-5',
    title: 'Curated Atelier Textile Vault',
    category: 'Fabric Collections',
    subCategory: 'Luxury Fabrics',
    imageUrl: BRAND_IMAGES.fabricCollection,
    aspect: 'landscape',
    description:
      'Handwoven metallic gold Aso-Oke, ivory beaded French lace, liquid champagne satin, and geometric gold-on-black Ankara ready for bespoke cutting.',
    craftsmanshipNote: 'Personally vetted for weave density, drape, and enduring colorfastness.',
    fabricUsed: 'Aso-Oke, French Lace, Silk Satin & Ankara',
    source: 'curated',
  },
  {
    id: 'curated-6',
    title: 'Ibadan Atelier Draping & Pattern Study',
    category: 'Fabric Collections',
    subCategory: 'Behind The Craft',
    imageUrl: BRAND_IMAGES.atelierStudio,
    aspect: 'landscape',
    description:
      'Inside the Kesh Design studio where fluid ivory silk crepe is hand-draped on the dress form alongside original silhouette sketches and swatch books.',
    craftsmanshipNote: 'Bespoke bias draping before final pattern transfer.',
    fabricUsed: 'Ivory Silk Crepe & Natural Linen',
    source: 'curated',
    isBehindTheScenes: true,
  },
];

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Corporate Wear',
  'Native Wear',
  'Ankara',
  'Lace',
  'Bridal Wear',
  'Occasion Dresses',
  'Ready-to-Wear',
  'Fabric Collections',
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Ordering & Timing',
    question: 'How long does sewing take?',
    answer:
      'Standard bespoke outfits, corporate wear, and traditional styles typically take 7 to 14 working days depending on intricate detailing. Bridal couture and heavily hand-beaded occasion gowns require 3 to 6 weeks. We always confirm your exact ready date before production begins.',
  },
  {
    id: 'faq-2',
    category: 'Delivery & Nationwide',
    question: 'Can I order outside Ibadan?',
    answer:
      'Yes! While our flagship atelier is in Ibadan, Oyo State, we proudly serve clients across Lagos, Abuja, Port Harcourt, Benin City, Enugu, Kano, Kaduna, Warri, Abeokuta, and nationwide. Consultations, measurements, fabric approvals, and doorstep deliveries are handled smoothly online.',
  },
  {
    id: 'faq-3',
    category: 'Fabrics & Sourcing',
    question: 'Can you source fabrics?',
    answer:
      'Absolutely. Simply select "I Need Kesh Design To Supply Fabric" on the Order page, specify your fabric type, color palette, and budget, and our team will send crisp daylight photos and videos of vetted swatches on WhatsApp for your approval before cutting.',
  },
  {
    id: 'faq-4',
    category: 'Fabrics & Sourcing',
    question: 'Can I buy fabrics only?',
    answer:
      'Yes. You are welcome to purchase any textile from our Fabric Store—Ankara, Lace, Satin, Silk, Chiffon, Crepe, Aso-Oke, or Bridal Fabrics—without booking tailoring. We package and deliver fabric-only orders nationwide.',
  },
  {
    id: 'faq-5',
    category: 'Ordering & Timing',
    question: 'Do you offer bridal services?',
    answer:
      'Yes. Kesh Design offers full bridal fashion services including white wedding gowns, traditional engagement outfits, reception second-look dresses, civil ceremony ensembles, bridal robes, and coordinated bridesmaid tailoring.',
  },
  {
    id: 'faq-6',
    category: 'Measurements & Fit',
    question: 'How do I submit measurements?',
    answer:
      'You can enter all 16 centimeter (CM) measurements directly in our Order Now form using our illustrated Measurement Guide Modal. If you are unsure how to take them, simply check "I Need Measurement Assistance" and we will guide you via WhatsApp video or schedule an in-studio session.',
  },
  {
    id: 'faq-7',
    category: 'Ordering & Timing',
    question: 'Can I upload inspiration photos?',
    answer:
      'Yes! On our Order Now page, you can select looks directly from our Gallery or drag and drop up to 10 inspiration files (JPG, PNG, WEBP, or PDF) so we understand your preferred neckline, sleeves, length, and overall aesthetic.',
  },
  {
    id: 'faq-8',
    category: 'Delivery & Nationwide',
    question: 'How does delivery work?',
    answer:
      'Clients in Ibadan can choose convenient Studio Pickup or doorstep dispatch. For clients in other states across Nigeria, we ship in protective garment packaging through reliable logistics partners and share dispatch updates right up to doorstep arrival.',
  },
  {
    id: 'faq-9',
    category: 'Measurements & Fit',
    question: 'Can I request alterations?',
    answer:
      'Yes. We offer professional alterations and adjustments for both Kesh Design garments and external ready-to-wear or occasion outfits—including resizing, hemming, neckline modifications, and subtle restyling.',
  },
];

export const NATIONWIDE_DELIVERY_AREAS = [
  'Ibadan',
  'Lagos',
  'Abuja',
  'Port Harcourt',
  'Benin City',
  'Enugu',
  'Kano',
  'Kaduna',
  'Warri',
  'Abeokuta',
  'Nationwide',
];

export const NATIONWIDE_DELIVERY_BENEFITS = [
  {
    title: 'Secure Packaging',
    description: 'Steamed, tissue-wrapped, and protected inside dust-proof garment sleeves.',
  },
  {
    title: 'Doorstep Delivery',
    description: 'Direct home or office delivery arranged at your preferred receiving address.',
  },
  {
    title: 'Reliable Logistics',
    description: 'Vetted interstate couriers trusted for delicate bridal and couture parcels.',
  },
  {
    title: 'Order Updates',
    description: 'Proactive WhatsApp dispatch confirmations and tracking milestones until arrival.',
  },
];

export const ORDER_SERVICE_OPTIONS: OrderServiceType[] = [
  'Custom Dress',
  'Corporate Wear',
  'Traditional Wear',
  'Bridal Wear',
  'Occasion Wear',
  'Fabric Purchase',
  'Alteration Service',
];

export const STYLE_CATEGORY_OPTIONS: StyleCategoryOption[] = [
  'Corporate Wear',
  'Ankara Style',
  'Lace Style',
  'Native Wear',
  'Bridal Wear',
  'Reception Dress',
  'Birthday Outfit',
  'Church Wear',
  'Casual Chic',
  'Custom Design',
];

export const FABRIC_SUPPLY_OPTIONS = [
  'Ankara',
  'Lace',
  'Satin',
  'Silk',
  'Chiffon',
  'Crepe',
  'Aso-Oke',
  'Other',
];

export const BUDGET_RANGES = [
  '₦35,000 – ₦65,000',
  '₦65,000 – ₦120,000',
  '₦120,000 – ₦250,000',
  '₦250,000 – ₦500,000',
  '₦500,000+ (Bridal & Couture)',
  'Flexible / Advise During Consultation',
];

export const MEASUREMENT_GUIDE_FIELDS: {
  key: keyof MeasurementFields;
  label: string;
  placeholder: string;
  zone: 'upper' | 'length' | 'sleeve';
  tip: string;
}[] = [
  {
    key: 'bust',
    label: 'Bust',
    placeholder: 'e.g. 92',
    zone: 'upper',
    tip: 'Measure horizontally around the fullest part of your chest over a well-fitted bra.',
  },
  {
    key: 'underBust',
    label: 'Under Bust',
    placeholder: 'e.g. 78',
    zone: 'upper',
    tip: 'Measure snugly around your ribcage directly beneath the bust line.',
  },
  {
    key: 'bustSpan',
    label: 'Bust Span',
    placeholder: 'e.g. 19',
    zone: 'upper',
    tip: 'Measure horizontally from one bust apex point to the other.',
  },
  {
    key: 'waist',
    label: 'Waist',
    placeholder: 'e.g. 74',
    zone: 'upper',
    tip: 'Measure around your natural narrowest waistline above the belly button without pulling tight.',
  },
  {
    key: 'hips',
    label: 'Hips',
    placeholder: 'e.g. 104',
    zone: 'upper',
    tip: 'Stand with feet together and measure around the fullest part of your hips and seat.',
  },
  {
    key: 'shoulder',
    label: 'Shoulder',
    placeholder: 'e.g. 39',
    zone: 'upper',
    tip: 'Measure across the upper back from one shoulder bone edge to the other.',
  },
  {
    key: 'shoulderToBust',
    label: 'Shoulder to Bust',
    placeholder: 'e.g. 26',
    zone: 'length',
    tip: 'Measure straight down from the highest point of the shoulder next to the neck to the bust apex.',
  },
  {
    key: 'shoulderToWaist',
    label: 'Shoulder to Waist',
    placeholder: 'e.g. 42',
    zone: 'length',
    tip: 'Measure from the top shoulder point over the bust down to your natural waistline.',
  },
  {
    key: 'shoulderToKnee',
    label: 'Shoulder to Knee',
    placeholder: 'e.g. 102',
    zone: 'length',
    tip: 'Measure from the shoulder point straight down to the center of your knee.',
  },
  {
    key: 'shoulderToFloor',
    label: 'Shoulder to Floor',
    placeholder: 'e.g. 152',
    zone: 'length',
    tip: 'Stand barefoot or in your event heels and measure from shoulder point straight to the floor.',
  },
  {
    key: 'sleeveLength',
    label: 'Sleeve Length',
    placeholder: 'e.g. 58',
    zone: 'sleeve',
    tip: 'With arm slightly bent, measure from the shoulder tip to your desired sleeve end or wrist.',
  },
  {
    key: 'armCircumference',
    label: 'Arm Circumference',
    placeholder: 'e.g. 30',
    zone: 'sleeve',
    tip: 'Measure around the fullest part of your upper arm (bicep) with arm relaxed.',
  },
  {
    key: 'armhole',
    label: 'Armhole',
    placeholder: 'e.g. 42',
    zone: 'sleeve',
    tip: 'Loop the tape gently from the top of the shoulder under the armpit and back to the start.',
  },
  {
    key: 'neckSize',
    label: 'Neck Size',
    placeholder: 'e.g. 36',
    zone: 'upper',
    tip: 'Measure comfortably around the base of your neck leaving one finger of breathing ease.',
  },
  {
    key: 'thighCircumference',
    label: 'Thigh Circumference',
    placeholder: 'e.g. 58',
    zone: 'length',
    tip: 'Measure horizontally around the fullest part of your upper thigh for trousers or fitted skirts.',
  },
  {
    key: 'height',
    label: 'Height',
    placeholder: 'e.g. 168',
    zone: 'length',
    tip: 'Stand straight against a wall barefoot and note your full height in centimeters.',
  },
];

export const EMPTY_MEASUREMENTS: MeasurementFields = {
  bust: '',
  underBust: '',
  bustSpan: '',
  waist: '',
  hips: '',
  shoulder: '',
  shoulderToBust: '',
  shoulderToWaist: '',
  shoulderToKnee: '',
  shoulderToFloor: '',
  sleeveLength: '',
  armCircumference: '',
  armhole: '',
  neckSize: '',
  thighCircumference: '',
  height: '',
};

export const INITIAL_ORDER_STATE: OrderFormState = {
  fullName: '',
  phoneNumber: '',
  whatsappNumber: '',
  email: '',
  deliveryAddress: '',
  city: '',
  state: 'Oyo State',
  country: 'Nigeria',

  serviceType: 'Custom Dress',
  occasionType: '',
  eventDate: '',
  budgetRange: '₦65,000 – ₦120,000',
  preferredDeliveryDate: '',

  preferredStyleCategory: 'Custom Design',
  selectedGalleryIds: [],
  styleNotes: '',

  needMeasurementAssistance: false,
  measurements: { ...EMPTY_MEASUREMENTS },

  fabricOption: 'supply-fabric',
  fabricType: 'Lace',
  colorPreference: '',
  fabricBudget: '',
  fabricNotes: '',

  deliveryMethod: 'home-delivery',
  recipientName: '',
  recipientPhone: '',
  deliveryFullAddress: '',
  deliveryState: 'Oyo State',
  landmark: '',
};
