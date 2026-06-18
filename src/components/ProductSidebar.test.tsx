import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ProductCategory } from "../types";
import { ProductSidebar } from "./ProductSidebar";

const categories: ProductCategory[] = [
  {
    name: "Observations",
    products: [
      {
        id: "pm10",
        name: "PM10",
        category: "Observations",
        description: "Air quality"
      }
    ]
  },
  {
    name: "Meteo Meteograms",
    products: []
  },
  {
    name: "Short-term forecast",
    products: [
      {
        id: "rainfall",
        name: "Prevision de Pluie",
        category: "Short-term forecast",
        description: "Rainfall"
      }
    ]
  },
  {
    name: "Marine Products",
    products: [
      {
        id: "marine",
        name: "Marine Product",
        category: "Marine Products",
        description: "Marine forecast"
      }
    ]
  },
  {
    name: "Assessment",
    products: [
      {
        id: "assessment",
        name: "Assessment Report",
        category: "Assessment",
        description: "Internal assessment"
      }
    ]
  },
  {
    name: "Training",
    products: [
      {
        id: "training",
        name: "Training Material",
        category: "Training",
        description: "Training"
      }
    ]
  },
  {
    name: "Archive - Old website",
    products: [
      {
        id: "old-archive",
        name: "Old Archive",
        category: "Archive - Old website",
        description: "Archived content"
      }
    ]
  }
];

describe("ProductSidebar", () => {
  it("filters products by name with case-insensitive search", async () => {
    const user = userEvent.setup();
    render(<ProductSidebar categories={categories} selectedProductId={null} onSelectProduct={vi.fn()} />);

    await user.type(screen.getByPlaceholderText("Search"), "pm10");

    expect(screen.queryByRole("button", { name: "PM10" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Observations/i }));

    expect(screen.getByRole("button", { name: "PM10" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Rainfall Forecast" })).not.toBeInTheDocument();

    expect(screen.queryByLabelText("Case-sensitive")).not.toBeInTheDocument();
  });

  it("opens groups on request and calls selection handler", async () => {
    const user = userEvent.setup();
    const onSelectProduct = vi.fn();
    render(
      <ProductSidebar
        categories={categories}
        selectedProductId="rainfall"
        onSelectProduct={onSelectProduct}
      />
    );

    const groupButton = screen.getByRole("button", { name: /Short-term forecast/i });
    expect(groupButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "Rainfall Forecast" })).not.toBeInTheDocument();

    await user.click(groupButton);
    expect(groupButton).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Rainfall Forecast" })).toHaveClass(
      "product-link-active"
    );

    const marineGroupButton = screen.getByRole("button", { name: /Marine Products/i });
    await user.click(marineGroupButton);
    expect(groupButton).toHaveAttribute("aria-expanded", "false");
    expect(marineGroupButton).toHaveAttribute("aria-expanded", "true");
    expect(screen.queryByRole("button", { name: "Marine Product" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Marine Anacim" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Weather Marine Anacim" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "SAP Marine Anacim" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Weather Marine Anacim" }));
    expect(onSelectProduct).toHaveBeenCalledWith(expect.objectContaining({ id: "marine" }), [
      "Weather_MARINE_ANACIM.html"
    ]);

    await user.click(marineGroupButton);
    expect(marineGroupButton).toHaveAttribute("aria-expanded", "false");
    expect(
      within(screen.getByLabelText("Product categories")).queryByRole("button", {
        name: "Weather Marine Anacim"
      })
    ).not.toBeInTheDocument();
  });

  it("closes any open group when another sidebar group is opened", async () => {
    const user = userEvent.setup();
    render(<ProductSidebar categories={categories} selectedProductId={null} onSelectProduct={vi.fn()} />);

    const observationsButton = screen.getByRole("button", { name: /Observations/i });
    const forecastButton = screen.getByRole("button", { name: /Short-term forecast/i });

    await user.click(observationsButton);
    expect(observationsButton).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "PM10" })).toBeInTheDocument();

    await user.click(forecastButton);
    expect(observationsButton).toHaveAttribute("aria-expanded", "false");
    expect(forecastButton).toHaveAttribute("aria-expanded", "true");
    expect(screen.queryByRole("button", { name: "PM10" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Rainfall Forecast" })).toBeInTheDocument();
  });

  it("renders French sidebar labels and product names", async () => {
    const user = userEvent.setup();
    render(
      <ProductSidebar
        categories={categories}
        language="fr"
        selectedProductId={null}
        onSelectProduct={vi.fn()}
      />
    );

    expect(screen.getByRole("complementary", { name: "Produits" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Rechercher")).toBeInTheDocument();
    expect(screen.queryByLabelText("Respecter la casse")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Prévision à court terme/i }));
    expect(screen.getByRole("button", { name: "Prévision de Pluie" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Produits marins/i }));
    expect(screen.queryByRole("button", { name: "Produit Marine" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Marine Anacim" })).toBeInTheDocument();
  });

  it("omits meteograms, assessment, training, and old archive categories", () => {
    render(<ProductSidebar categories={categories} selectedProductId={null} onSelectProduct={vi.fn()} />);

    expect(screen.queryByRole("button", { name: /Meteo Meteograms/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Assessment/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Training/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Archive - Old website/i })).not.toBeInTheDocument();
    expect(screen.queryByText("3 available")).not.toBeInTheDocument();
  });
});
