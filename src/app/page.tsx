
import {
  TrendingDown,
  ShieldCheck,
  Bell,
  Zap,
  Package,
  ExternalLink,
  Plus,
} from "lucide-react";
import AddProductForm from "@/components/AddProductForm";
import Navbar from "@/components/Navbar";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import ProductPriceHistory from "@/components/ProductPriceHistory";
import DeleteProductButton from "@/components/DeleteProductButton";

const FEATURES = [
  {
    icon: Zap,
    title: "Fast Price Tracking",
    description:
      "Get product details and pricing information quickly with automated web scraping.",
  },
  {
    icon: ShieldCheck,
    title: "Reliable Tracking",
    description:
      "Keep track of product prices and monitor changes across supported shopping websites.",
  },
  {
    icon: Bell,
    title: "Price Drop Alerts",
    description:
      "Stay updated when the price of a product drops and find better deals.",
  },
];

export default async function Home() {
  const session = await auth();

  let products: {
    id: string;
    title: string;
    image: string;
    currentPrice: number;
    currency: string;
    url: string;
  }[] = [];

  if (session?.user?.email) {
    await connectDB();

    const userProducts = await Product.find({
      userId: session.user.email,
    })
      .sort({ createdAt: -1 })
      .lean();

    products = userProducts.map((product) => ({
      id: product._id.toString(),
      title: product.title,
      image: product.image || "",
      currentPrice: product.currentPrice,
      currency: product.currency || "INR",
      url: product.url,
    }));
  }

  const user = session?.user
    ? {
        name: session.user.name,
        email: session.user.email,
      }
    : null;

  return (
    <main className="min-h-screen bg-[#EEE9DF]">
      <Navbar user={user} />

      <section className="border-b border-[#C9C1B1]/70 bg-[#EEE9DF] px-4 py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#C9C1B1] bg-white px-4 py-2 text-sm font-medium text-[#2C3B4D] shadow-sm">
            <TrendingDown size={17} className="text-[#A35139]" />
            Smarter Shopping Starts Here
          </div>

          <h1 className="text-5xl font-bold tracking-tight text-[#1B2632] sm:text-6xl lg:text-7xl">
            Track Prices.
            <span className="mt-2 block text-[#A35139]">Save More.</span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-[#2C3B4D] sm:text-lg">
            Keep an eye on your favourite products without checking
            their prices every day. Pricely helps you track price
            changes and find the right time to buy.
          </p>

          <div className="mx-auto mt-10 max-w-3xl">
            <AddProductForm />
            <p className="mt-4 text-sm text-[#2C3B4D]/75">
              Paste a product link and let Pricely keep track of its price.
            </p>
          </div>
        </div>
      </section>

      {session?.user && (
        <section
          id="tracked-products"
          className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20"
        >
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-[#A35139]">
                Your collection
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-[#1B2632] sm:text-4xl">
                Tracked Products
              </h2>

              <p className="mt-3 text-[#2C3B4D]/80">
                All your favourite products, together in one place.
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#C9C1B1] bg-white px-4 py-2 text-sm font-medium text-[#2C3B4D]">
              <Package size={16} className="text-[#A35139]" />
              {products.length}{" "}
              {products.length === 1 ? "Product" : "Products"} tracked
            </div>
          </div>

          {products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C9C1B1] bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-[#EEE9DF]">
                <Package size={30} className="text-[#A35139]" />
              </div>

              <h3 className="text-xl font-semibold text-[#1B2632]">
                Your collection is empty
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#2C3B4D]/75">
                You haven't added any products yet. Start tracking a product
                to keep an eye on its price.
              </p>

              <a
                href="#"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#FFB162] px-5 py-3 text-sm font-semibold text-[#1B2632] transition hover:bg-[#F5A34D]"
              >
                <Plus size={17} />
                Add your first product
              </a>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="group min-w-0 overflow-hidden rounded-2xl border border-[#C9C1B1] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative flex h-56 items-center justify-center bg-[#F7F4EE] p-6">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.title}
                        className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <Package size={54} className="text-[#C9C1B1]" />
                    )}

                    <span className="absolute left-4 top-4 rounded-full border border-[#C9C1B1]/70 bg-white/90 px-3 py-1 text-xs font-medium text-[#2C3B4D]">
                      Price tracked
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="mb-5 line-clamp-2 min-h-12 font-semibold leading-6 text-[#1B2632]">
                      {product.title}
                    </h3>

                    <div className="border-t border-[#EEE9DF] pt-4">
                      <div className="flex items-end justify-between gap-3">
                        <div className="min-w-0">
                          <p className="mb-1 text-xs font-medium text-[#2C3B4D]/65">
                            Current price
                          </p>

                          <p className="text-2xl font-bold tracking-tight text-[#A35139]">
                            {product.currency === "INR"
                              ? "₹"
                              : `${product.currency} `}
                            {product.currentPrice.toLocaleString("en-IN")}
                          </p>
                        </div>

                        <a
                          href={product.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${product.title}`}
                          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#2C3B4D] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1B2632]"
                        >
                          View Product
                          <ExternalLink size={14} />
                        </a>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <ProductPriceHistory productId={product.id} />

                        <DeleteProductButton
                          productId={product.id}
                          productTitle={product.title}
                        />
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <section
        id="features"
        className="scroll-mt-24 border-t border-[#C9C1B1]/70 bg-white px-6 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-[#A35139]">
              Why Pricely
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-[#1B2632] sm:text-4xl">
              Shopping smarter starts here.
            </h2>

            <p className="mt-4 leading-7 text-[#2C3B4D]/75">
              Spend less time checking prices and more time making confident
              buying decisions.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description }, index) => (
              <article
                key={title}
                className="group rounded-2xl border border-[#C9C1B1]/80 bg-[#EEE9DF]/50 p-8 transition duration-300 hover:-translate-y-1 hover:border-[#A35139]/40 hover:bg-white hover:shadow-lg"
              >
                <div className="mb-8 flex items-center justify-between">
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-[#2C3B4D] text-[#FFB162] transition group-hover:bg-[#1B2632]">
                    <Icon size={25} strokeWidth={1.8} />
                  </div>

                  <span className="text-sm font-semibold tracking-widest text-[#C9C1B1]">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="mb-3 text-xl font-semibold text-[#1B2632]">
                  {title}
                </h3>

                <p className="text-sm leading-7 text-[#2C3B4D]/75">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-[#1B2632] px-6 py-10 text-[#EEE9DF]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="text-2xl font-bold tracking-tight">
              Pricely<span className="text-[#FFB162]">.</span>
            </p>

            <p className="mt-2 text-sm text-[#EEE9DF]/65">
              Track smarter. Save better.
            </p>
          </div>

          <div className="text-center sm:text-right">
            <p className="text-sm text-[#EEE9DF]/75">
              Made to make shopping smarter.
            </p>

            <p className="mt-2 text-xs text-[#EEE9DF]/50">
              © {new Date().getFullYear()} Pricely. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
