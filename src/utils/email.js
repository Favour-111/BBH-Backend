import nodemailer from "nodemailer";

let transporter = null;

function getTransporter() {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

export async function sendEmail({ to, subject, html }) {
  const t = getTransporter();
  if (!t) {
    console.log(`[email:skip - no SMTP configured] to=${to} subject="${subject}"`);
    return;
  }
  try {
    await t.sendMail({ from: process.env.EMAIL_FROM, to, subject, html });
  } catch (err) {
    console.error("Email send failed:", err.message);
  }
}

const naira = (n) => `₦${Number(n || 0).toLocaleString()}`;
const clientUrl = () => process.env.CLIENT_URL || "http://localhost:5174";

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}

// Shared table-based layout so it renders consistently across email clients.
function emailLayout({ heading, subheading, bodyHtml, ctaLabel, ctaUrl }) {
  return `
  <body style="margin:0;padding:0;background:#f6f4f0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f4f0;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background:#191512;padding:28px 32px;text-align:center;">
                <span style="font-family:Georgia,'Times New Roman',serif;font-size:22px;letter-spacing:2px;color:#ffffff;">
                  Beauty by Horbah's
                </span>
              </td>
            </tr>
            <tr>
              <td style="padding:36px 32px 4px;text-align:center;font-family:Georgia,'Times New Roman',serif;">
                <h1 style="margin:0 0 10px;font-size:23px;color:#191512;">${heading}</h1>
                <p style="margin:0;font-size:14px;line-height:1.6;color:#6b6259;font-family:Arial,Helvetica,sans-serif;">${subheading}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px 8px;font-family:Arial,Helvetica,sans-serif;">${bodyHtml}</td>
            </tr>
            ${
              ctaUrl
                ? `<tr>
                    <td style="padding:8px 32px 36px;text-align:center;">
                      <a href="${ctaUrl}" style="display:inline-block;background:#b8860b;color:#ffffff;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:bold;letter-spacing:0.5px;padding:14px 32px;border-radius:6px;">${ctaLabel}</a>
                    </td>
                  </tr>`
                : ""
            }
            <tr>
              <td style="background:#f6f4f0;padding:20px 32px;text-align:center;border-top:1px solid #eee6d9;">
                <p style="margin:0;font-size:12px;color:#9a9188;font-family:Arial,Helvetica,sans-serif;">
                  Beauty by Horbah's &middot; hello@beautybyhorbahs.com
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>`;
}

function orderItemsTable(order) {
  const rows = order.products
    .map(
      (p) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #f0ece2;" width="56">
          <img src="${p.image || "https://placehold.co/100x100/f3ead9/b8860b?text=%20"}" width="52" height="52" style="border-radius:6px;object-fit:cover;display:block;" />
        </td>
        <td style="padding:10px 0 10px 12px;border-bottom:1px solid #f0ece2;font-size:13px;color:#191512;">
          ${p.name}<br /><span style="color:#9a9188;font-size:12px;">Qty: ${p.quantity}</span>
        </td>
        <td style="padding:10px 0;border-bottom:1px solid #f0ece2;font-size:13px;color:#191512;text-align:right;white-space:nowrap;">
          ${naira(p.price * p.quantity)}
        </td>
      </tr>`
    )
    .join("");

  const totalsRow = (label, value, bold) => `
    <tr>
      <td colspan="2" style="padding:6px 0;font-size:${bold ? "15" : "13"}px;color:${bold ? "#191512" : "#6b6259"};${bold ? "font-weight:bold;" : ""}">${label}</td>
      <td style="padding:6px 0;font-size:${bold ? "15" : "13"}px;color:${bold ? "#191512" : "#6b6259"};text-align:right;${bold ? "font-weight:bold;" : ""}">${value}</td>
    </tr>`;

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f0ece2;border-radius:8px;padding:16px;margin-bottom:20px;">
      <tr>
        <td colspan="3" style="padding-bottom:12px;border-bottom:1px solid #f0ece2;font-size:12px;color:#9a9188;">
          Order <strong style="color:#191512;">#${order.orderNumber}</strong> &middot; ${formatDate(order.createdAt)}
        </td>
      </tr>
      ${rows}
      <tr><td colspan="3" style="height:6px;"></td></tr>
      ${totalsRow("Subtotal", naira(order.subtotal))}
      ${totalsRow("Shipping", order.shipping ? naira(order.shipping) : "Free")}
      ${order.discount ? totalsRow("Discount", `-${naira(order.discount)}`) : ""}
      ${totalsRow("Total", naira(order.total), true)}
    </table>`;
}

function shippingAddressBlock(order) {
  const a = order.shippingAddress || {};
  return `
    <p style="margin:0 0 4px;font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:0.5px;color:#9a9188;">Shipping To</p>
    <p style="margin:0 0 20px;font-size:13px;line-height:1.6;color:#191512;">
      ${a.fullName || ""}<br />
      ${a.addressLine1 || ""}${a.addressLine2 ? `, ${a.addressLine2}` : ""}<br />
      ${a.city || ""}${a.city && a.state ? ", " : ""}${a.state || ""}<br />
      ${a.phone || ""}
    </p>`;
}

export function orderConfirmationHtml(order) {
  const body = `
    ${orderItemsTable(order)}
    ${shippingAddressBlock(order)}
    <p style="margin:0;font-size:13px;line-height:1.6;color:#6b6259;">
      We'll send you another email as soon as your order ships. You can track its progress anytime using the button below.
    </p>`;

  return emailLayout({
    heading: "Thank you for your purchase!",
    subheading: `Hi ${order.shippingAddress?.fullName || "there"}, your order has been confirmed.`,
    bodyHtml: body,
    ctaLabel: "Track Your Order",
    ctaUrl: `${clientUrl()}/track-order?order=${order.orderNumber}`,
  });
}

const statusCopy = {
  pending: { heading: "Your order has been placed", subheading: "We're getting everything ready." },
  processing: { heading: "Your order is being processed", subheading: "We're carefully preparing your items for shipping." },
  shipped: { heading: "Your order is on its way!", subheading: "Your package has left our hands and is headed to you." },
  delivered: { heading: "Your order has been delivered!", subheading: "We hope you love it as much as we loved making it." },
  cancelled: { heading: "Your order has been cancelled", subheading: "If this wasn't expected, please reach out and we'll sort it out." },
};

export function orderStatusUpdateHtml(order) {
  const copy = statusCopy[order.orderStatus] || { heading: "Your order status was updated", subheading: "" };
  const trackingHtml =
    order.orderStatus === "shipped" && (order.trackingNumber || order.courier)
      ? `<p style="margin:0 0 20px;font-size:13px;line-height:1.6;color:#191512;background:#f6f4f0;border-radius:8px;padding:12px 16px;">
          ${order.courier ? `<strong>Courier:</strong> ${order.courier}<br />` : ""}
          ${order.trackingNumber ? `<strong>Tracking Number:</strong> ${order.trackingNumber}` : ""}
        </p>`
      : "";

  const body = `
    ${trackingHtml}
    ${orderItemsTable(order)}
    ${shippingAddressBlock(order)}`;

  return emailLayout({
    heading: copy.heading,
    subheading: `Hi ${order.shippingAddress?.fullName || "there"}, ${copy.subheading}`,
    bodyHtml: body,
    ctaLabel: "Track Your Order",
    ctaUrl: `${clientUrl()}/track-order?order=${order.orderNumber}`,
  });
}
