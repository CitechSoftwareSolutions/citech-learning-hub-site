"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GlassCard } from "@/components/GlassCard";
import { BankSlipUpload } from "@/components/BankSlipUpload";
import { formatWorkshopDate, formatWorkshopTime, formatFee, getBooking, WorkshopBooking } from "@/lib/workshops";

/** Review the booking, pay by bank transfer and upload the slip */
function BookingSummary() {
  const reference = useSearchParams().get("ref");
  const [booking, setBooking] = useState<WorkshopBooking | null>(null);
  const [error, setError] = useState<string | null>(reference ? null : "Missing booking reference.");

  const load = () => {
    if (!reference) return;
    getBooking(reference).then(setBooking, (err: Error) => setError(err.message));
  };
  useEffect(load, [reference]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="w-full max-w-3xl">
      <h1 className="text-3xl font-extrabold mb-4">Booking Summary</h1>
      <p className="text-gray-600 mb-6">
        Pay by bank transfer and upload the slip below. Your seat is confirmed once the slip is approved. We have also
        emailed you these details and a link back to this page.
      </p>

      <GlassCard className="p-8 max-w-xl w-full mx-auto">
        {!booking && !error && <p>Loading...</p>}
        {error && <p className="text-red-700">{error}</p>}

        {booking && booking.status === "PAID" && (
          <div className="text-center space-y-4">
            <p className="text-gray-700">This booking is already paid. Your slot number is <strong>#{booking.slotNumber}</strong>.</p>
            <Link href={`/workshops/booking/result?ref=${booking.reference}`} className="glass-btn inline-block px-4 py-2 rounded-md">
              View confirmation
            </Link>
          </div>
        )}

        {booking && booking.status !== "PAID" && (
          <div className="space-y-4">
            <div className="text-sm text-gray-700"><span className="font-medium">Name:</span> {booking.firstName} {booking.lastName}</div>
            <div className="text-sm text-gray-700"><span className="font-medium">Email:</span> {booking.email}</div>
            <div className="text-sm text-gray-700"><span className="font-medium">Phone:</span> {booking.phone}</div>
            <div className="text-sm text-gray-700"><span className="font-medium">Workshop:</span> {booking.workshop?.title}</div>
            {booking.workshop && (
              <>
                <div className="text-sm text-gray-700">
                  <span className="font-medium">Date:</span> {formatWorkshopDate(booking.workshop.startsAt)}, {formatWorkshopTime(booking.workshop.startsAt)}
                </div>
                <div className="text-sm text-gray-700"><span className="font-medium">Venue:</span> {booking.workshop.venue}</div>
              </>
            )}
            <div className="text-sm text-gray-700"><span className="font-medium">Amount:</span> {formatFee(booking.amount, booking.currencyCode)}</div>

            {booking.workshop && !booking.workshop.isBookable ? (
              <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md p-3">
                Sorry, this workshop is no longer taking bookings{booking.workshop.availableSlots === 0 ? " (fully booked)" : ""}.
              </p>
            ) : (
              <div className="mt-6">
                <BankSlipUpload
                  amount={booking.amount}
                  currencyCode={booking.currencyCode}
                  reference={booking.reference}
                  uploadPath={`workshop-bookings/${booking.reference}/slip`}
                  slip={booking.slip ?? null}
                  onUploaded={load}
                />
              </div>
            )}
          </div>
        )}
      </GlassCard>
    </div>
  );
}

export default function BookingSummaryPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen flex items-center justify-center py-12 px-4">
        <Suspense fallback={<p className="p-8">Loading...</p>}>
          <BookingSummary />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
