export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
}

export interface ProductCategory {
  name: string;
  products: Product[];
}

export interface ProductCatalogResponse {
  categories: ProductCategory[];
  products: Product[];
}

export interface ReleaseSummary {
  id: string;
  run_id: string;
  issued_at: string;
  modified_at: string;
  artifact_count: number;
  products: string[];
  metadata: Record<string, unknown>;
}

export interface Artifact {
  name: string;
  product_id: string;
  product_name: string;
  kind: "html" | "image" | "document" | "unknown" | string;
  size_bytes: number;
  modified_at: string;
  url: string;
  metadata: Record<string, unknown>;
}

export interface ReleaseDetail extends ReleaseSummary {
  artifacts: Artifact[];
}
