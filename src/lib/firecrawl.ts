import Firecrawl from "@mendable/firecrawl-js";

export interface ScrapedProduct {
  title: string;
  currentPrice: number;
  currency?: string;
  image?: string;
}

const apiKey = process.env.FIRECRAWL_API_KEY;

if (!apiKey) {
  throw new Error("Please define FIRECRAWL_API_KEY in .env.local");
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
      throw new Error(result.error || "Firecrawl scraping failed");
    }

    const extractedData = result.extract as ScrapedProduct | undefined;

    if (
      !extractedData ||
      typeof extractedData.title !== "string" ||
      typeof extractedData.currentPrice !== "number"
    ) {
      throw new Error("No valid product data extracted from URL");
    }

    return extractedData;
  } catch (error: unknown) {
    console.error("Firecrawl scrape error:", error);

    const message = error instanceof Error ? error.message : "Unknown error";

    throw new Error(`Failed to scrape product: ${message}`);
  }
}
