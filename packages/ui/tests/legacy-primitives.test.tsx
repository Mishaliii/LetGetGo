import { describe, it, expect } from "vitest";
import {
  Header,
  CategoryPills,
  PillButton,
  OutlinedPill,
  GradientBand,
  SearchFieldRow,
  FilterSidebarGroup,
  ResultCard,
  TabRow,
  FareSummaryPanel,
  FormInput,
  Badge,
  Breadcrumb,
  Footer
} from "../src/index";

describe("Legacy UI Foundation Primitives", () => {
  it("exports all legacy foundation components cleanly", () => {
    expect(Header).toBeDefined();
    expect(CategoryPills).toBeDefined();
    expect(PillButton).toBeDefined();
    expect(OutlinedPill).toBeDefined();
    expect(GradientBand).toBeDefined();
    expect(SearchFieldRow).toBeDefined();
    expect(FilterSidebarGroup).toBeDefined();
    expect(ResultCard).toBeDefined();
    expect(TabRow).toBeDefined();
    expect(FareSummaryPanel).toBeDefined();
    expect(FormInput).toBeDefined();
    expect(Badge).toBeDefined();
    expect(Breadcrumb).toBeDefined();
    expect(Footer).toBeDefined();
  });
});
