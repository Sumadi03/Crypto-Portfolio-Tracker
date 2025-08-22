import "./App.css";
import CoinSearch from "./components/CoinSearch";
import PortfolioList from "./components/PortfolioList";
import PortfolioDistribution from "./components/PortfolioDistribution";
import AddCoinModal from "./components/AddCoinModal";
import CoinDetailModal from "./components/CoinDetailModal";

export default function App() {
  return (
    <div className="app">
      <header className="container header">
        <h1>🪙 Crypto Portfolio Tracker</h1>
      </header>

      <main className="container page">
        {/* Search bar / controls */}
        <section className="card">
          <CoinSearch />
        </section>

        {/* Main content area: list + chart */}
        <section className="layout-2">
          <div className="card">
            {/* If your list is a <table>, it will still work.
                For extra-nice mobile cards, add className="table table--stackOnMobile"
                on the actual <table> element *inside* PortfolioList (optional). */}
            <PortfolioList />
          </div>

          <div className="card chart-card">
            {/* The parent sets a fixed height so charts can auto-resize */}
            <PortfolioDistribution />
          </div>
        </section>
      </main>

      {/* Modals at root */}
      <AddCoinModal />
      <CoinDetailModal />
    </div>
  );
}
