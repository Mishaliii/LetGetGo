export interface KeralaAirportGateway {
  code: "COK" | "TRV" | "CCJ" | "CNN";
  city: string;
  airport: string;
  hubFor: string;
}

export const KERALA_AIRPORT_GATEWAYS: KeralaAirportGateway[] = [
  {
    code: "COK",
    city: "Kochi (Cochin)",
    airport: "Cochin International Airport",
    hubFor: "Nedumbassery hub for Fort Kochi heritage, Munnar high ranges, and Alappuzha canals."
  },
  {
    code: "TRV",
    city: "Thiruvananthapuram",
    airport: "Trivandrum International Airport",
    hubFor: "Southern coastal gateway for Kovalam, Varkala red cliffs, and Ponmudi hills."
  },
  {
    code: "CCJ",
    city: "Kozhikode (Calicut)",
    airport: "Calicut International Airport",
    hubFor: "Karipur gateway serving Wayanad plateaus, Beypore coast, and central Malabar."
  },
  {
    code: "CNN",
    city: "Kannur",
    airport: "Kannur International Airport",
    hubFor: "Mattannur airport connecting North Malabar beaches, Bekal Fort, and coastal towns."
  }
];
