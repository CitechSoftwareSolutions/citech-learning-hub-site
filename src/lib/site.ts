/**
 * Site-wide branding and contact details in one place.
 * Override the public ones per deployment with NEXT_PUBLIC_* variables.
 */
export const SITE = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "CITECH Academy",
  shortName: "CITECH",
  tagline: "Learn, practise and grow with structured courses and expert guidance.",
  lmsUrl: (process.env.NEXT_PUBLIC_LMS_URL || "https://lms.citech.example").replace(/\/$/, ""),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@citech.example",
  contactPhone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "+94 00 000 0000",
  /** Postal address, one line per entry. Also used for the map on the contact page. */
  address: (process.env.NEXT_PUBLIC_ADDRESS || "Your institute address|City|Country").split("|"),
} as const;
