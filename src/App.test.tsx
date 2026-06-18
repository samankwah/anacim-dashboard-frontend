import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import type { ProductCatalogResponse } from "./types";

const catalog: ProductCatalogResponse = {
  categories: [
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
    }
  ],
  products: []
};

class MockEventSource {
  onerror: (() => void) | null = null;

  constructor(readonly url: string) {}

  addEventListener() {}

  close() {}
}

describe("App language selection", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal("EventSource", MockEventSource);
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith("/api/products")) {
          return jsonResponse(catalog);
        }
        if (url.endsWith("/api/releases")) {
          return jsonResponse([]);
        }
        return { ok: false, status: 404, json: async () => ({}) } as Response;
      })
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it("translates application chrome when a different language is selected", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText("Forecast Dashboard")).toBeInTheDocument();
    expect(await screen.findByText("3 products")).toBeInTheDocument();

    await user.selectOptions(screen.getByRole("combobox", { name: "Language" }), "fr");

    expect(screen.getByText("Tableau de bord des prévisions")).toBeInTheDocument();
    expect(screen.getByText("Mises à jour en direct activées")).toBeInTheDocument();
    expect(screen.getByText("3 produits")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Rechercher")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Actualiser/i })).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute("lang", "fr");
    expect(localStorage.getItem("anacim-dashboard-language")).toBe("fr");
  });
});

function jsonResponse(data: unknown): Response {
  return {
    ok: true,
    status: 200,
    json: async () => data
  } as Response;
}
