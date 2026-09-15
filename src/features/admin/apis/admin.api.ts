import { DashboardPayload } from "../types/admin";
import { RESPONSES } from "@/src/shared/constant/api.responses";
import { HEADERS } from "@/src/shared/constant/api.constant";
import { getNextAuthToken } from "@/src/shared/lib/utils/auth.utils";

// Statistics are admin-specific and user-scoped, so they must always be fresh:
// Next.js 16 does not cache `fetch` by default, which is the behavior we want here.
export async function getAdminStatisticsApi() {
  const token = await getNextAuthToken()
  if (!token?.token) return RESPONSES.unauthorized

  const response = await fetch(`${process.env.API_URL}/admin/statistics`, {
    method: "GET",
    headers: {
      ...HEADERS.JsonBody,
      ...HEADERS.authorize(token.token),
    },
    cache: "no-store",
  })
  const data: ApiResponse<DashboardPayload> = await response.json()
  if (!data.status) {
    throw new Error(data.message || "Failed to get admin statistics")
  }

  return data
}