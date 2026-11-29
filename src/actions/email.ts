
import { resend } from "@/lib/resend";

interface PriceDropEmailProps {
  email: string;
  productTitle: string;
  productUrl: string;
  oldPrice: number;
  newPrice: number;
  currency: string;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function validateProductUrl(value: string): string {
  const url = new URL(value);

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Invalid product URL.");
  }

  return escapeHtml(url.toString());
}

export async function sendPriceDropAlert({
  email,
  productTitle,
  productUrl,
  oldPrice,
  newPrice,
  currency,
}: PriceDropEmailProps) {
  try {
    if (!resend) {
      throw new Error("Email service is unavailable.");
    }

    if (
      !Number.isFinite(oldPrice) ||
      !Number.isFinite(newPrice) ||
      oldPrice <= 0 ||
      newPrice <= 0 ||
      newPrice >= oldPrice
    ) {
      return {
        success: false,
        error: "Invalid price information.",
      };
    }

    const safeTitle = escapeHtml(productTitle);
    const safeCurrency = escapeHtml(currency);
    const safeProductUrl = validateProductUrl(productUrl);
    const safeSubject = productTitle.replace(/[\r\n]+/g, " ").slice(0, 200);

    const savings = (oldPrice - newPrice).toFixed(2);

    const { data, error } = await resend.emails.send({
      from: "Pricely <onboarding@resend.dev>",
      to: [email],
      subject: `Price Drop Alert: ${safeSubject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px;">
          <h1 style="color: #16a34a;">Good news! Price dropped!</h1>
          <p>The price of your tracked product has decreased.</p>
          <h2>${safeTitle}</h2>
          <p>
            Previous price:
            <strong>${safeCurrency} ${oldPrice.toLocaleString("en-IN")}</strong>
          </p>
          <p>
            New price:
            <strong style="color: #16a34a;">
              ${safeCurrency} ${newPrice.toLocaleString("en-IN")}
            </strong>
          </p>
          <p>
            You save:
            <strong>${safeCurrency} ${Number(savings).toLocaleString("en-IN")}</strong>
          </p>
          <a
            href="${safeProductUrl}"
            style="display: inline-block; padding: 12px 20px; background: #16a34a; color: white; text-decoration: none; border-radius: 6px;"
          >
            View Product
          </a>
          <p style="margin-top: 24px; color: #666;">
            You're receiving this email because you're tracking this product on Pricely.
          </p>
        </div>
      `,
    });

    if (error) {
      throw new Error("Email provider rejected the request.");
    }

    return {
      success: true,
      message: "Price drop email sent successfully.",
      emailId: data?.id,
    };
  } catch (error: unknown) {
    console.error("Price drop email failed:", {
      errorType: error instanceof Error ? error.name : "UnknownError",
    });

    return {
      success: false,
      error: "Unable to send price drop notification.",
    };
  }
}
