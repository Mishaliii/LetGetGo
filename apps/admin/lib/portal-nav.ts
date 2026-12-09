export type PortalIconName =
  | "dashboard"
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
  | "tag"
  | "ticket"
  | "mail"
  | "calendar"
  | "settings";

export interface PortalNavLeaf {
  id: string;
  label: string;
  href?: string;
  comingSoon?: boolean;
  sampleBadge?: boolean;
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
  const items: PortalNavItem[] = [
    {
      kind: "item",
      id: "dashboard",
      label: "Dashboard",
      href: "/admin",
      icon: "dashboard"
    }
  ];

  if (role === "admin") {
    items.push({
      kind: "item",
      id: "users-roles",
      label: "Users and Roles",
      href: "/admin/users",
      icon: "users",
      adminOnly: true
    });
  }

  items.push(
    {
      kind: "group",
      id: "locations",
      label: "Locations",
      icon: "locations",
      defaultOpen: true,
      items: [
        {
          id: "destinations",
          label: "Destinations",
          href: "/admin/destinations",
          icon: "mapPin"
        },
        {
          id: "places",
          label: "Places",
          href: "/admin/destinations",
          icon: "compass"
        },
        {
          id: "photos",
          label: "Photos",
          href: "/admin/photos",
          icon: "image"
        },
        {
          id: "reviews",
          label: "Reviews",
          href: "/admin/reviews",
          icon: "star"
        }
      ]
    },
    {
      kind: "item",
      id: "stays",
      label: "Stays",
      icon: "stays",
      comingSoon: true
    },
    {
      kind: "group",
      id: "flights",
      label: "Flights",
      icon: "flights",
      defaultOpen: false,
      items: [
        {
          id: "flight-routes",
          label: "Routes",
          icon: "route",
          comingSoon: true,
          sampleBadge: true
        },
        {
          id: "flight-airports",
          label: "Airports",
          icon: "airport",
          comingSoon: true,
          sampleBadge: true
        },
        {
          id: "flight-airlines",
          label: "Airlines",
          icon: "airline",
          comingSoon: true,
          sampleBadge: true
        }
      ]
    },
    {
      kind: "item",
      id: "cars-transfers",
      label: "Cars and Transfers",
      href: "/admin/transfers",
      icon: "car"
    },
    {
      kind: "item",
      id: "packages",
      label: "Packages",
      icon: "package",
      comingSoon: true
    },
    {
      kind: "item",
      id: "offers",
      label: "Offers",
      icon: "tag",
      comingSoon: true
    },
    {
      kind: "item",
      id: "coupons",
      label: "Coupons",
      icon: "ticket",
      comingSoon: true
    },
    {
      kind: "item",
      id: "newsletter",
      label: "Newsletter",
      icon: "mail",
      comingSoon: true
    },
    {
      kind: "item",
      id: "bookings",
      label: "Bookings",
      icon: "calendar",
      comingSoon: true
    },
    {
      kind: "item",
      id: "settings",
      label: "Settings",
      icon: "settings",
      comingSoon: true
    }
  );

  return items;
}

export function getSupplierNavItems(): PortalNavItem[] {
  return [
    {
      kind: "item",
      id: "supplier-dashboard",
      label: "Dashboard",
      href: "/supplier",
      icon: "dashboard"
    },
    {
      kind: "item",
      id: "supplier-hotels",
      label: "Hotels",
      icon: "stays",
      comingSoon: true
    },
    {
      kind: "item",
      id: "supplier-tours",
      label: "Tours",
      icon: "compass",
      comingSoon: true
    },
    {
      kind: "item",
      id: "supplier-locations",
      label: "Locations",
      icon: "locations",
      comingSoon: true
    },
    {
      kind: "item",
      id: "supplier-bookings",
      label: "Bookings",
      icon: "calendar",
      comingSoon: true
    },
    {
      kind: "item",
      id: "supplier-widgets",
      label: "Widgets",
      icon: "settings",
      comingSoon: true
    }
  ];
}

export function isPortalLeafActive(item: PortalNavLeaf, pathname: string): boolean {
  if (!item.href || item.comingSoon) {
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
  if (item.href === "/admin" || item.href === "/supplier") {
    return pathname === item.href;
  }
  return pathname.startsWith(item.href);
}
