/**
 * Site-wide branding and contact details in one place.
 * Override the public ones per deployment with NEXT_PUBLIC_* variables.
 */
export const SITE = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "CITECH Learning Hub",
  shortName: "CITECH",
  tagline: "Bridging Knowledge. Building Futures.",
  lmsUrl: (process.env.NEXT_PUBLIC_LMS_URL || "https://www.citechlearninghub.com/lms").replace(/\/$/, ""),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@citechlearninghub.com",
  contactPhone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "+94 710 888 504",
  /** WhatsApp number shown on the site, and its chat link */
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "+94 710 888 504",
  whatsappUrl: `https://wa.me/${(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "+94 710 888 504").replace(/\D/g, "")}`,
  /** Postal address, one line per entry. Also used for the map on the contact page. */
  address: (process.env.NEXT_PUBLIC_ADDRESS || "Your institute address|City|Country").split("|"),
} as const;
