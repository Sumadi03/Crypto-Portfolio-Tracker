import { useEffect, useState } from "react";
import { usePortfolioStore } from "../store/PortfolioStore";

export default function CoinDetailModal() {
  const selectedCoin = usePortfolioStore((s) => s.selectedCoinForDetails);
  const clearSelectedCoin = usePortfolioStore((s) => s.clearCoinForDetails);
  const fetchCoinDetails = usePortfolioStore((s) => s.fetchCoinDetails);

  const [state, setState] = useState({
    coin: null,
    loading: false,
    error: null,
  });

  // Fetch coin details when modal opens
  useEffect(() => {
    if (!selectedCoin) return;

    let alive = true;
    setState({ coin: null, loading: true, error: null });

    fetchCoinDetails(selectedCoin)
      .then((data) => {
        if (!alive) return;
        setState({ coin: data, loading: false, error: null });
      })
      .catch((err) => {
        console.error("Error fetching coin details", err);
        if (!alive) return;
        setState({
          coin: null,
          loading: false,
          error: "Failed to fetch coin details. Try again later.",
        });
      });

    return () => {
      alive = false;
    };
  }, [selectedCoin, fetchCoinDetails]);

  // Close on Escape + prevent background scroll while open
  useEffect(() => {
    if (!selectedCoin) return;
    const onKey = (e) => e.key === "Escape" && clearSelectedCoin();
    window.addEventListener("keydown", onKey);

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // prevent scroll behind modal
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [selectedCoin, clearSelectedCoin]);

  if (!selectedCoin) return null;

  const { coin, loading, error } = state;

  // Helpers with safe guards
  const imgUrl = coin?.image?.large || coin?.image?.small || coin?.image?.thumb;
  const name = coin?.name ?? "Unknown";
  const symbol = coin?.symbol?.toUpperCase?.() ?? "";
  const cp = coin?.market_data?.current_price?.usd;
  const mc = coin?.market_data?.market_cap?.usd;
  const pct24 = coin?.market_data?.price_change_percentage_24h;
  const totalSupp = coin?.market_data?.total_supply;
  const circSupp = coin?.market_data?.circulating_supply;

  const pctClass =
    typeof pct24 === "number" && pct24 >= 0 ? "text-pos" : "text-neg";

  return (
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      onClick={clearSelectedCoin}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h2 className="modal-title">Coin Details</h2>
          <button
            className="button button--ghost"
            onClick={clearSelectedCoin}
            aria-label="Close"
          >
            ✕
          </button>
        </header>

        <div className="modal-body">
          {/* Loading */}
          {loading && (
            <div className="modal-loading">
              <div className="spinner" aria-hidden />
              <p className="text-muted">Loading coin details…</p>
            </div>
          )}

          {/* Error */}
          {error && !loading && <p className="modal-error">{error}</p>}

          {/* Content */}
          {coin && !loading && !error && (
            <div className="coin-details">
              {imgUrl && (
                <img
                  src={imgUrl}
                  alt={name}
                  className="coin-details-img"
                  width={64}
                  height={64}
                />
              )}
              <h3 className="coin-details-name">
                {name}{" "}
                {symbol && <span className="text-muted">({symbol})</span>}
              </h3>

              <ul className="coin-details-list" role="list">
                <li>
                  <strong>Current Price:</strong>{" "}
                  {typeof cp === "number" ? `$${cp.toLocaleString()}` : "—"}
                </li>
                <li>
                  <strong>Market Cap:</strong>{" "}
                  {typeof mc === "number" ? `$${mc.toLocaleString()}` : "—"}
                </li>
                <li>
                  <strong>24h Change:</strong>{" "}
                  <span className={typeof pct24 === "number" ? pctClass : ""}>
                    {typeof pct24 === "number" ? `${pct24.toFixed(2)}%` : "—"}
                  </span>
                </li>
                <li>
                  <strong>Total Supply:</strong>{" "}
                  {typeof totalSupp === "number"
                    ? totalSupp.toLocaleString()
                    : "N/A"}
                </li>
                <li>
                  <strong>Circulating Supply:</strong>{" "}
                  {typeof circSupp === "number"
                    ? circSupp.toLocaleString()
                    : "N/A"}
                </li>
              </ul>
            </div>
          )}
        </div>

        <footer className="modal-actions">
          <button className="button button--danger" onClick={clearSelectedCoin}>
            Close
          </button>
        </footer>
      </div>
    </div>
  );
}
