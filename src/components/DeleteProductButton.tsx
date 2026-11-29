
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { deleteProduct } from "@/actions/deleteProduct";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type DeleteProductButtonProps = {
  productId: string;
  productTitle: string;
};

export default function DeleteProductButton({
  productId,
  productTitle,
}: DeleteProductButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  async function handleDelete() {
    try {
      setLoading(true);

      const result = await deleteProduct(productId);

      if (!result.success) {
        toast.error(result.error || "Unable to delete product.");
        return;
      }

      toast.success("Product removed successfully.");
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <button
            type="button"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          />
        }
      >
        <Trash2 size={16} />
        Remove Product
      </AlertDialogTrigger>

      <AlertDialogContent className="border-[#C9C1B1] bg-[#EEE9DF]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[#1B2632]">
            Remove this product?
          </AlertDialogTitle>

          <AlertDialogDescription className="text-[#2C3B4D]/75">
            Are you sure you want to remove{" "}
            <span className="font-semibold text-[#1B2632]">
              {productTitle}
            </span>
            ? Its price history will also be permanently deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={loading}
            className="border-[#C9C1B1] text-[#2C3B4D]"
          >
            Cancel
          </AlertDialogCancel>

          <AlertDialogAction
            disabled={loading}
            onClick={(event) => {
              event.preventDefault();
              handleDelete();
            }}
            className="bg-[#A35139] text-white hover:bg-[#853F2C]"
          >
            {loading ? "Removing..." : "Yes, remove"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
