import {
  AreaSeries,
  ColorType,
  CrosshairMode,
  LineSeries,
  createChart,
  LineStyle,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from "lightweight-charts";
import { useEffect, useRef, useState } from "react";
import type { FanChartData, FanChartPeriod } from "../../types/stock";
import Card from "../ui/Card";

type FanChartProps = {
  data: FanChartData;
};

const PERIODS: { key: FanChartPeriod; label: string }[] = [
  { key: "D", label: "1M" },
  { key: "W", label: "3M" },
  { key: "M", label: "1Y" },
];

const PERIOD_SLICE: Record<FanChartPeriod, number> = {
  D: 25,
  W: 65,
  M: 252,
};

function toTime(ts: number) {
  return ts as UTCTimestamp;
}

function FanChart({ data }: FanChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const histSeriesRef = useRef<ISeriesApi<"Area"> | null>(null);
  const q15SeriesRef = useRef<ISeriesApi<"Line"> | null>(null);
  const [period, setPeriod] = useState<FanChartPeriod>("D");

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#94a3b8",
        attributionLogo: false,
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { color: "#f1f5f9", style: LineStyle.Dotted },
      },
      crosshair: {
        mode: CrosshairMode.Magnet,
        vertLine: {
          color: "#94a3b8",
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: "#475569",
        },
        horzLine: {
          color: "#94a3b8",
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: "#475569",
        },
      },
      localization: { dateFormat: "yy.MM.dd" },
      rightPriceScale: {
        borderVisible: false,
        autoScale: true,
        scaleMargins: { top: 0.1, bottom: 0.15 },
      },
      leftPriceScale: { visible: false },
      timeScale: {
        borderVisible: false,
        tickMarkFormatter: (time: unknown) => {
          const d = new Date((time as number) * 1000);
          const yy = String(d.getUTCFullYear()).slice(2);
          const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
          const dd = String(d.getUTCDate()).padStart(2, "0");
          return `${yy}.${mm}.${dd}`;
        },
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: false,
      },
      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true,
      },
      width: containerRef.current.clientWidth,
      height: 192,
    });

    chartRef.current = chart;

    // 실제 종가 (빨간 영역)
    const histSeries = chart.addSeries(AreaSeries, {
      lineColor: "#ef4444",
      topColor: "rgba(239,68,68,0.18)",
      bottomColor: "rgba(239,68,68,0.01)",
      lineWidth: 2,
      lastValueVisible: false,
      priceLineVisible: false,
      crosshairMarkerVisible: true,
      crosshairMarkerRadius: 4,
      crosshairMarkerBorderColor: "#ef4444",
      crosshairMarkerBackgroundColor: "#ffffff",
    });
    histSeriesRef.current = histSeries;

    // Q0.15 미래 예측 (앰버 점선)
    const q15Series = chart.addSeries(LineSeries, {
      color: "#f59e0b",
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      lastValueVisible: false,
      priceLineVisible: false,
      crosshairMarkerVisible: true,
      crosshairMarkerRadius: 3,
      crosshairMarkerBorderColor: "#f59e0b",
      crosshairMarkerBackgroundColor: "#f59e0b",
    });
    if (data.q15Prices && data.q15Prices.length > 0) {
      q15Series.setData(data.q15Prices.map((p) => ({ time: toTime(p.time), value: p.value })));
    }
    q15SeriesRef.current = q15Series;

    const handleResize = () => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth });
      }
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
      chartRef.current = null;
      histSeriesRef.current = null;
      q15SeriesRef.current = null;
    };
  }, [data]);

  useEffect(() => {
    const series = histSeriesRef.current;
    const chart = chartRef.current;
    if (!series || !chart) return;

    const count = PERIOD_SLICE[period];
    series.setData(
      data.allHistory.slice(-count).map((p) => ({ time: toTime(p.time), value: p.value })),
    );
    chart.timeScale().fitContent();
  }, [period, data]);

  return (
    <Card className="rounded-[20px] p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-lg bg-slate-100 p-0.5">
            {PERIODS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setPeriod(key)}
                className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold transition-all ${
                  period === key
                    ? "bg-white text-slate-800 shadow-sm"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="h-0.5 w-3 rounded-full bg-red-500" />
              <span className="text-[10px] text-slate-400">종가</span>
            </div>
            {data.q15Prices && data.q15Prices.length > 0 && (
              <div className="flex items-center gap-1">
                <div className="h-0.5 w-3 border-t-2 border-dashed border-amber-400" />
                <span className="text-[10px] text-amber-500">Q0.15</span>
              </div>
            )}
          </div>
        </div>
      </div>
      <div ref={containerRef} />
    </Card>
  );
}

export default FanChart;
