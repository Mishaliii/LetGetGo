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
    title: "Kathakali Arts & Muziris Circuit",
    priceText: "₹ 7,200 Sample",
    description: "2 Nights / 3 Days classical dance performance and historical trade port excursion.",
    category: "Kochi and Fort Kochi",
    imageUrl: "/photos/stay-villa-pool.jpg",
    targetUrl: "/packages?loc=fort-kochi",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Arts centre tickets + Fort Kochi manor stay"
  },
  {
    id: "pkg-cok-4",
    title: "Willingdon Island Waterside Break",
    priceText: "₹ 8,100 Sample",
    description: "1 Night / 2 Days port-view accommodation and heritage waterfront dining.",
    category: "Kochi and Fort Kochi",
    imageUrl: "/photos/stay-suite-bedroom.jpg",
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
    title: "Samudra Bay Cliffside Hideaway",
    priceText: "₹ 8,600 Sample",
    description: "2 Nights / 3 Days secluded cove stay with private balcony ocean views.",
    category: "Kovalam",
    imageUrl: "/photos/stay-resort-room.jpg",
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
    imageUrl: "/photos/stay-cozy-bed.jpg",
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
    title: "Aymanam Village Farm Experience",
    priceText: "₹ 7,100 Sample",
    description: "1 Night / 2 Days country farm walk, paddy field trails, and authentic cooking demo.",
    category: "Kumarakom",
    imageUrl: "/photos/houseboat-sunset-silhouette.jpg",
    targetUrl: "/packages?loc=kumarakom",
    isDemo: true,
    duration: "2 Days / 1 Night",
    included: "Farmhouse room + Traditional meals"
  },
  {
    id: "pkg-kum-4",
    title: "Pathiramanal Island Nature Expedition",
    priceText: "₹ 8,750 Sample",
    description: "2 Nights / 3 Days motorboat safari to the uninhabited migratory bird haven.",
    category: "Kumarakom",
    imageUrl: "/photos/stay-wooden-room.jpg",
    targetUrl: "/packages?loc=kumarakom",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Island boat pass + Eco-resort stay"
  },

  // --- 5. Munnar (4 Cards) ---
  {
    id: "pkg-mun-1",
    title: "Munnar Misty Tea Plantation Trail",
    priceText: "₹ 8,999 Sample",
    description: "3 Nights / 4 Days covering historic tea estates, cloud viewpoints, and waterfalls.",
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
    title: "Mattupetty Lake & Echo Valley Escape",
    priceText: "₹ 6,800 Sample",
    description: "2 Nights / 3 Days calm lakeside boating and aromatic cardamom farm walks.",
    category: "Munnar",
    imageUrl: "/photos/stay-twin-room.jpg",
    targetUrl: "/packages?loc=munnar",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Mountain room + Lake boating pass"
  },
  {
    id: "pkg-mun-4",
    title: "Lockhart Gap Sunrise Expedition",
    priceText: "₹ 7,650 Sample",
    description: "2 Nights / 3 Days panoramic sunrise viewpoints and cool high-range valley lodge.",
    category: "Munnar",
    imageUrl: "/photos/car-winding-road.jpg",
    targetUrl: "/packages?loc=munnar",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "High-range resort + Viewpoint transfers"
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
    title: "Papanasam Beach Mineral Spring Dip",
    priceText: "₹ 5,400 Sample",
    description: "1 Night / 2 Days cleansing mineral spring shoreline visit and quiet garden lodging.",
    category: "Varkala",
    imageUrl: "/photos/varkala-cliff-shore.jpg",
    targetUrl: "/packages?loc=varkala",
    isDemo: true,
    duration: "2 Days / 1 Night",
    included: "Garden cottage + Morning wellness session"
  },
  {
    id: "pkg-vrk-3",
    title: "Edava Nadayara Backwater & Beach",
    priceText: "₹ 7,900 Sample",
    description: "2 Nights / 3 Days lake-meets-sea kayaking and unhurried coastal relaxation.",
    category: "Varkala",
    imageUrl: "/photos/stay-cozy-bed.jpg",
    targetUrl: "/packages?loc=varkala",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Kayaking trial + Beachside room"
  },
  {
    id: "pkg-vrk-4",
    title: "Odayam Beach Quiet Surf Break",
    priceText: "₹ 6,250 Sample",
    description: "2 Nights / 3 Days peaceful golden sands away from the main cliff crowds.",
    category: "Varkala",
    imageUrl: "/photos/stay-villa-pool.jpg",
    targetUrl: "/packages?loc=varkala",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Wooden chalet stay + Surf intro pass"
  },

  // --- 7. Wayanad (4 Cards) ---
  {
    id: "pkg-wyd-1",
    title: "Wayanad Rainforest & Treehouse Trail",
    priceText: "₹ 9,800 Sample",
    description: "3 Nights / 4 Days canopy treehouse stay, spice walks, and bamboo river rafting.",
    category: "Wayanad",
    imageUrl: "/photos/wayanad-mist-forest.jpg",
    targetUrl: "/packages?loc=wayanad",
    isDemo: true,
    duration: "4 Days / 3 Nights",
    included: "Rainforest treehouse stay + Bamboo rafting"
  },
  {
    id: "pkg-wyd-2",
    title: "Chembra Peak & Heart Lake Trek",
    priceText: "₹ 7,950 Sample",
    description: "2 Nights / 3 Days highland cloud trek and coffee estate bungalow relaxation.",
    category: "Wayanad",
    imageUrl: "/photos/wayanad-green-hills.jpg",
    targetUrl: "/packages?loc=wayanad",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Coffee estate bungalow + Guide charges"
  },
  {
    id: "pkg-wyd-3",
    title: "Edakkal Prehistoric Caves & Mist Drive",
    priceText: "₹ 6,500 Sample",
    description: "2 Nights / 3 Days ancient rock art exploration and rolling hill valley views.",
    category: "Wayanad",
    imageUrl: "/photos/car-woods-road.jpg",
    targetUrl: "/packages?loc=wayanad",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Hill resort room + Cave access entry"
  },
  {
    id: "pkg-wyd-4",
    title: "Banasura Sagar Dam & Island Glamping",
    priceText: "₹ 8,600 Sample",
    description: "2 Nights / 3 Days largest earth dam speedboat ride and lake island luxury tent stay.",
    category: "Wayanad",
    imageUrl: "/photos/stay-wooden-room.jpg",
    targetUrl: "/packages?loc=wayanad",
    isDemo: true,
    duration: "3 Days / 2 Nights",
    included: "Waterfront luxury tent + Speedboat pass"
  }
];
