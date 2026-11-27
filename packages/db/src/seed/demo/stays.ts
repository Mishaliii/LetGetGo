import type { HotelProperty, StayMedia, RoomOption } from "../../stays/types";

const CREATE_PLACEHOLDER_MEDIA = (slug: string, propertyName: string): StayMedia[] => [
  {
    id: `${slug}-media-1`,
    url: "/images/placeholders/stay-exterior.svg",
    caption: `${propertyName} - Exterior view TODO(content)`,
    category: "exterior",
    isPlaceholder: true
  },
  {
    id: `${slug}-media-2`,
    url: "/images/placeholders/stay-room.svg",
    caption: `${propertyName} - Deluxe bedroom TODO(content)`,
    category: "room",
    isPlaceholder: true
  },
  {
    id: `${slug}-media-3`,
    url: "/images/placeholders/stay-dining.svg",
    caption: `${propertyName} - Traditional dining area TODO(content)`,
    category: "dining",
    isPlaceholder: true
  },
  {
    id: `${slug}-media-4`,
    url: "/images/placeholders/stay-grounds.svg",
    caption: `${propertyName} - Plantation garden and courtyard TODO(content)`,
    category: "grounds",
    isPlaceholder: true
  }
];

export const DEMO_STAYS_CATALOG: HotelProperty[] = [
  {
    id: "stay-munnar-01",
    slug: "sample-tea-mist-bungalow",
    name: "Sample Tea Mist Bungalow",
    destination: "Munnar",
    area: "Old Munnar / Mattupetty Road",
    propertyType: "Heritage Bungalow",
    tagline: "Colonial planter estate overlooking tea-terraced valleys",
    description:
      "A preserved 1920s planter residence perched amid tea gardens. Features timber flooring, working fireplaces, curated spice garden trails, and estate breakfast served on the open veranda.",
    reviewCount: 0,
    hasReviews: false,
    amenities: [
      "Free WiFi",
      "Complimentary Breakfast",
      "Free Parking",
      "Air Conditioning"
    ],
    media: [
      {
        id: "sample-tea-mist-bungalow-media-1",
        url: "/photos/stay-twin-room.jpg",
        caption: "Illustrative photo",
        category: "exterior",
        isPlaceholder: false
      },
      {
        id: "sample-tea-mist-bungalow-media-2",
        url: "/images/placeholders/stay-room.svg",
        caption: "Sample Tea Mist Bungalow - Deluxe bedroom TODO(content)",
        category: "room",
        isPlaceholder: true
      },
      {
        id: "sample-tea-mist-bungalow-media-3",
        url: "/images/placeholders/stay-dining.svg",
        caption: "Sample Tea Mist Bungalow - Traditional dining area TODO(content)",
        category: "dining",
        isPlaceholder: true
      },
      {
        id: "sample-tea-mist-bungalow-media-4",
        url: "/images/placeholders/stay-grounds.svg",
        caption: "Sample Tea Mist Bungalow - Plantation garden and courtyard TODO(content)",
        category: "grounds",
        isPlaceholder: true
      }
    ],
    heroImage: "/photos/stay-twin-room.jpg",
    startingPricePaise: 480000,
    startingPriceInr: 4800,
    isDemo: true,
    cancellationPolicy: {
      summary: "Free cancellation up to 48 hours before check-in. Non-refundable thereafter.",
      refundableUntilHours: 48,
      refundPercent: 100
    },
    seller: {
      name: "Sample Kerala Heritage Estates (Demo)",
      disclosure: "Operated by Sample Kerala Hospitality Partners for LetGetGo Demo"
    },
    location: {
      lat: 10.0889,
      lng: 77.0595,
      address: "Tea Estate Road, Old Munnar, Idukki District, Kerala 685612"
    },
    rooms: [
      {
        id: "room-tmb-std",
        name: "Planter's Classic Room",
        description: "Cozy heritage room with high timber ceilings, queen bed, and garden view.",
        capacityGuests: 2,
        bedType: "1 Queen Bed",
        pricePerNightPaise: 480000,
        pricePerNightInr: 4800,
        inclusions: ["Complimentary breakfast", "Estate walking tour", "Free WiFi"],
        availableRooms: 3
      },
      {
        id: "room-tmb-dlx",
        name: "Valley View Fireplace Suite",
        description: "Spacious private suite featuring an original brick hearth and panoramic valley vista.",
        capacityGuests: 3,
        bedType: "1 King Bed + 1 Daybed",
        pricePerNightPaise: 750000,
        pricePerNightInr: 7500,
        inclusions: ["Full breakfast & high tea", "Fireplace firewood setup", "Estate tour", "Free WiFi"],
        availableRooms: 2
      }
    ]
  },
  {
    id: "stay-kochi-01",
    slug: "sample-fort-heritage-villa",
    name: "Sample Fort Heritage Villa",
    destination: "Kochi",
    area: "Fort Kochi",
    propertyType: "Boutique Villa",
    tagline: "Restored Dutch-Portuguese boutique villa near the sea promenade",
    description:
      "Tucked into the historic quarter of Fort Kochi, this restored merchant manor combines colonial arches, central rainwater courtyard, local art collection, and quiet reading terraces.",
    reviewCount: 0,
    hasReviews: false,
    amenities: [
      "Free WiFi",
      "Swimming Pool",
      "Complimentary Breakfast",
      "Air Conditioning"
    ],
    media: CREATE_PLACEHOLDER_MEDIA("sample-fort-heritage-villa", "Sample Fort Heritage Villa"),
    heroImage: "/images/placeholders/stay-exterior.svg",
    startingPricePaise: 550000,
    startingPriceInr: 5500,
    isDemo: true,
    cancellationPolicy: {
      summary: "Full refund if cancelled 72 hours before arrival; 50% refund within 24-72 hours.",
      refundableUntilHours: 72,
      refundPercent: 100
    },
    seller: {
      name: "Sample Coastal Stays LLP (Demo)",
      disclosure: "Operated by Sample Coastal Partners for LetGetGo Demo"
    },
    location: {
      lat: 9.9658,
      lng: 76.2421,
      address: "Burgher Street, Fort Kochi, Ernakulam, Kerala 682001"
    },
    rooms: [
      {
        id: "room-fhv-std",
        name: "Courtyard Chamber",
        description: "Elegant courtyard-facing room with terracotta tiles and rain shower.",
        capacityGuests: 2,
        bedType: "1 Queen Bed",
        pricePerNightPaise: 550000,
        pricePerNightInr: 5500,
        inclusions: ["Breakfast included", "Swimming pool access", "Heritage walking map"],
        availableRooms: 4
      },
      {
        id: "room-fhv-dlx",
        name: "Governor's Balcony Suite",
        description: "Top-floor suite with private veranda overlooking historic raintrees.",
        capacityGuests: 2,
        bedType: "1 Four-Poster King Bed",
        pricePerNightPaise: 890000,
        pricePerNightInr: 8900,
        inclusions: ["Breakfast & afternoon refreshments", "Private balcony", "Express check-in"],
        availableRooms: 1
      }
    ]
  },
  {
    id: "stay-alappuzha-01",
    slug: "sample-backwater-heritage-retreat",
    name: "Sample Backwater Heritage Retreat",
    destination: "Alappuzha",
    area: "Punnamada / Kainakary",
    propertyType: "Resort",
    tagline: "Lakeside eco-sanctuary on the banks of Vembanad Lake",
    description:
      "Waterfront resort accessible by boat or private jetty. Traditional thatched cottages, canoe tours through narrow village canals, and evening classical music performances.",
    reviewCount: 0,
    hasReviews: false,
    amenities: [
      "Free WiFi",
      "Swimming Pool",
      "Complimentary Breakfast",
      "Air Conditioning",
      "Free Parking",
      "Ayurvedic Spa"
    ],
    media: CREATE_PLACEHOLDER_MEDIA("sample-backwater-heritage-retreat", "Sample Backwater Heritage Retreat"),
    heroImage: "/images/placeholders/stay-exterior.svg",
    startingPricePaise: 620000,
    startingPriceInr: 6200,
    isDemo: true,
    cancellationPolicy: {
      summary: "100% refund up to 7 days before arrival; 50% between 2 to 7 days.",
      refundableUntilHours: 48,
      refundPercent: 100
    },
    seller: {
      name: "Sample Backwater Resorts Ltd (Demo)",
      disclosure: "Sample Backwater Hospitality Partner for LetGetGo Demo"
    },
    location: {
      lat: 9.5255,
      lng: 76.3578,
      address: "Punnamada Lake Jetty, Alappuzha, Kerala 688006"
    },
    rooms: [
      {
        id: "room-bhr-cottage",
        name: "Heritage Water Cottage",
        description: "Independent cottage overlooking the water with private sit-out and open-roof bath.",
        capacityGuests: 2,
        bedType: "1 King Bed",
        pricePerNightPaise: 620000,
        pricePerNightInr: 6200,
        inclusions: ["Breakfast buffet", "Sunset country boat ride", "Pool & spa access"],
        availableRooms: 5
      },
      {
        id: "room-bhr-pool",
        name: "Private Plunge Pool Villa",
        description: "Spacious villa with dedicated private plunge pool and direct water access.",
        capacityGuests: 3,
        bedType: "1 King Bed + Extra Bed",
        pricePerNightPaise: 1150000,
        pricePerNightInr: 11500,
        inclusions: ["All meals included", "Private plunge pool", "Complimentary Ayurvedic consultation"],
        availableRooms: 2
      }
    ]
  },
  {
    id: "stay-wayanad-01",
    slug: "sample-misty-peaks-homestay",
    name: "Sample Misty Peaks Homestay",
    destination: "Wayanad",
    area: "Vythiri / Lakkidi",
    propertyType: "Homestay",
    tagline: "Family-run hillside home nestled amid cardamom and coffee estates",
    description:
      "Authentic Kerala homestay hosted by a local agrarian family. Home-cooked Malabar meals, birdwatching walks, natural spring-fed bathing pool, and zero noisy traffic.",
    reviewCount: 0,
    hasReviews: false,
    amenities: [
      "Free WiFi",
      "Complimentary Breakfast",
      "Free Parking"
    ],
    media: CREATE_PLACEHOLDER_MEDIA("sample-misty-peaks-homestay", "Sample Misty Peaks Homestay"),
    heroImage: "/images/placeholders/stay-exterior.svg",
    startingPricePaise: 320000,
    startingPriceInr: 3200,
    isDemo: true,
    cancellationPolicy: {
      summary: "Free cancellation up to 24 hours prior to check-in.",
      refundableUntilHours: 24,
      refundPercent: 100
    },
    seller: {
      name: "Sample Wayanad Community Hosts (Demo)",
      disclosure: "Verified Local Homestay Partner for LetGetGo Demo"
    },
    location: {
      lat: 11.5362,
      lng: 76.0416,
      address: "Old Vythiri Ghat Road, Wayanad District, Kerala 673576"
    },
    rooms: [
      {
        id: "room-mph-homestay",
        name: "Estate Room",
        description: "Cozy bedroom with wooden furnishings and garden views.",
        capacityGuests: 2,
        bedType: "1 Queen Bed",
        pricePerNightPaise: 320000,
        pricePerNightInr: 3200,
        inclusions: ["Authentic Kerala home breakfast", "Estate walk with host", "WiFi"],
        availableRooms: 3
      }
    ]
  },
  {
    id: "stay-varkala-01",
    slug: "sample-cliff-sanctuary",
    name: "Sample Cliff Sanctuary",
    destination: "Varkala",
    area: "North Cliff",
    propertyType: "Boutique Villa",
    tagline: "Quiet clifftop hideaway steps away from the Arabian Sea coastline",
    description:
      "Perched on the quieter stretch of Varkala's North Cliff. Offers daily morning yoga sessions, open-air cafe serving organic Kerala coastal food, and direct pathway down to Papanasam Beach.",
    reviewCount: 0,
    hasReviews: false,
    amenities: [
      "Free WiFi",
      "Complimentary Breakfast",
      "Air Conditioning",
      "Ayurvedic Spa"
    ],
    media: CREATE_PLACEHOLDER_MEDIA("sample-cliff-sanctuary", "Sample Cliff Sanctuary"),
    heroImage: "/images/placeholders/stay-exterior.svg",
    startingPricePaise: 420000,
    startingPriceInr: 4200,
    isDemo: true,
    cancellationPolicy: {
      summary: "Full refund 48 hours prior to arrival; 1 night fee within 48 hours.",
      refundableUntilHours: 48,
      refundPercent: 100
    },
    seller: {
      name: "Sample Varkala Eco Living (Demo)",
      disclosure: "Sample Coastal Partner for LetGetGo Demo"
    },
    location: {
      lat: 8.7366,
      lng: 76.7032,
      address: "North Cliff Walkway, Varkala, Thiruvananthapuram, Kerala 695141"
    },
    rooms: [
      {
        id: "room-scs-std",
        name: "Ocean Breeze Room",
        description: "Ground floor room with breezy sit-out patio facing sea breeze.",
        capacityGuests: 2,
        bedType: "1 King Bed",
        pricePerNightPaise: 420000,
        pricePerNightInr: 4200,
        inclusions: ["Organic breakfast", "Morning yoga class", "Beach towels"],
        availableRooms: 4
      },
      {
        id: "room-scs-sea",
        name: "Sunset Cliff Upper Studio",
        description: "Upper-level room with panoramic sea views across the red cliff shoreline.",
        capacityGuests: 2,
        bedType: "1 King Bed",
        pricePerNightPaise: 680000,
        pricePerNightInr: 6800,
        inclusions: ["Organic breakfast", "Yoga sessions", "Sunset tea"],
        availableRooms: 2
      }
    ]
  },
  {
    id: "stay-kumarakom-01",
    slug: "sample-lakeview-manor",
    name: "Sample Lakeview Manor",
    destination: "Kumarakom",
    area: "Kavanattinkara",
    propertyType: "Resort",
    tagline: "Serene waterside resort adjacent to Kumarakom Bird Sanctuary",
    description:
      "Surrounded by lotus ponds and meandering waterways. Authentic Meenachil architecture, tranquil Ayurvedic treatment centre, and daily evening flute concerts on the deck.",
    reviewCount: 0,
    hasReviews: false,
    amenities: [
      "Free WiFi",
      "Swimming Pool",
      "Complimentary Breakfast",
      "Air Conditioning",
      "Free Parking",
      "Ayurvedic Spa"
    ],
    media: CREATE_PLACEHOLDER_MEDIA("sample-lakeview-manor", "Sample Lakeview Manor"),
    heroImage: "/images/placeholders/stay-exterior.svg",
    startingPricePaise: 720000,
    startingPriceInr: 7200,
    isDemo: true,
    cancellationPolicy: {
      summary: "Free cancellation up to 72 hours before arrival.",
      refundableUntilHours: 72,
      refundPercent: 100
    },
    seller: {
      name: "Sample Kumarakom Resorts (Demo)",
      disclosure: "Sample Hospitality Partner for LetGetGo Demo"
    },
    location: {
      lat: 9.6175,
      lng: 76.4302,
      address: "Bird Sanctuary Road, Kavanattinkara, Kumarakom, Kottayam, Kerala 686563"
    },
    rooms: [
      {
        id: "room-slm-garden",
        name: "Lakeview Chalet",
        description: "Traditional wood chalet with expansive windows facing the lagoon.",
        capacityGuests: 2,
        bedType: "1 King Bed",
        pricePerNightPaise: 720000,
        pricePerNightInr: 7200,
        inclusions: ["Breakfast & evening tea", "Bird sanctuary guided walk", "Pool access"],
        availableRooms: 4
      }
    ]
  },
  {
    id: "stay-kovalam-01",
    slug: "sample-palms-eco-resort",
    name: "Sample Palms Eco Resort",
    destination: "Kovalam",
    area: "Lighthouse Beach / Samudra",
    propertyType: "Resort",
    tagline: "Eco-conscious coastal sanctuary perched on Kovalam headland",
    description:
      "Spread over 5 acres of coconut groves overlooking the Arabian Sea. Low-impact architecture, traditional Kalari wellness sessions, and sea-facing swimming pool.",
    reviewCount: 0,
    hasReviews: false,
    amenities: [
      "Free WiFi",
      "Swimming Pool",
      "Complimentary Breakfast",
      "Air Conditioning",
      "Free Parking",
      "Ayurvedic Spa"
    ],
    media: CREATE_PLACEHOLDER_MEDIA("sample-palms-eco-resort", "Sample Palms Eco Resort"),
    heroImage: "/images/placeholders/stay-exterior.svg",
    startingPricePaise: 580000,
    startingPriceInr: 5800,
    isDemo: true,
    cancellationPolicy: {
      summary: "Full refund up to 48 hours prior to check-in.",
      refundableUntilHours: 48,
      refundPercent: 100
    },
    seller: {
      name: "Sample Southern Coast Resorts (Demo)",
      disclosure: "Sample Kovalam Hospitality Partner for LetGetGo Demo"
    },
    location: {
      lat: 8.3988,
      lng: 76.9785,
      address: "Light House Road, Kovalam, Vizhinjam, Kerala 695521"
    },
    rooms: [
      {
        id: "room-per-ocean",
        name: "Sea View Palm Cottage",
        description: "Thatched eco-cottage with sea view veranda and modern bath.",
        capacityGuests: 2,
        bedType: "1 Queen Bed",
        pricePerNightPaise: 580000,
        pricePerNightInr: 5800,
        inclusions: ["Breakfast buffet", "Lighthouse beach access", "Infinity pool"],
        availableRooms: 5
      }
    ]
  }
];

export function calculateStayPrice(
  room: RoomOption,
  nights: number,
  roomsCount = 1
) {
  const safeNights = Math.max(1, nights);
  const safeRooms = Math.max(1, roomsCount);
  const basePaise = room.pricePerNightPaise * safeNights * safeRooms;
  // 12% GST standard on accommodation
  const taxesPaise = Math.round(basePaise * 0.12);
  const feesPaise = 0;
  const totalPaise = basePaise + taxesPaise + feesPaise;

  return {
    nights: safeNights,
    baseFarePaise: basePaise,
    taxesPaise,
    feesPaise,
    totalPaise,
    totalInr: Math.round(totalPaise / 100),
    currency: "INR" as const
  };
}
