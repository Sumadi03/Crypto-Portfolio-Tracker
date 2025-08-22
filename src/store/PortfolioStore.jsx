import { create } from "zustand";
import { persist } from "zustand/middleware";
import axios from "axios";

// CoinGecko Endpoints
const PRICE_API_URL = "https://api.coingecko.com/api/v3/simple/price";
const COIN_LIST_API = "https://api.coingecko.com/api/v3/coins/markets";
const COIN_DETAIL_API = "https://api.coingecko.com/api/v3/coins";

export const usePortfolioStore = create(
  persist(
    (set, get) => ({
      // ===== State
      portfolio: [], // [{ id, symbol, name, image, quantity, price }]
      coinList: [], // search list
      selectedCoinForDetails: null,
      selectedCoinForAdd: null,

      // Fetch status (for spinners / toasts)
      isPriceLoading: false,
      priceError: null,
      lastPriceUpdate: null, // Date ISO string

      // ===== Modal actions
      setCoinForDetails: (id) => set({ selectedCoinForDetails: id }),
      clearCoinForDetails: () => set({ selectedCoinForDetails: null }),
      setCoinForAdd: (id) => set({ selectedCoinForAdd: id }),
      clearCoinForAdd: () => set({ selectedCoinForAdd: null }),

      // ===== Portfolio actions
      addCoin: (coin) =>
        set((state) => {
          if (state.portfolio.find((c) => c.id === coin.id)) return state;
          // default quantity to 0 to avoid NaN in totals
          return {
            portfolio: [...state.portfolio, { ...coin, price: 0, quantity: 0 }],
          };
        }),

      updateQuantity: (id, quantity) =>
        set((state) => ({
          portfolio: state.portfolio.map((coin) =>
            coin.id === id ? { ...coin, quantity: Number(quantity) || 0 } : coin
          ),
        })),

      removeCoin: (id) =>
        set((state) => ({
          portfolio: state.portfolio.filter((coin) => coin.id !== id),
        })),

      // ===== Prices
      updatePrices: async () => {
        const ids = get()
          .portfolio.map((c) => c.id)
          .join(",");
        if (!ids) return;

        set({ isPriceLoading: true, priceError: null });
        try {
          const res = await axios.get(PRICE_API_URL, {
            params: { ids, vs_currencies: "usd" },
          });

          set((state) => ({
            portfolio: state.portfolio.map((coin) => ({
              ...coin,
              price: res.data[coin.id]?.usd ?? 0,
            })),
            lastPriceUpdate: new Date().toISOString(),
            isPriceLoading: false,
          }));
        } catch (error) {
          console.error("Error fetching prices", error);
          set({ priceError: "Failed to update prices", isPriceLoading: false });
        }
      },

      // Derived total (return a number; do formatting in UI)
      getTotalValue: () => {
        return get().portfolio.reduce((sum, c) => {
          const qty = Number(c.quantity) || 0;
          const price = Number(c.price) || 0;
          return sum + qty * price;
        }, 0);
      },

      // ===== Search list / details
      fetchCoinList: async () => {
        // prevent refetch if already loaded
        if (get().coinList.length > 0) return;
        try {
          const res = await axios.get(COIN_LIST_API, {
            params: {
              vs_currency: "usd",
              order: "market_cap_desc",
              per_page: 100,
              page: 1,
            },
          });
          set({ coinList: res.data });
        } catch (error) {
          console.error("Error fetching coin list", error);
        }
      },

      fetchCoinDetails: async (id) => {
        try {
          const res = await axios.get(`${COIN_DETAIL_API}/${id}`);
          return res.data;
        } catch (error) {
          console.error("Error fetching coin details", error);
          return null;
        }
      },

      // (legacy no-ops kept if your UI calls these)
      setSelectedCoin: (coinId) => set({ selectedCoin: coinId }),
      clearSelectedCoin: () => set({ selectedCoin: null }),
    }),
    {
      name: "portfolio-storage",
      partialize: (state) => ({ portfolio: state.portfolio }), // keep storage lean
    }
  )
);
