import { FileText, Maximize2, PackageOpen, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { artifactUrl } from "../api";
import {
  getTranslations,
  translateProduct,
  type Language
} from "../i18n";
import type { Artifact, Product, ReleaseDetail } from "../types";

interface MainPanelProps {
  product: Product | null;
  release: ReleaseDetail | null;
  loading: boolean;
  language?: Language;
  preferredArtifactNames?: string[];
}

export function MainPanel({
  product,
  release,
  loading,
  language = "en",
  preferredArtifactNames = []
}: MainPanelProps) {
  const [modalArtifact, setModalArtifact] = useState<Artifact | null>(null);
  const t = getTranslations(language);

  const artifacts = useMemo(
    () =>
      product && release
        ? release.artifacts.filter((artifact) => artifact.product_id === product.id)
        : [],
    [product, release]
  );

  const activeArtifact = useMemo(() => {
    const preferredNames = new Set(preferredArtifactNames.map(normalizeArtifactName));
    if (preferredNames.size) {
      const preferredArtifact = artifacts.find((artifact) =>
        preferredNames.has(normalizeArtifactName(artifact.name))
      );
      if (preferredArtifact) {
        return preferredArtifact;
      }
    }
    return artifacts[0] ?? null;
  }, [artifacts, preferredArtifactNames]);

  useEffect(() => {
    setModalArtifact(null);
  }, [activeArtifact]);

  if (!product) {
    return (
      <main className="content-panel empty-state">
        <section className="empty-state-panel" aria-label={t.noProductSelected}>
          <p className="panel-kicker">{t.productConsoleKicker}</p>
          <h1>{t.chooseProductHeading}</h1>
          <p>{t.chooseProductBody}</p>
        </section>
      </main>
    );
  }

  const productText = translateProduct(product, language);

  if (loading) {
    return (
      <main className="content-panel">
        <section className="product-hero">
          <div>
            <p className="panel-kicker">{productText.category}</p>
            <h1>{productText.name}</h1>
            <p className="panel-description">{productText.description}</p>
          </div>
          <div className="product-hero-status">
            <span>{t.fetchingLatestRelease}</span>
          </div>
        </section>
        <div className="panel-status">{t.loadingLatestRelease}</div>
      </main>
    );
  }

  if (!release || !artifacts.length) {
    return (
      <main className="content-panel">
        <header className="product-hero">
          <div>
            <p className="panel-kicker">{productText.category}</p>
            <h1>{productText.name}</h1>
            <p className="panel-description">{productText.description}</p>
          </div>
          <div className="product-hero-status muted">
            <PackageOpen size={20} aria-hidden="true" />
            <span>{t.noReleaseArtifacts}</span>
          </div>
        </header>
        <section className="panel-status empty-release">
          <FileText size={32} aria-hidden="true" />
          <strong>{t.noReleaseAvailable}</strong>
          <span>{t.refreshOrAddData}</span>
        </section>
      </main>
    );
  }

  return (
    <main className="content-panel">
      {activeArtifact ? (
        <section className="viewer-section" aria-label={t.reportViewer}>
          <div className="viewer-toolbar viewer-toolbar-compact">
            <div className="viewer-actions">
              <button onClick={() => setModalArtifact(activeArtifact)} type="button">
                <Maximize2 size={16} aria-hidden="true" />
                {t.expand}
              </button>
            </div>
          </div>
          <ArtifactPreview artifact={activeArtifact} />
        </section>
      ) : null}

      {modalArtifact ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={t.expandedReportViewer}>
          <div className="viewer-modal">
            <div className="viewer-toolbar">
              <div>
                <p className="card-label">{t.expandedViewer}</p>
                <h2>{modalArtifact.name}</h2>
              </div>
              <button aria-label={t.closeViewer} onClick={() => setModalArtifact(null)} type="button">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <ArtifactPreview artifact={modalArtifact} expanded />
          </div>
        </div>
      ) : null}
    </main>
  );
}

function ArtifactPreview({ artifact, expanded = false }: { artifact: Artifact; expanded?: boolean }) {
  const src = artifactUrl(artifact.url);
  if (artifact.kind === "image") {
    return <img alt={artifact.name} className={expanded ? "preview-image expanded" : "preview-image"} src={src} />;
  }
  return <iframe className={expanded ? "report-frame expanded" : "report-frame"} src={src} title={artifact.name} />;
}

function normalizeArtifactName(value: string): string {
  return value.trim().toLowerCase();
}
