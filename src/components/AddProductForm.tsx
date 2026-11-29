
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Link2 } from "lucide-react";
import { toast } from "sonner";
import { addProduct } from "@/actions/product";

export default function AddProductForm() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!url.trim()) {
      toast.error("Please enter a product URL.");
      return;
    }

    try {
      setLoading(true);

      const result = await addProduct(url.trim());

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(result.message);
      setUrl("");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full rounded-2xl border border-[#C9C1B1] bg-white p-2 shadow-[0_8px_30px_rgba(27,38,50,0.07)]"
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Link2
            size={19}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#2C3B4D]/60"
          />

          <Input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste a product URL (Amazon, Flipkart, etc.)"
            className="h-14 rounded-xl border-transparent bg-transparent pl-12 pr-4 text-base text-[#1B2632] shadow-none placeholder:text-[#2C3B4D]/50 focus-visible:border-[#C9C1B1] focus-visible:ring-[#A35139]/20"
            required
            disabled={loading}
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="h-14 rounded-xl bg-[#FFB162] px-8 text-base font-semibold text-[#1B2632] shadow-sm transition-colors hover:bg-[#F5A34D] disabled:opacity-60 sm:min-w-40"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Adding...
            </>
          ) : (
            "Track Price"
          )}
        </Button>
      </div>
    </form>
  );
}
