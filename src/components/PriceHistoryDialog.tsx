
"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import PriceHistoryChart from "@/components/PriceHistoryChart";

type PriceRecord = {
  price: number;
  currency: string;
  checkedAt: string;
};

type PriceHistoryData = {
  product: {
    id: string;
    title: string;
    currentPrice: number;
    currency: string;
  };
  stats: {
    lowestPrice: number;
    highestPrice: number;
    totalRecords: number;
  };
  history: PriceRecord[];
};

type PriceHistoryDialogProps = {
  productId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function PriceHistoryDialog({
  productId,
  open,
  onOpenChange,
}: PriceHistoryDialogProps) {
  const [data, setData] = useState<PriceHistoryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();

    async function fetchHistory() {
      try {
        setLoading(true);
        setError("");
        setData(null);

        const response = await fetch(
          `/api/products/${productId}/price-history`,
          { signal: controller.signal }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || "Unable to load price history.");
        }

        setData(result);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchHistory();

    return () => controller.abort();
  }, [productId, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl border-[#C9C1B1] bg-[#EEE9DF]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-[#1B2632]">
            Price History
          </DialogTitle>
          <DialogDescription className="text-[#1B2632]/65">
            Track how this product's price changes over time.
          </DialogDescription>
        </DialogHeader>

        {loading && (
          <div className="flex h-64 items-center justify-center text-sm text-[#1B2632]/65">
            Loading price history...
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {data && (
          <div className="space-y-6">
            <div>
              <h3 className="font-medium text-[#1B2632]">
                {data.product.title}
              </h3>
              <p className="mt-1 text-2xl font-bold text-[#A35139]">
                {data.product.currency}
                {data.product.currentPrice.toLocaleString("en-IN")}
              </p>
            </div>

            <div className="rounded-xl border border-[#C9C1B1] bg-white p-4">
              <p className="text-xs font-medium text-[#2C3B4D]/65">
                Price change since previous record
              </p>

              {data.history.length >= 2 ? (
                (() => {
                  const sortedHistory = [...data.history].sort(
                    (a, b) =>
                      new Date(a.checkedAt).getTime() -
                      new Date(b.checkedAt).getTime()
                  );

                  const previousRecord =
                    sortedHistory[sortedHistory.length - 2];

                  const latestRecord =
                    sortedHistory[sortedHistory.length - 1];

                  const difference =
                    latestRecord.price - previousRecord.price;

                  return (
                    <>
                      <p
                        className={`mt-2 text-lg font-bold ${
                          difference < 0
                            ? "text-green-700"
                            : difference > 0
                              ? "text-[#A35139]"
                              : "text-[#2C3B4D]"
                        }`}
                      >
                        {difference < 0
                          ? "↓ Price decreased"
                          : difference > 0
                            ? "↑ Price increased"
                            : "No change"}
                      </p>

                      {difference !== 0 && (
                        <p className="mt-1 text-sm text-[#2C3B4D]/70">
                          {data.product.currency}
                          {Math.abs(difference).toLocaleString("en-IN")}{" "}
                          compared with the previous record
                        </p>
                      )}
                    </>
                  );
                })()
              ) : (
                <p className="mt-2 text-sm text-[#2C3B4D]/70">
                  Waiting for the next price update to compare prices.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-white p-3">
                <p className="text-xs text-[#1B2632]/60">Lowest price</p>
                <p className="mt-1 font-semibold text-[#1B2632]">
                  {data.product.currency}
                  {data.stats.lowestPrice.toLocaleString("en-IN")}
                </p>
              </div>

              <div className="rounded-xl bg-white p-3">
                <p className="text-xs text-[#1B2632]/60">Highest price</p>
                <p className="mt-1 font-semibold text-[#1B2632]">
                  {data.product.currency}
                  {data.stats.highestPrice.toLocaleString("en-IN")}
                </p>
              </div>

              <div className="col-span-2 rounded-xl bg-white p-3 sm:col-span-1">
                <p className="text-xs text-[#1B2632]/60">Price records</p>
                <p className="mt-1 font-semibold text-[#1B2632]">
                  {data.stats.totalRecords}
                </p>
              </div>
            </div>

            <div>
              <h4 className="mb-3 font-semibold text-[#1B2632]">
                Price trend
              </h4>
              <PriceHistoryChart
                history={data.history}
                currentPrice={data.product.currentPrice}
                currency={data.product.currency}
              />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
