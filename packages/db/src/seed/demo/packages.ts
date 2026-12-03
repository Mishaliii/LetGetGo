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
  // --- 1. Alappuzha (4 Cards) ---
  {
    id: "pkg-alp-1",
    title: "Vembanad Houseboat Voyage",
    priceText: "₹ 11,499 Sample",
    description: "2 Nights / 3 Days private backwater cruise with traditional Kerala meals.",
    category: "Alappuzha",
    imageUrl: "/photos/houseboat-sunset-silhouette.jpg",
    targetUrl: "/packages?loc=alappuzha",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Houseboat cruise + Traditional Kerala meals"
  },
  {
    id: "pkg-alp-2",
    title: "Kuttanad Backwater Canoe Trail",
    priceText: "₹ 6,200 Sample",
    description: "1 Night / 2 Days narrow-canal shikara boat ride and authentic village homestay.",
    category: "Alappuzha",
    imageUrl: "/photos/alappuzha-palm-canal.jpg",
    targetUrl: "/packages?loc=alappuzha",
    isDemo: true,
    duration: "2 Days / 1 Night",
    included: "Shikara boat pass + Homestay meals"
  },
  {
    id: "pkg-alp-3",
    title: "Punnamada Lake Kayak Explorer",
    priceText: "₹ 7,800 Sample",
    description: "2 Nights / 3 Days guided backwater paddling and peaceful lakeside heritage stay.",
    category: "Alappuzha",
    imageUrl: "/photos/houseboat-palms-canal.jpg",
    targetUrl: "/packages?loc=alappuzha",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Guided kayak pass + Lakeside cottage stay"
  },
  {
    id: "pkg-alp-4",
    title: "Marari Beach & Palm Grove Stay",
    priceText: "₹ 9,500 Sample",
    description: "2 Nights / 3 Days quiet fishing village walks and eco-resort palm garden lodging.",
    category: "Alappuzha",
    imageUrl: "/photos/alappuzha-backwater-boats.jpg",
    targetUrl: "/packages?loc=alappuzha",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Beachfront chalet + Organic breakfast"
  },

  // --- 2. Kochi and Fort Kochi (4 Cards) ---
  {
    id: "pkg-cok-1",
    title: "Fort Kochi Heritage & Colonial Walk",
    priceText: "₹ 6,499 Sample",
    description: "2 Nights / 3 Days colonial walking tour and harbour sunset views.",
    category: "Kochi and Fort Kochi",
    imageUrl: "/photos/fort-kochi-church.jpg",
    targetUrl: "/packages?loc=fort-kochi",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Heritage stay + Guided walking tour"
  },
  {
    id: "pkg-cok-2",
    title: "Jew Town & Harbour Sunset Cruise",
    priceText: "₹ 5,800 Sample",
    description: "1 Night / 2 Days antique bazaar visit and evening boat cruise along Kochi harbour.",
    category: "Kochi and Fort Kochi",
    imageUrl: "/photos/kochi-fishing-nets.jpg",
    targetUrl: "/packages?loc=fort-kochi",
    isDemo: true,
    duration: "2 Days / 1 Night",
    included: "Harbour ferry cruise + Boutique hotel stay"
  },
  {
    id: "pkg-cok-3",
    title: "Kathakali Arts & Harbour Circuit",
    priceText: "₹ 7,200 Sample",
    description: "2 Nights / 3 Days classical dance performance and historical trade port excursion.",
    category: "Kochi and Fort Kochi",
    imageUrl: "/photos/fort-kochi-aspinwall.jpg",
    targetUrl: "/packages?loc=fort-kochi",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Arts centre tickets + Fort Kochi manor stay"
  },
  {
    id: "pkg-cok-4",
    title: "Fort Kochi Beach & Channel Break",
    priceText: "₹ 8,100 Sample",
    description: "1 Night / 2 Days port-view accommodation and waterfront coastal promenade walk.",
    category: "Kochi and Fort Kochi",
    imageUrl: "/photos/fort-kochi-beach-sunset.jpg",
    targetUrl: "/packages?loc=fort-kochi",
    isDemo: true,
    duration: "2 Days / 1 Night",
    included: "Waterfront room + Harbour cruise"
  },

  // --- 3. Kovalam (4 Cards) ---
  {
    id: "pkg-kov-1",
    title: "Kovalam Lighthouse & Coastal Break",
    priceText: "₹ 7,500 Sample",
    description: "2 Nights / 3 Days promenade walks, lighthouse viewpoints, and catamaran sunset ride.",
    category: "Kovalam",
    imageUrl: "/photos/kovalam-lighthouse-bay.jpg",
    targetUrl: "/packages?loc=kovalam",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Resort stay + Coastal catamaran ride"
  },
  {
    id: "pkg-kov-2",
    title: "Hawa Beach Sunrise & Yoga Retreat",
    priceText: "₹ 6,900 Sample",
    description: "2 Nights / 3 Days morning seaside yoga, cliff walks, and fresh tropical breakfast.",
    category: "Kovalam",
    imageUrl: "/photos/kovalam-ocean-cliff.jpg",
    targetUrl: "/packages?loc=kovalam",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Yoga sessions + Sea-facing room"
  },
  {
    id: "pkg-kov-3",
    title: "Samudra Bay Headland Break",
    priceText: "₹ 8,600 Sample",
    description: "2 Nights / 3 Days quiet bay stay along the southern Kovalam coastline.",
    category: "Kovalam",
    imageUrl: "/photos/kovalam-coast-lighthouse.jpg",
    targetUrl: "/packages?loc=kovalam",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Ocean-view suite + Welcome refreshment"
  },
  {
    id: "pkg-kov-4",
    title: "Vizhinjam Marine & Seaside Trail",
    priceText: "₹ 5,950 Sample",
    description: "1 Night / 2 Days harbour viewpoint walk and calm coastal beach relaxation.",
    category: "Kovalam",
    imageUrl: "/photos/stay-clean-double.jpg",
    targetUrl: "/packages?loc=kovalam",
    isDemo: true,
    duration: "2 Days / 1 Night",
    included: "Boutique stay + Local seafood breakfast"
  },

  // --- 4. Kumarakom (4 Cards) ---
  {
    id: "pkg-kum-1",
    title: "Kumarakom Bird Sanctuary & Lagoon Trail",
    priceText: "₹ 10,200 Sample",
    description: "3 Nights / 4 Days tranquil morning canoe trails and birdwatching safari.",
    category: "Kumarakom",
    imageUrl: "/photos/kumarakom-bird-field.jpg",
    targetUrl: "/packages?loc=kumarakom",
    isDemo: true,
    duration: "4 Days / 3 Nights",
    included: "Canoe guide + Heritage lakeside villa"
  },
  {
    id: "pkg-kum-2",
    title: "Vembanad Lakeside Serenity",
    priceText: "₹ 9,400 Sample",
    description: "2 Nights / 3 Days lakefront cottage stay with peaceful evening rowing boats.",
    category: "Kumarakom",
    imageUrl: "/photos/kumarakom-lake-houseboat.jpg",
    targetUrl: "/packages?loc=kumarakom",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Lakefront villa + Sunset cruise"
  },
  {
    id: "pkg-kum-3",
    title: "Kumarakom Canal Kettuvallam Cruise",
    priceText: "₹ 7,100 Sample",
    description: "1 Night / 2 Days quiet canal cruise and palm-shaded backwater views.",
    category: "Kumarakom",
    imageUrl: "/photos/kumarakom-canal-houseboat.jpg",
    targetUrl: "/packages?loc=kumarakom",
    isDemo: true,
    duration: "2 Days / 1 Night",
    included: "Canal boat pass + Traditional meals"
  },
  {
    id: "pkg-kum-4",
    title: "Vembanad Sunset Backwater Escape",
    priceText: "₹ 8,750 Sample",
    description: "2 Nights / 3 Days lakefront cruise exploring Kumarakom waterways.",
    category: "Kumarakom",
    imageUrl: "/photos/kumarakom-backwater-sunset.jpg",
    targetUrl: "/packages?loc=kumarakom",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Houseboat day cruise + Resort stay"
  },

  // --- 5. Munnar (4 Cards) ---
  {
    id: "pkg-mun-1",
    title: "Munnar Misty Tea Plantation Trail",
    priceText: "₹ 8,999 Sample",
    description: "3 Nights / 4 Days covering high-range tea estates and cloud viewpoints.",
    category: "Munnar",
    imageUrl: "/photos/munnar-tea-stream.jpg",
    targetUrl: "/packages?loc=munnar",
    isDemo: true,
    duration: "4 Days / 3 Nights",
    included: "Plantation bungalow stay + Tea garden walk"
  },
  {
    id: "pkg-mun-2",
    title: "Eravikulam & Anamudi Ridge Trek",
    priceText: "₹ 8,400 Sample",
    description: "3 Nights / 4 Days guided high-altitude grassland treks and rolling hill panoramas.",
    category: "Munnar",
    imageUrl: "/photos/munnar-tea-hills.jpg",
    targetUrl: "/packages?loc=munnar",
    isDemo: true,
    duration: "4 Days / 3 Nights",
    included: "Hill cottage accommodation + Trek entry"
  },
  {
    id: "pkg-mun-3",
    title: "Mattupetty & Tea Slopes Escape",
    priceText: "₹ 6,800 Sample",
    description: "2 Nights / 3 Days calm high-range hill station views and valley routes.",
    category: "Munnar",
    imageUrl: "/photos/munnar-tea-slopes.jpg",
    targetUrl: "/packages?loc=munnar",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Mountain room + Lake viewpoint pass"
  },
  {
    id: "pkg-mun-4",
    title: "Kundala Lake & Eucalyptus Valley Retreat",
    priceText: "₹ 7,650 Sample",
    description: "2 Nights / 3 Days tranquil lakeside shoreline walks and misty high-range views.",
    category: "Munnar",
    imageUrl: "/photos/munnar-kundala-lake.jpg",
    targetUrl: "/packages?loc=munnar",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "High-range resort + Lake viewpoint transfers"
  },

  // --- 6. Varkala (4 Cards) ---
  {
    id: "pkg-vrk-1",
    title: "Varkala Cliffside & Sunset Terrace",
    priceText: "₹ 6,800 Sample",
    description: "2 Nights / 3 Days cliff walks, meditation sessions, and red laterite coastal views.",
    category: "Varkala",
    imageUrl: "/photos/varkala-beach-waves.jpg",
    targetUrl: "/packages?loc=varkala",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Cliff-edge boutique stay + Daily breakfast"
  },
  {
    id: "pkg-vrk-2",
    title: "Papanasam Beach Shoreline Break",
    priceText: "₹ 5,400 Sample",
    description: "1 Night / 2 Days coastal cliff shoreline walk and quiet garden lodging.",
    category: "Varkala",
    imageUrl: "/photos/varkala-cliff-shore.jpg",
    targetUrl: "/packages?loc=varkala",
    isDemo: true,
    duration: "2 Days / 1 Night",
    included: "Garden cottage + Morning wellness session"
  },
  {
    id: "pkg-vrk-3",
    title: "Red Laterite Cliff Overlook",
    priceText: "₹ 7,900 Sample",
    description: "2 Nights / 3 Days cliff-path promenade and calm sea breeze views.",
    category: "Varkala",
    imageUrl: "/photos/varkala-red-cliffs.jpg",
    targetUrl: "/packages?loc=varkala",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Cliff stay + Beachside breakfast"
  },
  {
    id: "pkg-vrk-4",
    title: "Varkala Twilight Coast Retreat",
    priceText: "₹ 6,250 Sample",
    description: "2 Nights / 3 Days quiet sunset promenade walk over the Arabian Sea.",
    category: "Varkala",
    imageUrl: "/photos/varkala-sunset-shore.jpg",
    targetUrl: "/packages?loc=varkala",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Boutique stay + Surf intro pass"
  },

  // --- 7. Wayanad (4 Cards) ---
  {
    id: "pkg-wyd-1",
    title: "Wayanad Rainforest & Mist Trail",
    priceText: "₹ 9,800 Sample",
    description: "3 Nights / 4 Days Western Ghats forest drives and spice valley walks.",
    category: "Wayanad",
    imageUrl: "/photos/wayanad-mist-forest.jpg",
    targetUrl: "/packages?loc=wayanad",
    isDemo: true,
    duration: "4 Days / 3 Nights",
    included: "Highland lodge stay + Guided walk"
  },
  {
    id: "pkg-wyd-2",
    title: "Wayanad Forested Peaks Escape",
    priceText: "₹ 7,950 Sample",
    description: "2 Nights / 3 Days cloud-covered highland plateaus and spice estate stay.",
    category: "Wayanad",
    imageUrl: "/photos/wayanad-green-hills.jpg",
    targetUrl: "/packages?loc=wayanad",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Estate bungalow + Valley sightseeing"
  },
  {
    id: "pkg-wyd-3",
    title: "Chembra Ridge & Highland Tarn",
    priceText: "₹ 6,500 Sample",
    description: "2 Nights / 3 Days scenic grassland ascent and misty ridge viewpoints.",
    category: "Wayanad",
    imageUrl: "/photos/wayanad-chembra-lake.jpg",
    targetUrl: "/packages?loc=wayanad",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Hill resort room + Trek guide fee"
  },
  {
    id: "pkg-wyd-4",
    title: "Banasura Sagar Reservoir Circuit",
    priceText: "₹ 8,600 Sample",
    description: "2 Nights / 3 Days earth-dam reservoir views and quiet forest lodge.",
    category: "Wayanad",
    imageUrl: "/photos/wayanad-banasura-dam.jpg",
    targetUrl: "/packages?loc=wayanad",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Waterfront lodge + Reservoir viewpoints"
  }
];
