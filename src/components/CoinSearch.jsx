import { useEffect, useMemo, useState } from "react";
import { usePortfolioStore } from "../store/PortfolioStore";

function fmt(n, opts) {
  const num = Number(n);
  if (!Number.isFinite(num)) return "-";
  return num.toLocaleString(undefined, opts);
}

export default function CoinSearch() {
  const [search, setSearch] = useState("");

  const coinList = usePortfolioStore((s) => s.coinList);
  const fetchCoinList = usePortfolioStore((s) => s.fetchCoinList);
  const portfolio = usePortfolioStore((s) => s.portfolio);

  const setCoinForDetails = usePortfolioStore((s) => s.setCoinForDetails);
  const setCoinForAdd = usePortfolioStore((s) => s.setCoinForAdd);

  useEffect(() => {
    fetchCoinList();
  }, [fetchCoinList]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return coinList?.slice(0, 15) ?? [];
    return (coinList ?? [])
      .filter((coin) => coin.name.toLowerCase().includes(q))
      .slice(0, 15);
  }, [coinList, search]);

  const isCoinInPortfolio = (id) => portfolio.some((c) => c.id === id);

  return (
    <div className="search">
      {/* Search input */}
      <div className="search-input">
        <input
          type="text"
          placeholder="Search coins…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search coins"
        />
      </div>

      {/* Results */}
      <ul className="coin-list" role="list">
        {(filtered ?? []).map((coin) => {
          const inPortfolio = isCoinInPortfolio(coin.id);
          const pct = Number(coin.price_change_percentage_24h);
          const pctClass =
            Number.isFinite(pct) && pct >= 0 ? "text-pos" : "text-neg";

          return (
            <li
              key={coin.id}
              className="coin-item"
              onClick={() => setCoinForDetails(coin.id)}
            >
              <div className="coin-left">
                {coin.image && (
                  <img
                    src={coin.image}
                    alt={coin.symbol}
                    className="coin-img"
                    width={24}
                    height={24}
                  />
                )}
                <div className="coin-name">
                  <strong>{coin.name}</strong>
                  <span className="text-muted">
                    {coin.symbol?.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="coin-right">
                <span className="coin-price">
                  ${fmt(coin.current_price, { maximumFractionDigits: 6 })}
                </span>
                <span className={`coin-pct ${pctClass}`}>
                  {Number.isFinite(pct) ? `${pct.toFixed(2)}%` : "-"}
                </span>

                <button
                  className="button"
                  onClick={(e) => {
                    e.stopPropagation(); // don’t open details
                    setCoinForAdd(coin.id);
                  }}
                  disabled={inPortfolio}
                  aria-label={inPortfolio ? "Already added" : "Add coin"}
                >
                  {inPortfolio ? "✓" : "➕"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
