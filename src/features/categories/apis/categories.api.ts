import type { Category } from "../types/categories";

export interface GetCategoriesParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface CategoriesPayload {
  data: Category[];
  metadata: {
    page: string;
    limit: string;
    total: string;
    totalPages: string;
  };
}

export async function getCategoriesApi(params: GetCategoriesParams = {}) {
  const searchParams = new URLSearchParams();
  if (params.page !== undefined) searchParams.set("page", String(params.page));
  if (params.limit !== undefined) searchParams.set("limit", String(params.limit));
  if (params.search) searchParams.set("search", params.search);

  const response = await fetch(
    `${process.env.API_URL}/categories?${searchParams.toString()}`,
  );
  const data: ApiResponse<CategoriesPayload> = await response.json();

  if (!response.ok || !data.status) {
    throw new Error(data.message || "Failed to fetch categories");
  }

  return data;
}

export async function getCategoryByIdApi(id: string) {
  const response = await fetch(`${process.env.API_URL}/categories/${id}`);
  const data: ApiResponse<{ category: Category }> = await response.json();

  if (!response.ok || !data.status) {
    throw new Error(data.message || "Failed to fetch category");
  }

  return data;
}