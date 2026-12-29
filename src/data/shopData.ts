export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  priceKes: number;
  unit: string;
  image: string;
  shortDesc: string;
  specs: ProductSpec[];
  stockQty: number;
  isActive: boolean;
  sortOrder: number;
}

export const FALLBACK_SHOP_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-sub-pump-15',
    sku: 'SBA-PMP-150',
    name: '1.5HP Submersible Borehole Pump',
    category: 'Pumps',
    priceKes: 58500,
    unit: 'Complete with control box',
    image: '/shop/submersible-pump.jpg',
    shortDesc:
      'Standard 4-inch stainless steel borehole water pump built for 80m–145m domestic and farm wells across Kenya.',
    specs: [
      { label: 'Max Head', value: '145 Meters' },
      { label: 'Flow Rate', value: '6,200 L/hr' },
      { label: 'Outlet', value: '1.5" Brass' },
      { label: 'Warranty', value: '24 Months' },
    ],
    stockQty: 18,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'prod-hdpe-roll',
    sku: 'SBA-HDP-50P',
    name: 'PN16 HDPE Water Pipe Roll (50mm × 100m)',
    category: 'Pipes',
    priceKes: 29000,
    unit: 'Per 100m coil + 2 couplers',
    image: '/shop/hdpe-pipeline-roll.jpg',
    shortDesc:
      'Heavy-duty black PE100 high-pressure water supply roll for borehole-to-tank lines, estates, and farm irrigation.',
    specs: [
      { label: 'Diameter', value: '50mm (1.5")' },
      { label: 'Pressure', value: 'PN16 (16 Bar)' },
      { label: 'Length', value: '100 Meters' },
      { label: 'Grade', value: 'PE100 Virgin' },
    ],
    stockQty: 24,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'prod-brass-valves',
    sku: 'SBA-VLV-BR4',
    name: 'Brass Gate Valve, Check Valve & Gauge Kit',
    category: 'Valves & Fittings',
    priceKes: 6800,
    unit: 'Per 4-piece wellhead kit',
    image: '/shop/brass-valves-kit.jpg',
    shortDesc:
      'Everyday forged brass plumbing control set with isolation gate valve, non-return check valve, elbow, and pressure gauge.',
    specs: [
      { label: 'Thread', value: '1.5" Standard' },
      { label: 'Material', value: 'Forged Brass' },
      { label: 'Pressure', value: 'Up to 20 Bar' },
      { label: 'Gauge', value: '0–16 Bar' },
    ],
    stockQty: 45,
    isActive: true,
    sortOrder: 3,
  },
];
