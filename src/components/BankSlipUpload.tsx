"use client";
import { useEffect, useRef, useState } from "react";
import { Building2, CheckCircle2, Clock, Copy, FileUp, Upload, XCircle } from "lucide-react";

export interface SlipState {
  status: "PENDING" | "APPROVED" | "REJECTED";
  uploadedAt: string;
  reviewNote: string | null;
}

interface BankAccount {
  id: string;
  label?: string;
  bankName: string;
  bankBranch?: string;
  accountName?: string;
  accountNumber: string;
}

interface BankDetails {
  /** Every account to pay into, the main one first */
  accounts?: BankAccount[];
  bankName: string;
  bankBranch: string;
  accountName: string;
  accountNumber: string;
  instructions: string;
  configured: boolean;
}

interface Props {
  amount: number;
  currencyCode: string;
  reference: string;
  /** Backend public path that receives the slip, e.g. course-registrations/<ref>/slip */
  uploadPath: string;
  slip: SlipState | null;
  /** Called with the backend's updated registration or booking */
  onUploaded: (data: unknown) => void;
}

const ACCEPT = ".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf";
const MAX_BYTES = 8 * 1024 * 1024;

function money(amount: number, currency: string) {
  return `${currency} ${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Pay by bank transfer: the academy's account details, then upload a photo or PDF of the slip.
 * Shows where things stand once a slip was sent (waiting, or not accepted with the reason).
 */
export function BankSlipUpload({ amount, currencyCode, reference, uploadPath, slip, onUploaded }: Props) {
  const [bank, setBank] = useState<BankDetails | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/lms/public/bank-details", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setBank(d?.data ?? null))
      .catch(() => setBank(null));
  }, []);

  const pick = (f: File | undefined | null) => {
    setError(null);
    if (!f) return;
    if (!/\.(jpe?g|png|webp|pdf)$/i.test(f.name)) return setError("Choose a JPG, PNG, WEBP or PDF file.");
    if (f.size > MAX_BYTES) return setError("The file is too large. The limit is 8MB.");
    setFile(f);
  };

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* clipboard not available */
    }
  };

  const upload = async () => {
    if (!file) return setError("Choose the slip first.");
    setBusy(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("slip", file);
      if (note.trim()) form.append("note", note.trim());
      const res = await fetch(`/api/lms/public/${uploadPath}`, { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) throw new Error(data?.message || "The slip could not be uploaded. Please try again.");
      setFile(null);
      setNote("");
      onUploaded(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The slip could not be uploaded.");
    } finally {
      setBusy(false);
    }
  };

  if (slip?.status === "PENDING") {
    return (
      <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-5 text-center">
        <Clock className="mx-auto h-8 w-8 text-brand-600" />
        <p className="mt-2 text-base font-bold text-slate-900">Slip received, waiting for approval</p>
        <p className="mt-1 text-sm text-slate-600">
          We received your bank slip on{" "}
          {new Date(slip.uploadedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. Our team
          will check it shortly and email you as soon as it is approved.
        </p>
      </div>
    );
  }

  const accounts: BankAccount[] = bank?.accounts?.length
    ? bank.accounts
    : bank?.configured
      ? [{ id: "main", bankName: bank.bankName, bankBranch: bank.bankBranch, accountName: bank.accountName, accountNumber: bank.accountNumber }]
      : [];

  const row = (label: string, value: string | undefined, copyable = false, copyKey = label) =>
    value ? (
      <div className="flex items-center justify-between gap-3 py-2">
        <span className="text-xs text-slate-500">{label}</span>
        <span className="flex items-center gap-2 text-right text-sm font-semibold text-slate-900">
          {value}
          {copyable && (
            <button
              type="button"
              onClick={() => copy(copyKey, value)}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-brand-700"
              aria-label={`Copy ${label}`}
            >
              {copied === copyKey ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          )}
        </span>
      </div>
    ) : null;

  return (
    <div className="space-y-4">
      {slip?.status === "REJECTED" && (
        <div role="alert" className="flex gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">Your previous slip was not accepted</p>
            {slip.reviewNote && <p className="mt-0.5">Reason: {slip.reviewNote}</p>}
            <p className="mt-0.5 text-rose-800">Please upload a new slip below.</p>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-2 flex items-center gap-2">
          <Building2 className="h-4 w-4 text-brand-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">1. Pay by bank transfer</span>
        </div>
        <div className="divide-y divide-slate-100">
          {row("Amount", money(amount, currencyCode))}
          {accounts.length > 0 ? (
            <>
              {accounts.length > 1 && <p className="py-2 text-xs text-slate-500">Pay into any one of these accounts.</p>}
              {accounts.map((a, i) => (
                <div key={a.id} className={accounts.length > 1 ? "py-1" : undefined}>
                  {accounts.length > 1 && (
                    <p className="pt-2 text-[11px] font-bold uppercase tracking-wider text-brand-700">{a.label || `Account ${i + 1}`}</p>
                  )}
                  {row("Bank", a.bankName, false, `bank-${a.id}`)}
                  {row("Branch", a.bankBranch, false, `branch-${a.id}`)}
                  {row("Account name", a.accountName, true, `name-${a.id}`)}
                  {row("Account number", a.accountNumber, true, `number-${a.id}`)}
                </div>
              ))}
            </>
          ) : (
            <p className="py-2 text-sm text-slate-600">
              {bank === null ? "Loading bank details…" : "Our bank details are on their way to your email. You can also contact us for them."}
            </p>
          )}
          {row("Payment reference", reference.slice(0, 8).toUpperCase(), true)}
        </div>
        {bank?.instructions && <p className="mt-2 text-xs text-slate-500">{bank.instructions}</p>}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center gap-2">
          <FileUp className="h-4 w-4 text-brand-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">2. Upload the bank slip</span>
        </div>
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            pick(e.dataTransfer.files?.[0]);
          }}
          className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
            dragOver ? "border-brand-500 bg-brand-50" : "border-slate-300 bg-slate-50 hover:border-brand-400"
          }`}
        >
          <Upload className="h-6 w-6 text-brand-600" />
          {file ? (
            <>
              <span className="text-sm font-semibold text-slate-900">{file.name}</span>
              <span className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB · click to choose another</span>
            </>
          ) : (
            <>
              <span className="text-sm font-semibold text-slate-900">Drag the slip here, or click to choose</span>
              <span className="text-xs text-slate-500">A photo or scan: JPG, PNG, WEBP or PDF, up to 8MB</span>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            className="hidden"
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>
        <label className="mt-3 block text-xs font-medium text-slate-600">
          Note (optional)
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
            placeholder="e.g. paid from my father's account"
            className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
        </label>
        {error && <p className="mt-2 text-sm text-rose-700">{error}</p>}
        <button
          type="button"
          onClick={upload}
          disabled={busy || !file}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-700 disabled:opacity-50"
        >
          {busy ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> Uploading…
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" /> Send bank slip
            </>
          )}
        </button>
      </div>
    </div>
  );
}
