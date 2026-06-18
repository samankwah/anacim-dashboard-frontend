import type { Product } from "./types";

export type Language = "en" | "fr";

export interface TranslationSet {
  locale: string;
  languageLabel: string;
  dashboardTitle: string;
  dashboardStatusLabel: string;
  liveUpdatesArmed: string;
  products: string;
  loading: string;
  loadingProducts: string;
  refresh: string;
  language: string;
  awaitingReleases: string;
  search: string;
  searchProducts: string;
  productCategories: string;
  noProducts: string;
  noProductSelected: string;
  productConsoleKicker: string;
  chooseProductHeading: string;
  chooseProductBody: string;
  fetchingLatestRelease: string;
  loadingLatestRelease: string;
  noReleaseArtifacts: string;
  noReleaseAvailable: string;
  refreshOrAddData: string;
  latestRelease: string;
  reportViewer: string;
  open: string;
  expand: string;
  expandedReportViewer: string;
  expandedViewer: string;
  closeViewer: string;
  loadProductsError: string;
  loadReleasesError: string;
  loadReleaseDetailError: string;
  productsCount: (count: number) => string;
  releasesCount: (count: number) => string;
  artifactsCount: (count: number) => string;
  availableCount: (count: number) => string;
  updatedAt: (dateText: string) => string;
  runValue: (runId: string) => string;
  issuedAt: (dateText: string) => string;
}

export const languageOptions: Array<{ value: Language; shortLabel: string; label: string }> = [
  { value: "en", shortLabel: "EN", label: "English" },
  { value: "fr", shortLabel: "FR", label: "Français" }
];

export const translations: Record<Language, TranslationSet> = {
  en: {
    locale: "en-US",
    languageLabel: "English",
    dashboardTitle: "Forecast Dashboard",
    dashboardStatusLabel: "Dashboard status",
    liveUpdatesArmed: "Live updates armed",
    products: "Products",
    loading: "Loading",
    loadingProducts: "Loading products...",
    refresh: "Refresh",
    language: "Language",
    awaitingReleases: "Awaiting releases",
    search: "Search",
    searchProducts: "Search products",
    productCategories: "Product categories",
    noProducts: "No products",
    noProductSelected: "No product selected",
    productConsoleKicker: "ANACIM product console",
    chooseProductHeading: "CHOOSE YOUR PRODUCT ON THE LEFT",
    chooseProductBody:
      "Select a forecast product to inspect the latest generated release, open artifacts, and expand report previews.",
    fetchingLatestRelease: "Fetching latest release",
    loadingLatestRelease: "Loading latest release...",
    noReleaseArtifacts: "No release artifacts",
    noReleaseAvailable: "No release is available for this product yet.",
    refreshOrAddData: "Run a refresh or add release data, then select the product again.",
    latestRelease: "Latest release",
    reportViewer: "Report viewer",
    open: "Open",
    expand: "Expand",
    expandedReportViewer: "Expanded report viewer",
    expandedViewer: "Expanded viewer",
    closeViewer: "Close viewer",
    loadProductsError: "Unable to load products",
    loadReleasesError: "Unable to load releases",
    loadReleaseDetailError: "Unable to load release detail",
    productsCount: (count) => `${count} ${count === 1 ? "product" : "products"}`,
    releasesCount: (count) => `${count} ${count === 1 ? "release" : "releases"}`,
    artifactsCount: (count) => `${count} ${count === 1 ? "artifact" : "artifacts"}`,
    availableCount: (count) => `${count} available`,
    updatedAt: (dateText) => `Updated ${dateText}`,
    runValue: (runId) => `Run ${runId}`,
    issuedAt: (dateText) => `Issued ${dateText}`
  },
  fr: {
    locale: "fr-FR",
    languageLabel: "Français",
    dashboardTitle: "Tableau de bord des prévisions",
    dashboardStatusLabel: "État du tableau de bord",
    liveUpdatesArmed: "Mises à jour en direct activées",
    products: "Produits",
    loading: "Chargement",
    loadingProducts: "Chargement des produits...",
    refresh: "Actualiser",
    language: "Langue",
    awaitingReleases: "En attente de publications",
    search: "Rechercher",
    searchProducts: "Rechercher des produits",
    productCategories: "Catégories de produits",
    noProducts: "Aucun produit",
    noProductSelected: "Aucun produit sélectionné",
    productConsoleKicker: "Console produits ANACIM",
    chooseProductHeading: "CHOISISSEZ UN PRODUIT À GAUCHE",
    chooseProductBody:
      "Sélectionnez un produit de prévision pour consulter la dernière publication générée, ouvrir les fichiers et agrandir les aperçus de rapport.",
    fetchingLatestRelease: "Récupération de la dernière publication",
    loadingLatestRelease: "Chargement de la dernière publication...",
    noReleaseArtifacts: "Aucun fichier de publication",
    noReleaseAvailable: "Aucune publication n'est disponible pour ce produit.",
    refreshOrAddData: "Actualisez ou ajoutez des données de publication, puis sélectionnez à nouveau le produit.",
    latestRelease: "Dernière publication",
    reportViewer: "Visionneuse du rapport",
    open: "Ouvrir",
    expand: "Agrandir",
    expandedReportViewer: "Visionneuse du rapport agrandie",
    expandedViewer: "Visionneuse agrandie",
    closeViewer: "Fermer la visionneuse",
    loadProductsError: "Impossible de charger les produits",
    loadReleasesError: "Impossible de charger les publications",
    loadReleaseDetailError: "Impossible de charger le détail de la publication",
    productsCount: (count) => `${count} ${count === 1 ? "produit" : "produits"}`,
    releasesCount: (count) => `${count} ${count === 1 ? "publication" : "publications"}`,
    artifactsCount: (count) => `${count} ${count === 1 ? "fichier" : "fichiers"}`,
    availableCount: (count) => `${count} disponibles`,
    updatedAt: (dateText) => `Mis à jour ${dateText}`,
    runValue: (runId) => `Exécution ${runId}`,
    issuedAt: (dateText) => `Publié ${dateText}`
  }
};

const categoryTranslations: Record<Language, Record<string, string>> = {
  en: {},
  fr: {
    "Bulletins - Documents": "Bulletins et documents",
    "Meteo Meteograms": "Météo météogrammes",
    Observations: "Observations",
    "Subseasonal Forecast": "Prévision sous-saisonnière",
    "Short-term forecast": "Prévision à court terme",
    "Marine Products": "Produits marins",
    Assessment: "Évaluation",
    Training: "Formation",
    "Archive - Old website": "Archive - ancien site"
  }
};

const productTranslations: Record<
  Language,
  Record<string, { name?: string; description?: string }>
> = {
  en: {
    rainfall: {
      name: "Rainfall Forecast",
      description: "Short-term rainfall forecast product."
    },
    marine: {
      name: "Marine Product",
      description: "Marine forecast product."
    },
    pm10: {
      name: "PM10",
      description: "Air quality forecast output for PM10 particulate matter."
    }
  },
  fr: {
    rainfall: {
      name: "Prévision de Pluie",
      description: "Prévision à court terme des précipitations."
    },
    marine: {
      name: "Produit Marine",
      description: "Produit de prévision marine."
    },
    pm10: {
      name: "PM10",
      description: "Prévision de la qualité de l'air pour les particules PM10."
    }
  }
};

export function getTranslations(language: Language): TranslationSet {
  return translations[language];
}

export function isLanguage(value: string): value is Language {
  return value === "en" || value === "fr";
}

export function translateCategoryName(categoryName: string, language: Language): string {
  return categoryTranslations[language][categoryName] ?? categoryName;
}

export function translateProduct(
  product: Product,
  language: Language
): Pick<Product, "name" | "category" | "description"> {
  const productTranslation = productTranslations[language][product.id];
  return {
    name: productTranslation?.name ?? product.name,
    category: translateCategoryName(product.category, language),
    description: productTranslation?.description ?? product.description
  };
}

export function formatLocalizedDate(
  value: string,
  language: Language,
  options: Intl.DateTimeFormatOptions
): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat(translations[language].locale, options).format(date);
}
