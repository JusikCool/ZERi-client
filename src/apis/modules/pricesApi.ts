import { ENDPOINTS } from "../endpoints";
import http from "../http";
import type {
  ApiResponse,
  HistoricalPriceItem,
  LatestPriceItem,
  PriceHistoryData,
  PricesResponse,
} from "../types";

export async function getPrices(ticker: string): Promise<LatestPriceItem[]> {
  const res = await http.get<ApiResponse<PricesResponse>>(ENDPOINTS.prices.latest(ticker));
  return res.data.data.items;
}

export async function getPriceHistory(ticker: string, days = 365): Promise<HistoricalPriceItem[]> {
  const res = await http.get<ApiResponse<PriceHistoryData>>(ENDPOINTS.prices.history(ticker), {
    params: { days },
  });
  return res.data.data.items;
}
