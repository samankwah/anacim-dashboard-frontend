import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { Product, ReleaseDetail } from "../types";
import { MainPanel } from "./MainPanel";

const product: Product = {
  id: "rainfall",
  name: "Rainfall Forecast",
  category: "Short-term forecast",
  description: "Short-term rainfall forecast product."
};

const release: ReleaseDetail = {
  id: "run-a",
  run_id: "run-a",
  issued_at: "2026-06-18T06:00:00Z",
  modified_at: "2026-06-18T06:05:00Z",
  artifact_count: 1,
  products: ["rainfall"],
  metadata: {},
  artifacts: [
    {
      name: "Anacim_prevision_pluie.html",
      product_id: "rainfall",
      product_name: "Rainfall Forecast",
      kind: "html",
      size_bytes: 2048,
      modified_at: "2026-06-18T06:05:00Z",
      url: "/api/artifacts/run-a/Anacim_prevision_pluie.html",
      metadata: {}
    }
  ]
};

const marineProduct: Product = {
  id: "marine",
  name: "Marine Product",
  category: "Marine Products",
  description: "Marine forecast product."
};

const marineRelease: ReleaseDetail = {
  id: "run-marine",
  run_id: "run-marine",
  issued_at: "2026-06-18T06:00:00Z",
  modified_at: "2026-06-18T06:05:00Z",
  artifact_count: 3,
  products: ["marine"],
  metadata: {},
  artifacts: [
    {
      name: "MARINE_ANACIM (1).html",
      product_id: "marine",
      product_name: "Marine Product",
      kind: "html",
      size_bytes: 2048,
      modified_at: "2026-06-18T06:05:00Z",
      url: "/api/artifacts/run-marine/MARINE_ANACIM (1).html",
      metadata: {}
    },
    {
      name: "Weather_MARINE_ANACIM.html",
      product_id: "marine",
      product_name: "Marine Product",
      kind: "html",
      size_bytes: 2048,
      modified_at: "2026-06-18T06:05:00Z",
      url: "/api/artifacts/run-marine/Weather_MARINE_ANACIM.html",
      metadata: {}
    },
    {
      name: "SAP_MARINE_ANACIM.html",
      product_id: "marine",
      product_name: "Marine Product",
      kind: "html",
      size_bytes: 2048,
      modified_at: "2026-06-18T06:05:00Z",
      url: "/api/artifacts/run-marine/SAP_MARINE_ANACIM.html",
      metadata: {}
    }
  ]
};

describe("MainPanel", () => {
  it("shows the initial empty state", () => {
    render(<MainPanel product={null} release={null} loading={false} />);

    expect(screen.getByRole("heading", { name: "CHOOSE YOUR PRODUCT ON THE LEFT" })).toBeInTheDocument();
  });

  it("renders the report iframe and expandable viewer without the circled header or Open action", async () => {
    const user = userEvent.setup();
    render(<MainPanel product={product} release={release} loading={false} />);

    expect(screen.queryByRole("heading", { name: "Rainfall Forecast" })).not.toBeInTheDocument();
    expect(screen.queryByText("Run run-a")).not.toBeInTheDocument();
    expect(screen.queryByText("Release artifacts")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Reports and previews" })).not.toBeInTheDocument();
    expect(screen.queryByRole("tablist", { name: "Product artifacts" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Preview/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Open/i })).not.toBeInTheDocument();
    expect(screen.getByTitle("Anacim_prevision_pluie.html")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Expand/i }));
    expect(screen.getByRole("dialog", { name: "Expanded report viewer" })).toBeInTheDocument();
  });

  it("uses the requested marine submenu artifact when available", () => {
    render(
      <MainPanel
        product={marineProduct}
        release={marineRelease}
        loading={false}
        preferredArtifactNames={["Weather_MARINE_ANACIM.html"]}
      />
    );

    expect(screen.getByTitle("Weather_MARINE_ANACIM.html")).toBeInTheDocument();
    expect(screen.queryByTitle("MARINE_ANACIM (1).html")).not.toBeInTheDocument();
  });

  it("renders French expand labels when requested", async () => {
    const user = userEvent.setup();
    render(<MainPanel product={product} release={release} loading={false} language="fr" />);

    expect(screen.queryByRole("link", { name: /Ouvrir/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Agrandir/i }));
    expect(screen.getByRole("dialog", { name: "Visionneuse du rapport agrandie" })).toBeInTheDocument();
  });
});
