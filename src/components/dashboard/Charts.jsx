"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";

const COLORS = ["#b3411a", "#1f3d2f", "#e3a72f", "#2b6cb0", "#2f7d4f", "#7a5c3e", "#8b8b8b"];

export function Card({ title, children, className = "" }) {
  return (
    <section className={`card-surface p-5 ${className}`}>
      <h2 className="mb-4 text-lg font-semibold text-secondary">{title}</h2>
      {children}
    </section>
  );
}

const Empty = () => <p className="py-14 text-center text-sm text-base-content/50">No data yet</p>;

export function RevenueChart({ data = [] }) {
  if (!data.length) return <Empty />;
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eaddc6" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis
  width={80}
  tick={{
    fontSize: 12,
    fill: "#64748b",
  }}
  tickFormatter={(value) => {
    if (value >= 1000000) {
      return `৳${Number(
        (value / 1000000).toFixed(1)
      )}M`;
    }

    if (value >= 1000) {
      return `৳${Number(
        (value / 1000).toFixed(1)
      )}K`;
    }

    return `৳${value}`;
  }}
/>
          <Tooltip formatter={(v) => [`৳${Number(v).toLocaleString()}`, "Revenue"]} />
          <Bar dataKey="revenue" fill="#b3411a" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusPie({ data = [] }) {
  if (!data.length) return <Empty />;
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="count" nameKey="status" innerRadius={52} outerRadius={86} paddingAngle={2}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function HBarChart({ data = [], nameKey = "name", valueKey = "bookings", color = "#1f3d2f" }) {
  if (!data.length) return <Empty />;
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 12, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eaddc6" />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
          <YAxis
  type="category"
  dataKey={nameKey}
  width={165}
  interval={0}
  tick={{
    fontSize: 12,
    fill: "#475569",
  }}
  tickFormatter={(value) =>
    value?.length > 24
      ? `${value.slice(0, 23)}…`
      : value
  }
/>
          <Tooltip />
          <Bar dataKey={valueKey} fill={color} radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
