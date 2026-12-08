import { Logo } from "./logo";

export interface FooterProps {
  className?: string;
}

interface FooterLinkItem {
  label: string;
  href?: string;
}

interface FooterColumn {
  heading: string;
  items: FooterLinkItem[];
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Product Offering",
    items: [
      { label: "Flights", href: "/flights" },
      { label: "Stays", href: "/stays" },
      { label: "Cars & Transfers", href: "/transfers" },
      { label: "Kerala Packages", href: "/packages" },
      { label: "Route Planner", href: "/plan" },
      { label: "Group Trip Space", href: "/trip/new" }
    ]
  },
  {
    heading: "Company",
    items: [
      { label: "My Account", href: "/account" },
      { label: "My Bookings", href: "/bookings" },
      { label: "Traveler Sign In", href: "/sign-in" },
      { label: "Create Account", href: "/sign-up" }
    ]
  },
  {
    heading: "Travel Resources",
    items: [
      { label: "Destinations", href: "/destinations" },
      { label: "Fort Kochi", href: "/destinations/fort-kochi" },
      { label: "Munnar", href: "/destinations/munnar" },
      { label: "Alappuzha", href: "/destinations/alappuzha" },
      { label: "Wayanad", href: "/destinations/wayanad" }
    ]
  },
  {
    heading: "More Links",
    items: [
      { label: "Saved Trips", href: "/account?tab=trips" },
      { label: "Group Trips", href: "/trips" },
      { label: "Fixed-fare transfers" },
      { label: "Sample mode disclosures" }
    ]
  },
  {
    heading: "Our Products",
    items: [
      { label: "Flight Search", href: "/flights" },
      { label: "Stay Listings", href: "/stays" },
      { label: "Transfer Quotes", href: "/transfers" },
      { label: "Package Directory", href: "/packages" },
      { label: "Destination Planner", href: "/plan" }
    ]
  }
];

export function Footer({ className = "" }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={`w-full text-ink ${className}`}>
      {/* Legacy #about 5-column block on light grey ground */}
      <div className="w-full bg-ground border-t border-line py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-line">
            <Logo size="sm" href="/" />
            <p className="text-xs sm:text-sm text-muted max-w-md">
              Kerala-first trip planning, fixed-fare transfers, and group trip spaces.
            </p>
          </div>

          <nav
            aria-label="Footer Directory"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8"
          >
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading} className="space-y-3">
                <h3 className="font-poppins text-sm sm:text-base font-bold text-ink">
                  {col.heading}
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm">
                  {col.items.map((item) => (
                    <li key={item.label}>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="text-ink/80 hover:text-red transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy rounded-sm"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <span className="text-muted">{item.label}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* Legacy #footer navy bottom bar */}
      <div className="w-full bg-navy text-white py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <nav aria-label="Footer Quick Links">
            <ul className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-2 text-white/85">
              <li>
                <a href="/destinations" className="hover:text-white transition-colors">
                  Destinations
                </a>
              </li>
              <li>
                <a href="/flights" className="hover:text-white transition-colors">
                  Flights
                </a>
              </li>
              <li>
                <a href="/stays" className="hover:text-white transition-colors">
                  Stays
                </a>
              </li>
              <li>
                <a href="/transfers" className="hover:text-white transition-colors">
                  Cars
                </a>
              </li>
              <li>
                <a href="/packages" className="hover:text-white transition-colors">
                  Packages
                </a>
              </li>
              <li>
                <a href="/plan" className="hover:text-white transition-colors">
                  Plan a trip
                </a>
              </li>
            </ul>
          </nav>

          <p className="text-white/75 text-center sm:text-right">
            &copy; {currentYear} LetGetGo. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
