export interface SamplePackageItem {
  id: string;
  title: string;
  priceText: string;
  description: string;
  category: string;
  targetUrl: string;
  isDemo: boolean;
  duration?: string;
  included?: string;
}

export const SAMPLE_PACKAGE_CARDS: SamplePackageItem[] = [
  {
    id: "pkg-1",
    title: "Munnar Misty Tea Trail",
    priceText: "₹ 8,999 Sample",
    description: "3 Nights / 4 Days covering tea plantations and waterfalls.",
    category: "Munnar",
    targetUrl: "/packages?loc=munnar",
    isDemo: true,
    duration: "4 Days / 3 Nights",
    included: "Sedan transfer + Plantation bungalow stay"
  },
  {
    id: "pkg-2",
    title: "Vembanad Houseboat Voyage",
    priceText: "₹ 11,499 Sample",
    description: "2 Nights / 3 Days luxury backwater cruise with meals.",
    category: "Alappuzha",
    targetUrl: "/packages?loc=alappuzha",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Houseboat cruise + Traditional Kerala meals"
  },
  {
    id: "pkg-3",
    title: "Fort Kochi Heritage & Spice",
    priceText: "₹ 6,499 Sample",
    description: "2 Nights / 3 Days colonial walking tour and harbour sunsets.",
    category: "Kochi",
    targetUrl: "/packages?loc=kochi",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Heritage stay + Guided walking tour"
  },
  {
    id: "pkg-4",
    title: "Wayanad Rainforest Explorer",
    priceText: "₹ 9,800 Sample",
    description: "3 Nights / 4 Days wildlife safaris and bamboo rafting.",
    category: "Wayanad",
    targetUrl: "/packages?loc=wayanad",
    isDemo: true,
    duration: "4 Days / 3 Nights",
    included: "4x4 ghat transfers + Rainforest treehouse stay"
  }
];
