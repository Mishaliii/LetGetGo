export type PortalIconName =
  | "dashboard"
  | "updates"
  | "general"
  | "users"
  | "locations"
  | "mapPin"
  | "compass"
  | "image"
  | "star"
  | "stays"
  | "flights"
  | "route"
  | "airport"
  | "airline"
  | "car"
  | "package"
  | "ship"
  | "visa"
  | "blog"
  | "payout"
  | "tag"
  | "ticket"
  | "mail"
  | "calendar"
  | "settings";

export interface PortalNavLeaf {
  id: string;
  label: string;
  href: string;
  sampleBadge?: boolean;
  soonBadge?: boolean;
  icon: PortalIconName;
  adminOnly?: boolean;
}

export interface PortalNavGroup {
  kind: "group";
  id: string;
  label: string;
  icon: PortalIconName;
  defaultOpen?: boolean;
  items: PortalNavLeaf[];
}

export type PortalNavItem = (PortalNavLeaf & { kind: "item" }) | PortalNavGroup;

export function getAdminNavItems(role: "admin" | "editor"): PortalNavItem[] {
  const isFullAdmin = role === "admin";

  const generalItems: PortalNavLeaf[] = [
    ...(isFullAdmin
      ? [
          {
            id: "login-reg",
            label: "Login Registration",
            href: "/admin/users",
            icon: "users" as const,
            adminOnly: true
          },
          {
            id: "supplier-requests",
            label: "Supplier Requests",
            href: "/admin/supplier-requests",
            icon: "users" as const,
            adminOnly: true
          },
          {
            id: "subdealer-reg",
            label: "Sub Dealer Registration",
            href: "/admin/module/sub-dealer-registration",
            soonBadge: true,
            icon: "users" as const,
            adminOnly: true
          }
        ]
      : []),
    { id: "gen-settings", label: "Settings", href: "/admin/module/general-settings", icon: "settings" },
    { id: "gen-currencies", label: "Currencies", href: "/admin/module/currencies", icon: "settings" },
    { id: "gen-gateways", label: "Payment Gateways", href: "/admin/module/payment-gateways", icon: "settings" },
    { id: "gen-social", label: "Social Connections", href: "/admin/module/social-connections", icon: "settings" },
    { id: "gen-widget", label: "Widget", href: "/admin/module/widget", icon: "settings" },
    { id: "gen-sliders", label: "Homepage Sliders", href: "/admin/module/homepage-sliders", icon: "settings" },
    { id: "gen-email", label: "Email Templates", href: "/admin/module/email-templates", icon: "mail" },
    { id: "gen-sms", label: "SMS API Settings", href: "/admin/module/sms-settings", icon: "settings" },
    { id: "gen-backup", label: "Backup", href: "/admin/module/backup", icon: "settings" },
    { id: "gen-banip", label: "Ban IP", href: "/admin/module/ban-ip", icon: "settings" }
  ];

  const items: PortalNavItem[] = [
    {
      kind: "item",
      id: "dashboard",
      label: "DASHBOARD",
      href: "/admin",
      icon: "dashboard"
    },
    {
      kind: "item",
      id: "updates",
      label: "UPDATES",
      href: "/admin/module/updates",
      icon: "updates"
    },
    {
      kind: "group",
      id: "general",
      label: "GENERAL",
      icon: "general",
      defaultOpen: false,
      items: generalItems
    },
    {
      kind: "group",
      id: "hotel",
      label: "HOTEL",
      icon: "stays",
      defaultOpen: false,
      items: [
        ...(isFullAdmin
          ? [{ id: "hotels-list", label: "Hotels", href: "/admin/hotels", icon: "stays" as const }]
          : []),
        { id: "hotel-rooms", label: "Rooms", href: "/admin/module/hotel-rooms", icon: "stays" },
        { id: "hotel-extras", label: "Extras", href: "/admin/module/hotel-extras", icon: "settings" },
        { id: "hotel-reviews", label: "Reviews", href: "/admin/reviews", icon: "star" },
        { id: "hotel-settings", label: "Settings", href: "/admin/module/hotel-settings", icon: "settings" }
      ]
    },
    {
      kind: "group",
      id: "flights",
      label: "FLIGHTS",
      icon: "flights",
      defaultOpen: false,
      items: [
        { id: "flight-routes", label: "Routes", href: "/admin/flights?tab=routes", icon: "route", sampleBadge: true },
        { id: "flight-airports", label: "Airports", href: "/admin/flights?tab=airports", icon: "airport", sampleBadge: true },
        { id: "flight-settings", label: "Settings", href: "/admin/module/flight-settings", icon: "settings" },
        { id: "flight-airlines", label: "Airlines", href: "/admin/flights?tab=airlines", icon: "airline", sampleBadge: true },
        { id: "flight-countries", label: "Countries", href: "/admin/module/flight-countries", icon: "locations" },
        { id: "flight-featured", label: "Featured Flights", href: "/admin/flights?tab=featured", icon: "flights", sampleBadge: true }
      ]
    },
    {
      kind: "group",
      id: "boats",
      label: "BOATS",
      icon: "ship",
      defaultOpen: false,
      items: [
        ...(isFullAdmin
          ? [{ id: "boats-list", label: "Boats", href: "/admin/tours?tab=boats", icon: "ship" as const }]
          : []),
        { id: "boats-add", label: "Add New", href: "/admin/module/boats-add", icon: "ship" },
        { id: "boats-extras", label: "Extras", href: "/admin/module/boats-extras", icon: "settings" },
        { id: "boats-reviews", label: "Reviews", href: "/admin/reviews", icon: "star" },
        { id: "boats-settings", label: "Settings", href: "/admin/module/boats-settings", icon: "settings" }
      ]
    },
    {
      kind: "group",
      id: "rental",
      label: "RENTAL",
      icon: "car",
      defaultOpen: false,
      items: [
        ...(isFullAdmin
          ? [{ id: "rental-list", label: "Rental", href: "/admin/transfers", icon: "car" as const }]
          : []),
        { id: "rental-extras", label: "Extras", href: "/admin/module/rental-extras", icon: "settings" },
        { id: "rental-reviews", label: "Reviews", href: "/admin/reviews", icon: "star" },
        { id: "rental-settings", label: "Settings", href: "/admin/module/rental-settings", icon: "settings" }
      ]
    },
    {
      kind: "group",
      id: "tours",
      label: "TOURS",
      icon: "compass",
      defaultOpen: false,
      items: [
        ...(isFullAdmin
          ? [{ id: "tours-list", label: "Tours", href: "/admin/tours", icon: "package" as const }]
          : []),
        { id: "tours-extras", label: "Extras", href: "/admin/module/tours-extras", icon: "settings" },
        { id: "tours-reviews", label: "Reviews", href: "/admin/reviews", icon: "star" },
        { id: "tours-settings", label: "Settings", href: "/admin/module/tours-settings", icon: "settings" }
      ]
    },
    {
      kind: "group",
      id: "visa",
      label: "VISA",
      icon: "visa",
      defaultOpen: false,
      items: [
        { id: "visa-settings", label: "Settings", href: "/admin/module/visa-settings", icon: "settings" },
        { id: "visa-bookings", label: "Bookings", href: "/admin/module/visa-bookings", icon: "calendar" }
      ]
    },
    {
      kind: "group",
      id: "blog",
      label: "BLOG",
      icon: "blog",
      defaultOpen: false,
      items: [
        { id: "blog-posts", label: "Posts", href: "/admin/blog", icon: "blog" },
        { id: "blog-categories", label: "Blog Categories", href: "/admin/module/blog-categories", icon: "tag" },
        { id: "blog-settings", label: "Blog Settings", href: "/admin/module/blog-settings", icon: "settings" }
      ]
    },
    {
      kind: "group",
      id: "locations",
      label: "Locations",
      icon: "locations",
      defaultOpen: true,
      items: [
        { id: "destinations", label: "Destinations", href: "/admin/destinations", icon: "mapPin" },
        { id: "places", label: "Places", href: "/admin/destinations", icon: "compass" },
        { id: "photos", label: "Photos", href: "/admin/photos", icon: "image" },
        { id: "reviews", label: "Reviews", href: "/admin/reviews", icon: "star" }
      ]
    },
    {
      kind: "group",
      id: "payouts",
      label: "Payouts",
      icon: "payout",
      defaultOpen: false,
      items: [
        ...(isFullAdmin
          ? [
              { id: "payout-hotel", label: "Hotel", href: "/admin/payouts?type=hotel", icon: "payout" as const },
              { id: "payout-tours", label: "Tours", href: "/admin/payouts?type=tours", icon: "payout" as const }
            ]
          : [
              { id: "payout-overview", label: "Overview", href: "/admin/module/payouts", icon: "payout" as const }
            ])
      ]
    },
    {
      kind: "item",
      id: "offers",
      label: "OFFERS",
      href: "/admin/module/offers",
      icon: "tag"
    },
    {
      kind: "item",
      id: "coupons",
      label: "COUPONS",
      href: "/admin/module/coupons",
      icon: "ticket"
    },
    {
      kind: "item",
      id: "newsletter",
      label: "NEWSLETTER",
      href: "/admin/module/newsletter",
      icon: "mail"
    },
    {
      kind: "item",
      id: "bookings",
      label: "BOOKINGS",
      href: isFullAdmin ? "/admin/bookings" : "/admin/module/bookings",
      icon: "calendar"
    }
  ];

  return items;
}

export function getSupplierNavItems(): PortalNavItem[] {
  return [
    {
      kind: "item",
      id: "supplier-dashboard",
      label: "DASHBOARD",
      href: "/supplier",
      icon: "dashboard"
    },
    {
      kind: "group",
      id: "supplier-hotels-group",
      label: "HOTELS",
      icon: "stays",
      defaultOpen: true,
      items: [
        { id: "supplier-manage-hotels", label: "Manage Hotels", href: "/supplier/hotels", icon: "stays" },
        { id: "supplier-manage-rooms", label: "Manage Rooms", href: "/supplier/rooms", icon: "stays" },
        { id: "supplier-add-room", label: "Add Room", href: "/supplier/rooms?add=1", icon: "stays" },
        { id: "supplier-hotel-extras", label: "Extras", href: "/supplier/module/hotel-extras", icon: "settings" }
      ]
    },
    {
      kind: "group",
      id: "supplier-tours-group",
      label: "TOURS",
      icon: "ship",
      defaultOpen: false,
      items: [
        { id: "supplier-manage-tours", label: "Manage Tours", href: "/supplier/tours", icon: "compass" },
        { id: "supplier-tour-extras", label: "Extras", href: "/supplier/module/tour-extras", icon: "settings" }
      ]
    },
    {
      kind: "group",
      id: "supplier-locations-group",
      label: "Locations",
      icon: "locations",
      defaultOpen: false,
      items: [
        { id: "supplier-locations", label: "Locations", href: "/supplier/locations", icon: "mapPin" }
      ]
    },
    {
      kind: "item",
      id: "supplier-bookings",
      label: "BOOKINGS",
      href: "/supplier/bookings",
      icon: "calendar"
    },
    {
      kind: "item",
      id: "supplier-widgets",
      label: "WIDGETS",
      href: "/supplier/widgets",
      icon: "settings"
    }
  ];
}

export function isPortalLeafActive(item: PortalNavLeaf, pathname: string): boolean {
  const cleanHref = item.href.split("?")[0] || item.href;
  if (item.id === "supplier-add-room") {
    return false;
  }
  if (item.id === "places") {
    return pathname.includes("/places");
  }
  if (item.id === "destinations") {
    return (
      pathname === "/admin/destinations" ||
      (pathname.startsWith("/admin/destinations/") && !pathname.includes("/places"))
    );
  }
  if (cleanHref === "/admin" || cleanHref === "/supplier") {
    return pathname === cleanHref;
  }
  return pathname === cleanHref || pathname.startsWith(`${cleanHref}/`);
}
