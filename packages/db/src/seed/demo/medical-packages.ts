/**
 * TODO(content): Lead to review and confirm all sample medical & wellness package details,
 * provider names, and indicative INR pricing before publishing live partner listings.
 *
 * AGENTS.md §3b & §0c:
 * - Fictional provider names only; zero real hospital or brand names.
 * - Zero treatment or outcome claims.
 * - Labelled Sample; collects zero health data.
 */
export interface SampleMedicalPackageItem {
  id: string;
  title: string;
  priceText: string;
  description: string;
  category: "Health Checkup" | "Ayurveda" | "Wellness Stay";
  imageUrl: string;
  providerName: string;
  isDemo: true;
}

export const SAMPLE_MEDICAL_PACKAGE_CARDS: SampleMedicalPackageItem[] = [
  // --- Health Checkup (4 Cards) ---
  {
    id: "med-hc-1",
    title: "Kochi Preventive Health Screening — Sample Health Clinic",
    priceText: "₹ 6,500 Sample",
    description: "Scheduled blood panel, ECG, and physician review by Sample Health Clinic in Kochi.",
    category: "Health Checkup",
    imageUrl: "/photos/medical-health-checkup.jpg",
    providerName: "Sample Health Clinic",
    isDemo: true
  },
  {
    id: "med-hc-2",
    title: "Comprehensive Executive Checkup — Sample Diagnostic Centre",
    priceText: "₹ 11,800 Sample",
    description: "Half-day screening package with lab work and report consultation at Sample Diagnostic Centre.",
    category: "Health Checkup",
    imageUrl: "/photos/stay-bright-room.jpg",
    providerName: "Sample Diagnostic Centre",
    isDemo: true
  },
  {
    id: "med-hc-3",
    title: "Senior Annual Wellness Panel — Sample Care Lab",
    priceText: "₹ 8,900 Sample",
    description: "Routine annual vitals and metabolic screening itinerary coordinated with Sample Care Lab.",
    category: "Health Checkup",
    imageUrl: "/photos/stay-twin-room.jpg",
    providerName: "Sample Care Lab",
    isDemo: true
  },
  {
    id: "med-hc-4",
    title: "Travel & Cardiac Baseline Check — Sample Heart Studio",
    priceText: "₹ 9,400 Sample",
    description: "Standard baseline checkup with scheduled imaging slots at Sample Heart Studio.",
    category: "Health Checkup",
    imageUrl: "/photos/stay-resort-room.jpg",
    providerName: "Sample Heart Studio",
    isDemo: true
  },

  // --- Ayurveda (4 Cards) ---
  {
    id: "med-ay-1",
    title: "5-Day Herbal Oil Massage Retreat — Sample Vaidya Retreat",
    priceText: "₹ 24,500 Sample",
    description: "Traditional Kerala herbal oil sessions and vegetarian meals at Sample Vaidya Retreat.",
    category: "Ayurveda",
    imageUrl: "/photos/medical-ayurveda.jpg",
    providerName: "Sample Vaidya Retreat",
    isDemo: true
  },
  {
    id: "med-ay-2",
    title: "3-Night Spice Garden Rest — Sample Botanical Lodge",
    priceText: "₹ 16,200 Sample",
    description: "Calm herbal steam sessions and spiced infusions at Sample Botanical Lodge.",
    category: "Ayurveda",
    imageUrl: "/photos/wayanad-green-hills.jpg",
    providerName: "Sample Botanical Lodge",
    isDemo: true
  },
  {
    id: "med-ay-3",
    title: "7-Night Coastal Ayurveda Stay — Sample Palm Courtyard",
    priceText: "₹ 38,000 Sample",
    description: "Weekly traditional massage schedule and coastal garden lodging at Sample Palm Courtyard.",
    category: "Ayurveda",
    imageUrl: "/photos/varkala-beach-waves.jpg",
    providerName: "Sample Palm Courtyard",
    isDemo: true
  },
  {
    id: "med-ay-4",
    title: "Weekend Rejuvenation Session Plan — Sample Herb Manor",
    priceText: "₹ 12,800 Sample",
    description: "Two-day traditional bodycare and herbal dining itinerary at Sample Herb Manor.",
    category: "Ayurveda",
    imageUrl: "/photos/kumarakom-lake-houseboat.jpg",
    providerName: "Sample Herb Manor",
    isDemo: true
  },

  // --- Wellness Stay (4 Cards) ---
  {
    id: "med-ws-1",
    title: "4-Night Malabar Pool Wellness Stay — Sample Lagoon Haven",
    priceText: "₹ 29,000 Sample",
    description: "Quiet poolside garden stay with guided morning stretching at Sample Lagoon Haven.",
    category: "Wellness Stay",
    imageUrl: "/photos/medical-wellness-stay.jpg",
    providerName: "Sample Lagoon Haven",
    isDemo: true
  },
  {
    id: "med-ws-2",
    title: "3-Night Tea Hills Digital Detox — Sample Mist Sanctuary",
    priceText: "₹ 21,500 Sample",
    description: "Peaceful highland cottage stay with nature walks and balanced meals at Sample Mist Sanctuary.",
    category: "Wellness Stay",
    imageUrl: "/photos/munnar-tea-hills.jpg",
    providerName: "Sample Mist Sanctuary",
    isDemo: true
  },
  {
    id: "med-ws-3",
    title: "5-Night Backwater Mindfulness Stay — Sample Canal Villas",
    priceText: "₹ 34,500 Sample",
    description: "Unhurried canal-front villa stay with guided breathwork sessions at Sample Canal Villas.",
    category: "Wellness Stay",
    imageUrl: "/photos/stay-villa-pool.jpg",
    providerName: "Sample Canal Villas",
    isDemo: true
  },
  {
    id: "med-ws-4",
    title: "2-Night Cliffside Rest & Yoga Stay — Sample Sea Breeze Inn",
    priceText: "₹ 14,900 Sample",
    description: "Coastal morning yoga sessions and ocean-view accommodation at Sample Sea Breeze Inn.",
    category: "Wellness Stay",
    imageUrl: "/photos/kovalam-lighthouse-bay.jpg",
    providerName: "Sample Sea Breeze Inn",
    isDemo: true
  }
];
