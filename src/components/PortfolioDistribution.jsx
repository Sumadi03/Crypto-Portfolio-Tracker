import { useMemo } from "react";
import { usePortfolioStore } from "../store/PortfolioStore";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = [
  "#50C878",
  "#3BA1E6",
  "#E65050",
  "#A97FFB",
  "#F2C94C",
  "#2ED47A",
  "#FF7F50",
  "#9AD0EC",
];

export default function PortfolioDistribution() {
  const portfolio = usePortfolioStore((s) => s.portfolio);

  const data = useMemo(() => {
    if (!portfolio || portfolio.length === 0) return [];
    return portfolio
      .map((c) => {
        const qty = Number(c.quantity || 0);
        const price = Number(c.price || 0);
        return {
          name: (c.symbol || c.id || "").toUpperCase(),
          value: qty * price,
        };
      })
      .filter((d) => d.value > 0);
  }, [portfolio]);

  if (data.length === 0) {
    return (
      <p className="text-muted">
        No distribution yet. Add quantities or update prices.
      </p>
    );
  }

  // The parent container in App gives this component a height; ResponsiveContainer fills it.
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" outerRadius="80%">
          {data.map((entry, i) => (
            <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
