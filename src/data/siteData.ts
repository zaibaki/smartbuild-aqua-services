export interface CoreServiceCard {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  image: string;
  serviceName: string;
}

export interface FieldVideoItem {
  id: string;
  title: string;
  county: string;
  depth: string;
  src: string;
  poster: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  location: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const CORE_SERVICES: CoreServiceCard[] = [
  {
    id: 'site-analysis',
    title: 'SITE ANALYSIS',
    subtitle:
      'WRA-compliant geophysical resistivity surveys across Kenya to pinpoint viable aquifers and target depth before mobilizing a rig.',
    tag: '2–3 Days',
    image: '/media/video4-poster.jpg',
    serviceName: 'Hydrogeological Site Analysis',
  },
  {
    id: 'borehole-drilling',
    title: 'BOREHOLE DRILLING',
    subtitle:
      'Deep rotary and DTH rock drilling up to 350m with Class-D uPVC casing, river gravel packing, and 24-hour yield testing.',
    tag: 'Up to 350m',
    image: '/media/borehole-rig-geyser.jpg',
    serviceName: 'Borehole Drilling & Casing',
  },
  {
    id: 'pipelines-plumbing',
    title: 'PIPELINES & PLUMBING',
    subtitle:
      'PN16 HDPE trenching and reticulation, elevated steel tank towers, solar submersible pumps, and estate plumbing systems.',
    tag: 'Turnkey',
    image: '/media/borehole-water-strike.jpg',
    serviceName: 'Water Pipeline & Reticulation',
  },
];

export const FIELD_VIDEOS: FieldVideoItem[] = [
  {
    id: 'vid-casing',
    title: 'Simultaneous PVC Casing',
    county: 'Nakuru County',
    depth: '142m',
    src: '/media/video1-casing.mp4',
    poster: '/media/video1-poster.jpg',
  },
  {
    id: 'vid-rig',
    title: 'High-Pressure Aquifer Hit',
    county: 'Kiambu County',
    depth: '185m',
    src: '/media/video2-rig.mp4',
    poster: '/media/video2-poster.jpg',
  },
  {
    id: 'vid-drilling',
    title: 'Rotary Borehole Flushing',
    county: 'Machakos County',
    depth: '210m',
    src: '/media/video3-drilling.mp4',
    poster: '/media/video3-poster.jpg',
  },
  {
    id: 'vid-water',
    title: 'Truck Rig Deployment',
    county: 'Naivasha Valley',
    depth: '165m',
    src: '/media/video4-water.mp4',
    poster: '/media/video4-poster.jpg',
  },
];

export const KENYA_STATS = [
  { value: '12+', label: 'Years Drilling in Kenya' },
  { value: '850+', label: 'Boreholes Completed' },
  { value: '47', label: 'Counties Served' },
  { value: 'WRA', label: 'Licensed & NEMA Compliant' },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    quote:
      'Smartbuild mapped our Ruiru plot accurately, drilled to 180 meters, and handled the entire WRA permit and solar pump installation cleanly.',
    name: 'David Kamau',
    location: 'Ruiru, Kiambu',
  },
  {
    id: 't2',
    quote:
      'Their simultaneous casing rig saved our Naivasha farm borehole in loose volcanic soil. Reliable water flow every single day since handover.',
    name: 'Grace Wanjiku',
    location: 'Naivasha, Nakuru',
  },
  {
    id: 't3',
    quote:
      'From trenching 1.5km of HDPE pipe to setting up our elevated tank and brass booster valves, their plumbing crew worked on time and on budget.',
    name: 'Samuel Ochieng',
    location: 'Syokimau, Machakos',
  },
];

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How much does a borehole hydrogeological survey cost in Kenya?',
    answer:
      'A standard WRA-compliant hydrogeological and geophysical site survey ranges from KES 25,000 to KES 45,000 depending on county distance and parcel size, delivered with a stamped technical report in 2–3 days.',
  },
  {
    id: 'faq-2',
    question: 'Do you handle WRA and NEMA borehole permits?',
    answer:
      'Yes. We prepare and submit Water Resources Authority (WRA) authorization applications and NEMA Environmental Impact Assessment reports on your behalf before drilling begins.',
  },
  {
    id: 'faq-3',
    question: 'Which counties do your drilling and plumbing teams cover?',
    answer:
      'Our mobile rigs and plumbing crews deploy nationwide from Nairobi across Kiambu, Kajiado, Machakos, Nakuru, Naivasha, Nyeri, Nanyuki, Eldoret, Kisumu, and the Coast.',
  },
  {
    id: 'faq-4',
    question: 'Can I buy plumbing pipes, pumps, or valves directly from you?',
    answer:
      'Yes. Visit our Plumbing Shop in the top navigation bar to order submersible pumps, HDPE pipe rolls, and brass valves in KES with same-day Nairobi dispatch or upcountry courier.',
  },
];

export interface SiteSettings {
  notificationEmail: string;
  contactPhone: string;
  headBranch: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  notificationEmail: 'trizahmbuti@gmail.com',
  contactPhone: '0723322280',
  headBranch: 'Nakuru',
};

export const KENYAN_COUNTIES = [
  'Nakuru & Naivasha',
  'Nairobi County',
  'Kiambu (Ruiru / Kikuyu / Thika)',
  'Kajiado (Kitengela / Ongata Rongai)',
  'Machakos (Syokimau / Athi River)',
  'Laikipia (Nanyuki)',
  'Uasin Gishu (Eldoret)',
  'Mombasa & Kilifi',
  'Other Kenyan County',
];
