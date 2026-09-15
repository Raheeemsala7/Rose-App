import type { Occasion } from '../types/occasions';

export interface GetOccasionsParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface OccasionsPayload {
  data: Occasion[];
  metadata: {
    page: string;
    limit: string;
    total: string;
    totalPages: string;
  };
}

export async function getOccasionsApi(params: GetOccasionsParams = {}) {
  const searchParams = new URLSearchParams();
  if (params.page !== undefined) searchParams.set('page', String(params.page));
  if (params.limit !== undefined) searchParams.set('limit', String(params.limit));
  if (params.search) searchParams.set('search', params.search);

  const response = await fetch(
    `${process.env.API_URL}/occasions?${searchParams.toString()}`
  );
  const data: ApiResponse<OccasionsPayload> = await response.json();

  if (!response.ok || !data.status) {
    throw new Error(data.message || 'Failed to fetch occasions');
  }

  return data;
}

export async function getOccasionByIdApi(id: string) {
  const response = await fetch(`${process.env.API_URL}/occasions/${id}`);
  const data: ApiResponse<{ occasion: Occasion }> = await response.json();

  if (!response.ok || !data.status) {
    throw new Error(data.message || 'Failed to fetch occasion');
  }

  return data;
}