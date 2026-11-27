import { describe, it, expect } from "vitest";
import { renderToString } from "react-dom/server";
import { Header } from "../src/components/header";

describe("Header navigation and account menu", () => {
  it("renders in logged-out mode: shows Home and Login, hides Post/Alert/Trips", () => {
    const html = renderToString(
      <Header variant="inner" user={null} />
    );

    // Explicit Home link present
    expect(html).toContain("Home");
    // Login button present
    expect(html).toContain("Login");
    // Unbuilt items hidden for logged-out visitors
    expect(html).not.toContain("<span>Post</span>");
    expect(html).not.toContain("<span>Alert</span>");
    expect(html).not.toContain("<span>Trips</span>");
  });

  it("renders in authenticated mode: shows Post, Alert, Trips and user display name", () => {
    const html = renderToString(
      <Header
        variant="inner"
        user={{ displayName: "Arun Kumar", email: "arun@example.com" }}
      />
    );

    expect(html).toContain("Home");
    expect(html).toContain("Arun Kumar");
    expect(html).toContain("Post");
    expect(html).toContain("Alert");
    expect(html).toContain("Trips");
  });

  it("renders home variant with top bar and AI trip button", () => {
    const html = renderToString(
      <Header variant="home" user={null} />
    );

    expect(html).toContain("Create Trip with AI");
    expect(html).toContain("Login");
  });
});
