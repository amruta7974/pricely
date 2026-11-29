
import Firecrawl from "@mendable/firecrawl-js";

export interface ScrapedProduct {
  title: string;
  currentPrice: number;
  currency?: string;
  image?: string;
}

const apiKey = process.env.FIRECRAWL_API_KEY;

if (!apiKey) {
  throw new Error("FIRECRAWL_API_KEY is not configured.");
}

const firecrawl = new Firecrawl({ apiKey });

export async function scrapeProduct(url: string): Promise<ScrapedProduct> {
  try {
    const result = await firecrawl.v1.scrapeUrl(url, {
      formats: ["extract"],
      extract: {
        prompt:
          "Extract the product name as 'title', current price as a number as 'currentPrice', currency code as 'currency', and product image URL as 'image' if available.",
        schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            currentPrice: { type: "number" },
            currency: { type: "string" },
            image: { type: "string" },
          },
          required: ["title", "currentPrice"],
        } as never,
      },
    });

    if (!result.success) {
      throw new Error("Product extraction failed.");
    }

    const extractedData = result.extract as
      | ScrapedProduct
      | undefined;

    if (
      !extractedData ||
      typeof extractedData.title !== "string" ||
      extractedData.title.trim().length === 0 ||
      typeof extractedData.currentPrice !== "number" ||
      !Number.isFinite(extractedData.currentPrice) ||
      extractedData.currentPrice <= 0
    ) {
      throw new Error("Invalid product information extracted.");
    }

    const currency =
      typeof extractedData.currency === "string" &&
      /^[A-Z]{3}$/.test(extractedData.currency)
        ? extractedData.currency
        : "INR";

    let image = "";

    if (typeof extractedData.image === "string") {
      try {
        const imageUrl = new URL(extractedData.image);

        if (["http:", "https:"].includes(imageUrl.protocol)) {
          image = imageUrl.toString();
        }
      } catch {
        image = "";
      }
    }

    return {
      title: extractedData.title.trim(),
      currentPrice: extractedData.currentPrice,
      currency,
      image,
    };
  } catch (error: unknown) {
    console.error("Firecrawl scrape failed:", {
      errorType: error instanceof Error ? error.name : "UnknownError",
    });

    throw new Error("Unable to extract valid product information.");
  }
}
