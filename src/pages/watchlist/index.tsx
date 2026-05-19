import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useWatchlist } from "../../hooks/watchlist/useWatchlist";
import StockRiskList from "../../components/home/StockRiskList";

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

function WatchlistPage() {
  const navigate = useNavigate();
  const { items, loading, error } = useWatchlist();

  return (
    <div className="mx-auto min-h-dvh w-full max-w-107.5 bg-[#f2f4f6] px-4 pb-28 pt-6 text-slate-900">
      <motion.h1
        className="mb-5 text-[22px] font-bold tracking-tight"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        관심 종목
      </motion.h1>

      {loading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-[20px] bg-slate-200" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-rose-50 px-4 py-3">
          <p className="text-sm text-rose-500">{error}</p>
        </div>
      ) : items.length === 0 ? (
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="rounded-[20px] bg-white px-5 py-10 text-center shadow-[0_8px_24px_rgba(15,23,42,0.03)]"
        >
          <Star size={32} className="mx-auto mb-3 text-slate-300" strokeWidth={1.4} />
          <p className="text-sm font-medium text-slate-500">아직 관심 종목이 없어요</p>
          <p className="mt-1 text-xs text-slate-400">종목을 검색해서 추가해보세요</p>
          <button
            type="button"
            onClick={() => navigate("/search")}
            className="mt-4 rounded-full bg-slate-100 px-4 py-1.5 text-xs font-semibold text-slate-600 transition-colors active:bg-slate-200"
          >
            검색하러 가기
          </button>
        </motion.div>
      ) : (
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="overflow-hidden rounded-[20px] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.03)]"
        >
          <StockRiskList items={items} />
        </motion.div>
      )}
    </div>
  );
}

export default WatchlistPage;
