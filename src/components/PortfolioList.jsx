import { usePortfolioStore } from "../store/PortfolioStore";

export default function PortfolioList() {
  const portfolio = usePortfolioStore((s) => s.portfolio);
  const removeCoin = usePortfolioStore((s) => s.removeCoin);
  const updateQuantity = usePortfolioStore((s) => s.updateQuantity);

  if (!portfolio || portfolio.length === 0) {
    return (
      <p className="text-muted">
        Your portfolio is empty. Add a coin to get started.
      </p>
    );
  }

  return (
    <table className="table table--stackOnMobile">
      <thead>
        <tr>
          <th>Coin</th>
          <th>Qty</th>
          <th>Price</th>
          <th>Value</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {portfolio.map((c) => {
          const qty = Number(c.quantity || 0);
          const price = Number(c.price || 0);
          const value = qty * price;

          return (
            <tr key={c.id}>
              <td data-label="Coin">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: ".5rem",
                  }}
                >
                  {c.image && (
                    <img src={c.image} alt={c.symbol} width={20} height={20} />
                  )}
                  <strong>{(c.symbol || c.id || "").toUpperCase()}</strong>
                  <span className="text-muted">{c.name || ""}</span>
                </div>
              </td>

              <td data-label="Qty">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={qty}
                  onChange={(e) => updateQuantity(c.id, Number(e.target.value))}
                  style={{ width: "9ch" }}
                />
              </td>

              <td data-label="Price">
                ${price.toLocaleString(undefined, { maximumFractionDigits: 6 })}
              </td>
              <td data-label="Value">
                ${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </td>

              <td data-label="">
                <button className="button" onClick={() => removeCoin(c.id)}>
                  Remove
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
