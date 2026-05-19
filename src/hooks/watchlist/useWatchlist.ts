import { useEffect, useState } from "react";
import { getWatchlist } from "../../apis/modules/meApi";
import { getRiskVerdict } from "../../apis/modules/riskApi";
import { parseDecimal } from "../../apis/utils";
import type { StockRiskItem } from "../../types/stock";

export function useWatchlist() {
  const [items, setItems] = useState<StockRiskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const watchlistItems = await getWatchlist();

        const riskResults = await Promise.allSettled(
          watchlistItems.map((item) => getRiskVerdict(item.ticker, false)),
        );

        const stockItems: StockRiskItem[] = watchlistItems.map((item, i) => {
          const result = riskResults[i];
          const pct =
            result.status === "fulfilled"
              ? (parseDecimal(result.value.grade.worst_case_pct) ?? 0) * 100
              : 0;
          return {
            symbol: item.ticker,
            name: item.company_name_kr ?? item.company_name,
            riskPercent: pct,
            periodLabel: "30일 최악",
          };
        });

        setItems(stockItems);
      } catch {
        setError("관심 종목을 불러오지 못했어요.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return { items, loading, error };
}
