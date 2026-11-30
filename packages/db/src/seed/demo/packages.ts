export interface SamplePackageItem {
  id: string;
  title: string;
  priceText: string;
  description: string;
  category: string;
  targetUrl: string;
  isDemo: boolean;
  imageUrl?: string;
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
    imageUrl: "/photos/munnar-tea-stream.jpg",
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
    imageUrl: "/photos/houseboat-sunset-silhouette.jpg",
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
  },
  {
    id: "pkg-5",
    title: "Kovalam Lighthouse & Coastal Escape",
    priceText: "₹ 7,500 Sample",
    description: "2 Nights / 3 Days beach promenade walks and catamaran sunset ride.",
    category: "Kovalam",
    imageUrl: "/photos/kovalam-lighthouse-bay.jpg",
    targetUrl: "/packages?loc=kovalam",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Airport transfer + Beachfront resort stay"
  },
  {
    id: "pkg-6",
    title: "Kumarakom Bird Haven & Lagoon Voyage",
    priceText: "₹ 10,200 Sample",
    description: "3 Nights / 4 Days tranquil canoe trails and Vembanad lake sunset cruise.",
    category: "Kumarakom",
    imageUrl: "/photos/houseboat-palms-canal.jpg",
    targetUrl: "/packages?loc=kumarakom",
    isDemo: true,
    duration: "4 Days / 3 Nights",
    included: "Private canoe guide + Heritage lakeside villa"
  },
  {
    id: "pkg-7",
    title: "Varkala Cliffside & Mineral Spring Trail",
    priceText: "₹ 6,800 Sample",
    description: "2 Nights / 3 Days cliff walks, yoga meditation and Papanasam beach dip.",
    category: "Varkala",
    targetUrl: "/packages?loc=varkala",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Station transfer + Cliff-edge boutique stay"
  },
  {
    id: "pkg-8",
    title: "Eravikulam & Anamudi Tea Trek",
    priceText: "₹ 8,400 Sample",
    description: "3 Nights / 4 Days guided high-altitude grassland treks in Munnar.",
    category: "Munnar",
    targetUrl: "/packages?loc=munnar",
    isDemo: true,
    duration: "4 Days / 3 Nights",
    included: "4x4 transfers + Hill cottage accommodation"
  }
];
