
import {
  TrendingDown,
  ShieldCheck,
  Bell,
  Zap,
  Package,
  ExternalLink,
} from "lucide-react";
import AddProductForm from "@/components/AddProductForm";
import SignInButton from "@/components/SignInButton";
import SignOutButton from "@/components/SignOutButton";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";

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

  return (
    <main className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <h1 className="text-2xl font-bold tracking-tight text-orange-600">
            Pricely<span className="text-gray-900">.</span>
          </h1>

          <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-medium text-orange-700">
            Smart Price Tracker
          </span>
        </div>
      </header>

      <section className="px-4 py-24">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-orange-100 px-5 py-2 text-sm font-medium text-orange-700">
            <TrendingDown size={18} />
            Smart Shopping Starts Here
          </div>

          <h2 className="mb-6 text-5xl font-bold tracking-tight text-gray-900 md:text-6xl">
            Track Prices.
            <span className="block text-orange-600">Save More.</span>
          </h2>

          <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-gray-600">
            Keep an eye on your favourite products without checking
            their prices every day. Pricely helps you track price
            changes and find the right time to buy.
          </p>

          <AddProductForm />

          <div className="mt-6 flex justify-center">
            {session?.user ? (
              <div className="flex flex-col items-center gap-3">
                <p className="text-gray-700">
                  Welcome, {session.user.name || session.user.email}!
                </p>
                <SignOutButton />
              </div>
            ) : (
              <SignInButton />
            )}
          </div>
        </div>
      </section>

      {session?.user && (
        <section className="mx-auto max-w-6xl px-6 pb-24">
          <div className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-3xl font-bold text-gray-900">
                Your Tracked Products
              </h3>
              <p className="mt-2 text-gray-600">
                Keep an eye on the prices of your favourite products.
              </p>
            </div>

            <span className="w-fit rounded-full bg-orange-100 px-4 py-2 text-sm font-medium text-orange-700">
              {products.length} {products.length === 1 ? "Product" : "Products"}
            </span>
          </div>

          {products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">
                <Package className="h-8 w-8 text-orange-600" />
              </div>

              <h4 className="mb-2 text-xl font-semibold text-gray-900">
                No products tracked yet
              </h4>

              <p className="text-gray-600">
                Paste a product URL above to start tracking its price.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex h-56 items-center justify-center bg-gray-50 p-5">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.title}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Package className="h-16 w-16 text-gray-300" />
                    )}
                  </div>

                  <div className="p-5">
                    <h4 className="mb-4 line-clamp-2 min-h-12 font-semibold text-gray-900">
                      {product.title}
                    </h4>

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-gray-500">
                          Current Price
                        </p>
                        <p className="text-2xl font-bold text-orange-600">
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
                        className="inline-flex items-center gap-2 rounded-lg bg-orange-100 px-3 py-2 text-sm font-medium text-orange-700 transition hover:bg-orange-200"
                      >
                        View
                        <ExternalLink size={15} />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-12 text-center">
          <h3 className="mb-3 text-3xl font-bold text-gray-900">
            Why Choose Pricely?
          </h3>

          <p className="text-gray-600">
            Everything you need to make smarter shopping decisions.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-orange-100">
                <Icon className="h-7 w-7 text-orange-600" />
              </div>

              <h4 className="mb-3 text-lg font-semibold text-gray-900">
                {title}
              </h4>

              <p className="text-sm leading-relaxed text-gray-600">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-gray-200 bg-white py-6">
        <p className="text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Pricely. Track smarter, save better.
        </p>
      </footer>
    </main>
  );
}
