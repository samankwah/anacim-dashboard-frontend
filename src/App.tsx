import { Activity, Clock3, Globe2, PackageCheck, RefreshCw, Radio } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { API_BASE_URL, getProducts, getRelease, getReleases } from "./api";
import { MainPanel } from "./components/MainPanel";
import { ProductSidebar } from "./components/ProductSidebar";
import {
  formatLocalizedDate,
  getTranslations,
  isLanguage,
  languageOptions,
  type Language,
  type TranslationSet
} from "./i18n";
import type { Product, ProductCategory, ReleaseDetail, ReleaseSummary } from "./types";

type ErrorState =
  | { message: string }
  | { translationKey: "loadProductsError" | "loadReleasesError" | "loadReleaseDetailError" };

function App() {
  const [language, setLanguage] = useState<Language>(() => getInitialLanguage());
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [releases, setReleases] = useState<ReleaseSummary[]>([]);
  const [releaseDetail, setReleaseDetail] = useState<ReleaseDetail | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedArtifactNames, setSelectedArtifactNames] = useState<string[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [loadingRelease, setLoadingRelease] = useState(false);
  const [error, setError] = useState<ErrorState | null>(null);
  const t = getTranslations(language);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem("anacim-dashboard-language", language);
    } catch {
      // Ignore storage failures so language switching still works in restricted browsers.
    }
  }, [language]);

  const loadCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const catalog = await getProducts();
      setCategories(catalog.categories);
      setError(null);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? { message: requestError.message }
          : { translationKey: "loadProductsError" }
      );
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  const loadReleases = useCallback(async () => {
    try {
      const latestReleases = await getReleases();
      setReleases(latestReleases);
      setError(null);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? { message: requestError.message }
          : { translationKey: "loadReleasesError" }
      );
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
    void loadReleases();
  }, [loadCatalog, loadReleases]);

  useEffect(() => {
    const source = new EventSource(`${API_BASE_URL}/api/events`);
    source.addEventListener("refresh", () => {
      void loadReleases();
    });
    source.onerror = () => {
      source.close();
    };
    return () => source.close();
  }, [loadReleases]);

  const selectedReleaseSummary = useMemo(() => {
    if (!selectedProduct) {
      return null;
    }
    return releases.find((release) => release.products.includes(selectedProduct.id)) ?? null;
  }, [releases, selectedProduct]);

  const dashboardStats = useMemo(() => {
    const releasedProductIds = new Set<string>();
    let artifactCount = 0;
    let latestTimestamp = "";

    for (const release of releases) {
      artifactCount += release.artifact_count;
      for (const productId of release.products) {
        releasedProductIds.add(productId);
      }

      const candidate = release.modified_at || release.issued_at;
      if (!latestTimestamp || new Date(candidate).getTime() > new Date(latestTimestamp).getTime()) {
        latestTimestamp = candidate;
      }
    }

    const productCount = categories.reduce((total, category) => total + category.products.length, 0);

    return {
      artifactCount,
      latestTimestamp,
      productCount,
      releaseCount: releases.length,
      releasedProductIds
    };
  }, [categories, releases]);

  useEffect(() => {
    async function loadReleaseDetail() {
      if (!selectedReleaseSummary) {
        setReleaseDetail(null);
        return;
      }
      setLoadingRelease(true);
      try {
        setReleaseDetail(await getRelease(selectedReleaseSummary.id));
        setError(null);
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? { message: requestError.message }
            : { translationKey: "loadReleaseDetailError" }
        );
      } finally {
        setLoadingRelease(false);
      }
    }

    void loadReleaseDetail();
  }, [selectedReleaseSummary]);

  const handleSelectProduct = useCallback((product: Product, preferredArtifactNames: string[] = []) => {
    setSelectedProduct(product);
    setSelectedArtifactNames(preferredArtifactNames);
  }, []);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-block">
          <span className="brand-mark">A</span>
          <div>
            <p>ANACIM</p>
            <strong>{t.dashboardTitle}</strong>
          </div>
        </div>
        <div className="topbar-status" aria-label={t.dashboardStatusLabel}>
          <span className="live-chip">
            <Radio size={16} aria-hidden="true" />
            {t.liveUpdatesArmed}
          </span>
          <span>
            <PackageCheck size={16} aria-hidden="true" />
            {t.productsCount(dashboardStats.productCount)}
          </span>
          <span>
            <PackageCheck size={16} aria-hidden="true" />
            {t.releasesCount(dashboardStats.releaseCount)}
          </span>
          <span>
            <Activity size={16} aria-hidden="true" />
            {t.artifactsCount(dashboardStats.artifactCount)}
          </span>
          <span>
            <Clock3 size={16} aria-hidden="true" />
            {dashboardStats.latestTimestamp
              ? t.updatedAt(
                  formatLocalizedDate(dashboardStats.latestTimestamp, language, {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                  })
                )
              : t.awaitingReleases}
          </span>
        </div>
        <div className="topbar-actions">
          <label className="language-select">
            <Globe2 size={16} aria-hidden="true" />
            <span className="sr-only">{t.language}</span>
            <select
              aria-label={t.language}
              value={language}
              onChange={(event) => {
                if (isLanguage(event.target.value)) {
                  setLanguage(event.target.value);
                }
              }}
            >
              {languageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.shortLabel}
                </option>
              ))}
            </select>
          </label>
          <button className="refresh-button" onClick={loadReleases} type="button">
            <RefreshCw size={16} aria-hidden="true" />
            {t.refresh}
          </button>
        </div>
      </header>

      {error ? <div className="error-banner">{formatError(error, t)}</div> : null}

      <div className="workspace" id="products">
        {loadingCatalog ? (
          <aside className="product-sidebar" aria-label={t.products}>
            <div className="sidebar-loading">{t.loadingProducts}</div>
          </aside>
        ) : (
          <ProductSidebar
            categories={categories}
            language={language}
            onSelectProduct={handleSelectProduct}
            releasedProductIds={dashboardStats.releasedProductIds}
            selectedArtifactNames={selectedArtifactNames}
            selectedProductId={selectedProduct?.id ?? null}
          />
        )}
        <MainPanel
          product={selectedProduct}
          release={releaseDetail}
          loading={loadingRelease}
          language={language}
          preferredArtifactNames={selectedArtifactNames}
        />
      </div>
    </div>
  );
}

function getInitialLanguage(): Language {
  try {
    const storedLanguage = localStorage.getItem("anacim-dashboard-language");
    if (storedLanguage && isLanguage(storedLanguage)) {
      return storedLanguage;
    }
  } catch {
    return "en";
  }
  return "en";
}

function formatError(error: ErrorState, t: TranslationSet): string {
  if ("message" in error) {
    return error.message;
  }
  return t[error.translationKey];
}

export default App;
