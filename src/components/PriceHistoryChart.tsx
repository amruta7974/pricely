
"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type PriceRecord = {
  price: number;
  currency: string;
  checkedAt: string;
};

type PriceHistoryChartProps = {
  history: PriceRecord[];
  currentPrice: number;
  currency: string;
};

export default function PriceHistoryChart({
  history,
  currentPrice,
  currency,
}: PriceHistoryChartProps) {
  const chartData = [...history]
    .sort(
      (a, b) =>
        new Date(a.checkedAt).getTime() -
        new Date(b.checkedAt).getTime()
    )
    .map((record) => ({
      price: record.price,
      date: new Date(record.checkedAt).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
      fullDate: new Date(record.checkedAt).toLocaleString("en-IN"),
    }));

  if (
    chartData.length > 0 &&
    chartData[chartData.length - 1].price !== currentPrice
  ) {
    chartData.push({
      price: currentPrice,
      date: "Current",
      fullDate: "Current price",
    });
  }

  if (chartData.length < 2) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl bg-[#EEE9DF] px-6 text-center">
        <p className="text-sm text-[#1B2632]/65">
          Not enough price history yet. We'll show your chart as more price
          updates are recorded.
        </p>
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 12, right: 12, left: 4, bottom: 8 }}
        >
          <CartesianGrid
            stroke="#C9C1B1"
            strokeDasharray="4 4"
            vertical={false}
          />

          <XAxis
            dataKey="date"
            tick={{ fill: "#1B2632", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            minTickGap={20}
          />

          <YAxis
            tick={{ fill: "#1B2632", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={65}
            domain={["auto", "auto"]}
            tickFormatter={(value: number) => `${currency}${value}`}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#1B2632",
              border: "none",
              borderRadius: "12px",
              color: "#EEE9DF",
              fontSize: "12px",
            }}
            labelStyle={{ color: "#C9C1B1" }}
            formatter={(value) => [
              `${currency}${Number(value).toLocaleString("en-IN")}`,
              "Price",
            ]}
            labelFormatter={(_, payload) =>
              payload?.[0]?.payload?.fullDate ?? ""
            }
          />

          <Line
            type="monotone"
            dataKey="price"
            stroke="#A35139"
            strokeWidth={3}
            dot={{ r: 4, fill: "#FFB162", stroke: "#A35139", strokeWidth: 2 }}
            activeDot={{ r: 7, fill: "#FFB162", stroke: "#A35139" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
