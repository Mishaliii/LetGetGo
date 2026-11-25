export interface DemoTransferVehicleType {
  id: string;
  code: 'sedan' | 'innova' | 'tempo';
  name: string;
  description: string;
  passengerCapacity: number;
  luggageCapacity: number;
  badge: string;
  features: string[];
}

export interface DemoTransferRoute {
  id: string;
  slug: string;
  originName: string;
  originCode: string;
  destinationName: string;
  destinationCode: string;
  originCoords: [number, number]; // [lng, lat]
  destCoords: [number, number];
  distanceKm: number;
  typicalDurationMinutes: number;
  highwayName: string;
  description: string;
}

export interface DemoTransferPrice {
  routeSlug: string;
  vehicleCode: 'sedan' | 'innova' | 'tempo';
  baseFarePaise: number;
  tollIncluded: boolean;
  nightSurchargePaise: number;
}

export const DEMO_TRANSFER_VEHICLE_TYPES: DemoTransferVehicleType[] = [
  {
    id: "veh-sedan-demo",
    code: "sedan",
    name: "Verified AC Sedan",
    description: "Ideal for solo travellers, couples, or small families. AC compact sedan with experienced Ghat-road certified driver.",
    passengerCapacity: 4,
    luggageCapacity: 2,
    badge: "Sample Vehicle",
    features: ["Air Conditioned", "Ghat-road certified driver", "Clean bottled water", "Toll & parking included"]
  },
  {
    id: "veh-innova-demo",
    code: "innova",
    name: "Verified AC MPV (Innova)",
    description: "Premium comfort for hill climbs and family trips. High ground clearance, ample luggage room and dual-zone climate control.",
    passengerCapacity: 6,
    luggageCapacity: 4,
    badge: "Sample Vehicle",
    features: ["Spacious 6-seater", "High hill-terrain clearance", "Luggage carrier", "Toll & parking included"]
  },
  {
    id: "veh-tempo-demo",
    code: "tempo",
    name: "Verified AC Tempo Traveller",
    description: "Designed for group expeditions, destination weddings, and extended backwater tours across Kerala.",
    passengerCapacity: 12,
    luggageCapacity: 10,
    badge: "Sample Vehicle",
    features: ["12 reclining pushback seats", "Individual AC vents", "Dedicated luggage boot", "Toll & parking included"]
  }
];

export const DEMO_TRANSFER_ROUTES: DemoTransferRoute[] = [
  {
    id: "route-cok-munnar-demo",
    slug: "cok-munnar",
    originName: "Cochin International Airport (COK)",
    originCode: "COK",
    destinationName: "Munnar Tea Hills",
    destinationCode: "MUNNAR",
    originCoords: [76.3888, 10.1518],
    destCoords: [77.0595, 10.0889],
    distanceKm: 110.0,
    typicalDurationMinutes: 240,
    highwayName: "NH 85 (Kochi-Dhanushkodi Rd)",
    description: "Scenic ascent through Neriamangalam forest bridge, Cheeyappara waterfalls, and rolling tea plantations."
  },
  {
    id: "route-cok-alappuzha-demo",
    slug: "cok-alappuzha",
    originName: "Cochin International Airport (COK)",
    originCode: "COK",
    destinationName: "Alappuzha Backwaters",
    destinationCode: "ALAPPUZHA",
    originCoords: [76.3888, 10.1518],
    destCoords: [76.3388, 9.4981],
    distanceKm: 85.0,
    typicalDurationMinutes: 150,
    highwayName: "NH 66 (Coastal Highway)",
    description: "Direct coastal transfer to Punnamada jetty, houseboats, and Vembanad Lake resorts."
  },
  {
    id: "route-cok-fort-kochi-demo",
    slug: "cok-fort-kochi",
    originName: "Cochin International Airport (COK)",
    originCode: "COK",
    destinationName: "Fort Kochi Heritage Zone",
    destinationCode: "FORT-KOCHI",
    originCoords: [76.3888, 10.1518],
    destCoords: [76.2425, 9.9658],
    distanceKm: 42.0,
    typicalDurationMinutes: 75,
    highwayName: "Airport Seaport Rd & Coastal Corridor",
    description: "Express airport transfer into the colonial heritage district, Chinese Fishing Nets, and art cafes."
  },
  {
    id: "route-trv-varkala-demo",
    slug: "trv-varkala",
    originName: "Trivandrum International Airport (TRV)",
    originCode: "TRV",
    destinationName: "Varkala Cliff & Beach",
    destinationCode: "VARKALA",
    originCoords: [76.9200, 8.4821],
    destCoords: [76.7163, 8.7379],
    distanceKm: 45.0,
    typicalDurationMinutes: 80,
    highwayName: "NH 66 & Coastal Byway",
    description: "Direct beach-side transfer from Trivandrum to Varkala North Cliff and Papanasam sacred beach."
  },
  {
    id: "route-trv-kovalam-demo",
    slug: "trv-kovalam",
    originName: "Trivandrum International Airport (TRV)",
    originCode: "TRV",
    destinationName: "Kovalam Lighthouse Beach",
    destinationCode: "KOVALAM",
    originCoords: [76.9200, 8.4821],
    destCoords: [76.9790, 8.4004],
    distanceKm: 15.0,
    typicalDurationMinutes: 30,
    highwayName: "Kovalam Bypass Rd",
    description: "Short shuttle transfer straight to southern Kerala's iconic crescent beaches and Ayurvedic retreats."
  },
  {
    id: "route-ccj-wayanad-demo",
    slug: "ccj-wayanad",
    originName: "Calicut International Airport (CCJ)",
    originCode: "CCJ",
    destinationName: "Wayanad Rainforest (Kalpetta)",
    destinationCode: "WAYANAD",
    originCoords: [75.9553, 11.1368],
    destCoords: [76.0830, 11.6050],
    distanceKm: 85.0,
    typicalDurationMinutes: 160,
    highwayName: "NH 766 (Thamarassery Ghat Rd)",
    description: "Breathtaking mountain climb through the 9 hairpin bends of Thamarassery Churam into high-range Wayanad."
  }
];

export const DEMO_TRANSFER_PRICES: DemoTransferPrice[] = [
  // COK <-> Munnar
  { routeSlug: "cok-munnar", vehicleCode: "sedan", baseFarePaise: 280000, tollIncluded: true, nightSurchargePaise: 30000 },
  { routeSlug: "cok-munnar", vehicleCode: "innova", baseFarePaise: 420000, tollIncluded: true, nightSurchargePaise: 40000 },
  { routeSlug: "cok-munnar", vehicleCode: "tempo", baseFarePaise: 750000, tollIncluded: true, nightSurchargePaise: 60000 },

  // COK <-> Alappuzha
  { routeSlug: "cok-alappuzha", vehicleCode: "sedan", baseFarePaise: 240000, tollIncluded: true, nightSurchargePaise: 25000 },
  { routeSlug: "cok-alappuzha", vehicleCode: "innova", baseFarePaise: 360000, tollIncluded: true, nightSurchargePaise: 35000 },
  { routeSlug: "cok-alappuzha", vehicleCode: "tempo", baseFarePaise: 620000, tollIncluded: true, nightSurchargePaise: 50000 },

  // COK <-> Fort Kochi
  { routeSlug: "cok-fort-kochi", vehicleCode: "sedan", baseFarePaise: 140000, tollIncluded: true, nightSurchargePaise: 20000 },
  { routeSlug: "cok-fort-kochi", vehicleCode: "innova", baseFarePaise: 210000, tollIncluded: true, nightSurchargePaise: 25000 },
  { routeSlug: "cok-fort-kochi", vehicleCode: "tempo", baseFarePaise: 380000, tollIncluded: true, nightSurchargePaise: 40000 },

  // TRV <-> Varkala
  { routeSlug: "trv-varkala", vehicleCode: "sedan", baseFarePaise: 160000, tollIncluded: true, nightSurchargePaise: 20000 },
  { routeSlug: "trv-varkala", vehicleCode: "innova", baseFarePaise: 250000, tollIncluded: true, nightSurchargePaise: 30000 },
  { routeSlug: "trv-varkala", vehicleCode: "tempo", baseFarePaise: 450000, tollIncluded: true, nightSurchargePaise: 45000 },

  // TRV <-> Kovalam
  { routeSlug: "trv-kovalam", vehicleCode: "sedan", baseFarePaise: 90000, tollIncluded: true, nightSurchargePaise: 15000 },
  { routeSlug: "trv-kovalam", vehicleCode: "innova", baseFarePaise: 140000, tollIncluded: true, nightSurchargePaise: 20000 },
  { routeSlug: "trv-kovalam", vehicleCode: "tempo", baseFarePaise: 250000, tollIncluded: true, nightSurchargePaise: 30000 },

  // CCJ <-> Wayanad
  { routeSlug: "ccj-wayanad", vehicleCode: "sedan", baseFarePaise: 270000, tollIncluded: true, nightSurchargePaise: 30000 },
  { routeSlug: "ccj-wayanad", vehicleCode: "innova", baseFarePaise: 400000, tollIncluded: true, nightSurchargePaise: 40000 },
  { routeSlug: "ccj-wayanad", vehicleCode: "tempo", baseFarePaise: 700000, tollIncluded: true, nightSurchargePaise: 55000 }
];
