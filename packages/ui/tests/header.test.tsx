import { describe, it, expect } from "vitest";
import { renderToString } from "react-dom/server";
import { Header } from "../src/components/header";
import { Logo } from "../src/components/logo";
import { CategoryPills } from "../src/components/category-pills";
import { Footer } from "../src/components/footer";

describe("Shared Logo component", () => {
  it("renders /images/logo.png inside a link when href is provided", () => {
    const html = renderToString(<Logo size="sm" href="/" />);
    expect(html).toContain('src="/images/logo.png"');
    expect(html).toContain('href="/"');
  });
});

describe("Header navigation and account menu", () => {
  it("renders in logged-out mode without Home link: shows Logo, Search, Post, Alert, Trips and Login", () => {
    const html = renderToString(
      <Header variant="inner" user={null} />
    );

    // No explicit Home link anywhere
    expect(html).not.toContain(">Home<");
    // Shared logo links to /
    expect(html).toContain('src="/images/logo.png"');
    expect(html).toContain('href="/"');
    // Post & Alert link to /sign-in when signed out
    expect(html).toContain('href="/sign-in"');
    expect(html).toContain("<span>Post</span>");
    expect(html).toContain("<span>Alert</span>");
    // Trips goes to account trips area
    expect(html).toContain('href="/account?tab=trips"');
    expect(html).toContain("<span>Trips</span>");
    // Login pill present
    expect(html).toContain("Login");
    // Mobile search & menu triggers present
    expect(html).toContain('aria-label="Search"');
    expect(html).toContain('aria-label="Open menu"');
  });

  it("renders in authenticated mode without Home link: shows Post, Alert, Trips and user display name", () => {
    const html = renderToString(
      <Header
        variant="inner"
        user={{ displayName: "Arun Kumar", email: "arun@example.com" }}
      />
    );

    expect(html).not.toContain(">Home<");
    expect(html).toContain("Arun Kumar");
    expect(html).toContain("Post");
    expect(html).toContain("Alert");
    expect(html).toContain("Trips");
  });

  it("renders home variant with shared Logo and AI trip button", () => {
    const html = renderToString(
      <Header variant="home" user={null} />
    );

    expect(html).toContain('src="/images/logo.png"');
    expect(html).toContain("Create Trip with AI");
    expect(html).toContain("Login");
  });
});

describe("CategoryPills navigation", () => {
  it("renders legacy categories with Coming soon Trains and Cruise and no Bus", () => {
    const html = renderToString(<CategoryPills activeCategory="stays" />);
    expect(html).toContain("Flights");
    expect(html).toContain("Stays");
    expect(html).toContain("Cars");
    expect(html).toContain("Packages");
    expect(html).toContain("Destinations");
    expect(html).toContain("Trains");
    expect(html).toContain("Cruise");
    expect(html).toContain("Coming soon");
    expect(html).not.toContain("Bus");
    expect(html).not.toContain("Flight + Hotel");
  });
});

describe("Footer 5-column legacy layout", () => {
  it("renders 5 columns on bg-ground with shared Logo and clean links", () => {
    const html = renderToString(<Footer />);
    expect(html).toContain("bg-ground");
    expect(html).toContain('src="/images/logo.png"');
    expect(html).toContain("Product Offering");
    expect(html).toContain("Company");
    expect(html).toContain("Travel Resources");
    expect(html).toContain("More Links");
    expect(html).toContain("Our Products");
    expect(html).not.toContain("Tranks");
    expect(html).not.toContain("Privacy Policy");
  });
});
