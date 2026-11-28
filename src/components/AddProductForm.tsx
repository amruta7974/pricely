
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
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
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-2xl">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste a product URL (Amazon, Flipkart, etc.)"
          className="h-12 text-base"
          required
          disabled={loading}
        />

        <Button
          type="submit"
          disabled={loading}
          size="lg"
          className="h-12 bg-orange-600 px-8 hover:bg-orange-700"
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
