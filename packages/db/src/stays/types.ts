export type StayPropertyType =
  | "Resort"
  | "Homestay"
  | "Heritage Bungalow"
  | "Boutique Villa";

export type StayAmenity =
  | "Free WiFi"
  | "Swimming Pool"
  | "Complimentary Breakfast"
  | "Air Conditioning"
  | "Free Parking"
  | "Ayurvedic Spa";

export interface RoomOption {
  id: string;
  name: string;
  description: string;
  capacityGuests: number;
  bedType: string;
  pricePerNightPaise: number;
  pricePerNightInr: number;
  inclusions: string[];
  availableRooms: number;
}

export interface StayMedia {
  id: string;
  url: string;
  caption: string;
  category: "exterior" | "room" | "dining" | "grounds";
  isPlaceholder: boolean;
}

export interface HotelPriceBreakdown {
  nights: number;
  baseFarePaise: number;
  taxesPaise: number;
  feesPaise: number;
  totalPaise: number;
  totalInr: number;
  currency: "INR";
}

export interface NearbyLandmark {
  id: string;
  name: string;
  area?: string | null;
  placeType?: string | null;
  lat: number;
  lng: number;
  distanceKm: number;
}

export interface StayReviewItem {
  id: string;
  authorName: string;
  rating: number;
  body: string;
  visitedOn?: string | null;
  verifiedVisit?: boolean;
}

export interface StayWellnessGroup {
  title: string;
  items: string[];
}

export interface HotelProperty {
  id: string;
  slug: string;
  name: string;
  destination: string;
  area: string;
  propertyType: StayPropertyType;
  tagline: string;
  description: string;
  reviewCount: number;
  hasReviews: boolean;
  amenities: StayAmenity[];
  media: StayMedia[];
  heroImage: string;
  rooms: RoomOption[];
  startingPricePaise: number;
  startingPriceInr: number;
  isDemo: boolean;
  cancellationPolicy: {
    summary: string;
    refundableUntilHours: number;
    refundPercent: number;
  };
  seller: {
    name: string;
    disclosure: string;
  };
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  ratingScore?: number;
  viewCount?: number;
  landmarks?: NearbyLandmark[];
  reviews?: StayReviewItem[];
  wellness?: StayWellnessGroup[];
  checkInTime?: string;
  checkOutTime?: string;
  guestPolicy?: string;
}

export type StaySortOption =
  | "recommended"
  | "price_asc"
  | "distance"
  | "top_viewed"
  | "rating_desc";

export interface HotelSearchParams {
  destination?: string;
  location?: string;
  checkin?: string;
  checkout?: string;
  guests?: number;
  rooms?: number;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  propertyTypes?: string[];
  amenities?: string[];
  sort?: StaySortOption;
}

export interface HotelSearchResult {
  properties: HotelProperty[];
  totalResults: number;
  destination: string;
  checkin: string;
  checkout: string;
  nights: number;
  guests: number;
  roomsCount: number;
  isDemo: boolean;
}

export interface HotelProvider {
  readonly name: string;
  readonly isDemo: boolean;
  search(params: HotelSearchParams): Promise<HotelSearchResult>;
  getPropertyBySlug(
    slug: string,
    options?: { checkin?: string; checkout?: string; guests?: number }
  ): Promise<HotelProperty | null>;
}
