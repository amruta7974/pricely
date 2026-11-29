
"use client";

import { useState } from "react";
import PriceHistoryDialog from "@/components/PriceHistoryDialog";

type ProductPriceHistoryProps = {
  productId: string;
};

export default function ProductPriceHistory({
  productId,
}: ProductPriceHistoryProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-xl border border-[#C9C1B1] bg-[#EEE9DF] px-4 py-2.5 text-sm font-semibold text-[#2C3B4D] transition hover:border-[#A35139] hover:bg-[#F7F4EE]"
      >
        View Price History
      </button>

      <PriceHistoryDialog
        productId={productId}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}
