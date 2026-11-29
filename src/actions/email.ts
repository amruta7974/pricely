
import { resend } from "@/lib/resend";

interface PriceDropEmailProps {
  email: string;
  productTitle: string;
  productUrl: string;
  oldPrice: number;
  newPrice: number;
  currency: string;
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
      throw new Error("RESEND_API_KEY is not configured.");
    }

    if (newPrice >= oldPrice) {
      return {
        success: false,
        error: "No price drop detected.",
      };
    }

    const savings = (oldPrice - newPrice).toFixed(2);

    const { data, error } = await resend.emails.send({
      from: "Pricely <onboarding@resend.dev>",
      to: [email],
      subject: `Price Drop Alert: ${productTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px;">
          <h1 style="color: #16a34a;">Good news! Price dropped!</h1>
          <p>The price of your tracked product has decreased.</p>
          <h2>${productTitle}</h2>
          <p>
            Previous price:
            <strong>${currency} ${oldPrice.toLocaleString("en-IN")}</strong>
          </p>
          <p>
            New price:
            <strong style="color: #16a34a;">
              ${currency} ${newPrice.toLocaleString("en-IN")}
            </strong>
          </p>
          <p>
            You save:
            <strong>${currency} ${Number(savings).toLocaleString("en-IN")}</strong>
          </p>
          <a
            href="${productUrl}"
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
      throw new Error(error.message);
    }

    return {
      success: true,
      message: "Price drop email sent successfully.",
      emailId: data?.id,
    };
  } catch (error: unknown) {
    console.error("Price drop email error:", error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to send price drop email.",
    };
  }
}
