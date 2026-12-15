import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { lmsFetch } from "@/lib/lms";
import { errorFrom, toRegistration, type BackendRegistration } from "@/lib/registrations";

// Bundle registrations are priced and saved by the LMS backend: one registration per
// course of the bundle, paid with one bank slip. The browser only chooses the study
// option and how to pay.

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const bundleId = String(body.bundleId ?? "");
  if (!/^\d+$/.test(bundleId)) return NextResponse.json({ error: "Choose a bundle" }, { status: 400 });

  // The signed-in website account, so its dashboard can unlock the courses once paid
  const session = await auth();
  const websiteUserId = session?.user ? (session.user as { id?: string }).id ?? null : null;

  const result = await lmsFetch<BackendRegistration>(`/public/bundles/${bundleId}/registrations`, {
    method: "POST",
    body: {
      feeKey: body.feeKey,
      paymentType: body.paymentType,
      choices: Array.isArray(body.choices) ? body.choices : undefined,
      scheduleLabel: typeof body.scheduleLabel === "string" ? body.scheduleLabel : undefined,
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phone: body.phone,
      country: body.country,
      address: body.address,
      websiteUserId,
    },
  });
  if (result.status !== "ok") {
    const { error, status } = errorFrom(result);
    return NextResponse.json({ error }, { status });
  }
  return NextResponse.json({ registration: toRegistration(result.data) });
}
