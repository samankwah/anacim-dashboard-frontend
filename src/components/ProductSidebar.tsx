import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import {
  getTranslations,
  translateCategoryName,
  translateProduct,
  type Language
} from "../i18n";
import type { Product, ProductCategory } from "../types";

interface ProductSidebarProps {
  categories: ProductCategory[];
  language?: Language;
  selectedArtifactNames?: string[];
  releasedProductIds?: Set<string>;
  selectedProductId: string | null;
  onSelectProduct: (product: Product, preferredArtifactNames?: string[]) => void;
}

export function ProductSidebar({
  categories,
  language = "en",
  selectedArtifactNames = [],
  releasedProductIds,
  selectedProductId,
  onSelectProduct
}: ProductSidebarProps) {
  const [query, setQuery] = useState("");
  const [openCategories, setOpenCategories] = useState<Set<string>>(() => new Set());
  const t = getTranslations(language);

  const sidebarCategories = useMemo(
    () => categories.filter((category) => !isHiddenCategory(category.name)),
    [categories]
  );

  const visibleCategories = useMemo(() => {
    const needle = query.toLowerCase();
    return sidebarCategories.map((category) => ({
      ...category,
      products: category.products.filter((product) => {
        if (!needle) {
          return true;
        }
        const productText = translateProduct(product, language);
        const submenuItems = getProductSubmenuItems(product.id)
          .map((item) => item.label)
          .join(" ");
        const searchableText = `${product.name} ${product.description} ${productText.name} ${productText.description} ${submenuItems}`;
        return searchableText.toLowerCase().includes(needle);
      })
    }));
  }, [language, query, sidebarCategories]);

  function toggleCategory(categoryName: string) {
    setOpenCategories((current) => {
      if (current.has(categoryName)) {
        return new Set();
      }
      return new Set([categoryName]);
    });
  }

  return (
    <aside className="product-sidebar" aria-label={t.products}>
      <label className="search-field">
        <Search size={16} aria-hidden="true" />
        <span className="sr-only">{t.searchProducts}</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t.search}
          type="search"
        />
      </label>

      <nav className="category-list" aria-label={t.productCategories}>
        {visibleCategories.map((category) => {
          const isOpen = openCategories.has(category.name);
          const categoryText = translateCategoryName(category.name, language);
          return (
            <section className="category-section" key={category.name}>
              <button
                aria-expanded={isOpen}
                aria-label={categoryText}
                className="category-toggle"
                onClick={() => toggleCategory(category.name)}
                type="button"
              >
                {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <span>{categoryText}</span>
              </button>
              {isOpen ? (
                <div className="product-links">
                  {category.products.length ? (
                    category.products.map((product) => {
                      const productText = translateProduct(product, language);
                      const submenuItems = getProductSubmenuItems(product.id);
                      if (submenuItems.length) {
                        return (
                          <div className="product-submenu-items product-submenu-items-root" key={product.id}>
                            {submenuItems.map((item) => (
                              <button
                                className={
                                  selectedProductId === product.id &&
                                  matchesSelectedArtifactNames(
                                    selectedArtifactNames,
                                    item.artifactNames
                                  )
                                    ? "product-submenu-link product-submenu-link-active"
                                    : "product-submenu-link"
                                }
                                key={item.label}
                                onClick={() => {
                                  setOpenCategories(new Set([category.name]));
                                  onSelectProduct(product, item.artifactNames);
                                }}
                                type="button"
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        );
                      }

                      return (
                        <button
                          aria-label={productText.name}
                          className={
                            product.id === selectedProductId
                              ? "product-link product-link-active"
                              : "product-link"
                          }
                          key={product.id}
                          onClick={() => {
                            setOpenCategories(new Set([category.name]));
                            onSelectProduct(product);
                          }}
                          type="button"
                        >
                          <span>{productText.name}</span>
                          {releasedProductIds?.has(product.id) ? (
                            <span className="product-status-dot" aria-hidden="true" />
                          ) : null}
                        </button>
                      );
                    })
                  ) : (
                    <div className="empty-category">{t.noProducts}</div>
                  )}
                </div>
              ) : null}
            </section>
          );
        })}
      </nav>
    </aside>
  );
}

interface ProductSubmenuItem {
  label: string;
  artifactNames: string[];
}

function getProductSubmenuItems(productId: string): ProductSubmenuItem[] {
  if (productId === "marine") {
    return [
      {
        label: "Marine Anacim",
        artifactNames: ["MARINE_ANACIM (1).html", "MARINE_ANACIM.html"]
      },
      {
        label: "Weather Marine Anacim",
        artifactNames: ["Weather_MARINE_ANACIM.html"]
      },
      {
        label: "SAP Marine Anacim",
        artifactNames: ["SAP_MARINE_ANACIM.html"]
      }
    ];
  }
  return [];
}

function matchesSelectedArtifactNames(selectedNames: string[], itemNames: string[]): boolean {
  const normalizedSelectedNames = new Set(selectedNames.map(normalizeArtifactName));
  return itemNames.some((itemName) => normalizedSelectedNames.has(normalizeArtifactName(itemName)));
}

function normalizeArtifactName(value: string): string {
  return value.trim().toLowerCase();
}

function isHiddenCategory(categoryName: string): boolean {
  const normalizedName = categoryName.trim().toLowerCase();
  return (
    normalizedName.includes("assessment") ||
    normalizedName.includes("accessment") ||
    normalizedName.includes("meteogram") ||
    normalizedName.includes("training") ||
    (normalizedName.includes("archive") && normalizedName.includes("old"))
  );
}
