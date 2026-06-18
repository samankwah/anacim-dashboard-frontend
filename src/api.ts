import type { ProductCatalogResponse, ReleaseDetail, ReleaseSummary } from "./types";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

async function requestJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export function artifactUrl(path: string): string {
  if (path.startsWith("http")) {
    return path;
  }
  return `${API_BASE_URL}${path}`;
}

export function getProducts(): Promise<ProductCatalogResponse> {
  return requestJson<ProductCatalogResponse>("/api/products");
}

export function getReleases(): Promise<ReleaseSummary[]> {
  return requestJson<ReleaseSummary[]>("/api/releases");
}

export function getRelease(releaseId: string): Promise<ReleaseDetail> {
  return requestJson<ReleaseDetail>(`/api/releases/${encodeURIComponent(releaseId)}`);
}
