import React, { useEffect, useState } from "react";
import { usePortfolioStore } from "../store/PortfolioStore";

export default function AddCoinModal() {
  const selectedCoinId = usePortfolioStore((s) => s.selectedCoinForAdd);
  const clearSelectedCoin = usePortfolioStore((s) => s.clearCoinForAdd);

  const addCoin = usePortfolioStore((s) => s.addCoin);
  const coinList = usePortfolioStore((s) => s.coinList);

  const [quantity, setQuantity] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [error, setError] = useState("");

  const selectedCoin = coinList.find((c) => c.id === selectedCoinId);

  // Reset fields when modal opens
  useEffect(() => {
    if (!selectedCoinId) return;
    setQuantity("");
    // prefill buy price with current list price (nice UX on mobile)
    const cp = selectedCoin?.current_price;
    setBuyPrice(typeof cp === "number" ? String(cp) : "");
    setError("");
  }, [selectedCoinId, selectedCoin?.current_price]);

  // Close on Escape + lock background scroll while open
  useEffect(() => {
    if (!selectedCoinId) return;
    const onKey = (e) => e.key === "Escape" && clearSelectedCoin();
    window.addEventListener("keydown", onKey);

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [selectedCoinId, clearSelectedCoin]);

  if (!selectedCoin) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const qty = Number(quantity);
    const price = Number(buyPrice);

    if (!Number.isFinite(qty) || qty <= 0) {
      setError("Please enter a valid quantity (> 0).");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setError("Please enter a valid buy price (≥ 0).");
      return;
    }

    // Add to store (price in store will update via updatePrices; keep buyPrice for P&L calc if you use it)
    addCoin({
      id: selectedCoin.id,
      symbol: selectedCoin.symbol,
      name: selectedCoin.name,
      image: selectedCoin.image,
      quantity: qty,
      buyPrice: price,
    });

    clearSelectedCoin();
  };

  return (
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      onClick={clearSelectedCoin}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h2 className="modal-title">
            Add {selectedCoin.name} ({selectedCoin.symbol.toUpperCase()})
          </h2>
          <button
            className="button button--ghost"
            onClick={clearSelectedCoin}
            aria-label="Close"
          >
            ✕
          </button>
        </header>

        <div className="modal-body">
          <form onSubmit={handleSubmit} className="form">
            <div>
              <label htmlFor="qty">Quantity</label>
              <input
                id="qty"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="buy">Buy Price (USD)</label>
              <input
                id="buy"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                value={buyPrice}
                onChange={(e) => setBuyPrice(e.target.value)}
              />
            </div>

            {error && (
              <p className="modal-error" role="alert">
                {error}
              </p>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="button button--ghost"
                onClick={clearSelectedCoin}
              >
                Cancel
              </button>
              <button type="submit" className="button">
                Add to Portfolio
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
