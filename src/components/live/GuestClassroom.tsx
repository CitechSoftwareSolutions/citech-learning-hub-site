"use client";

import { useEffect, useRef, useState } from "react";
import DailyIframe, { type DailyCall } from "@daily-co/daily-js";
import { Video } from "lucide-react";

interface JoinResult {
    title: string;
    roomUrl: string | null;
    token: string | null;
}

const THEME = {
    colors: {
        accent: "#2563eb",
        accentText: "#ffffff",
        background: "#0b1220",
        backgroundAccent: "#111a2e",
        baseText: "#f8fafc",
        border: "#1e293b",
        mainAreaBg: "#060b16",
        mainAreaBgAccent: "#111a2e",
        mainAreaText: "#f8fafc",
        supportiveText: "#94a3b8",
    },
};

/**
 * The guest's way into a workshop held in the CITECH live classroom. The personal link
 * identifies them, so pressing the button is all it takes.
 */
export function GuestClassroom({ token, noun }: { token: string; noun: string }) {
    const [joining, setJoining] = useState(false);
    const [data, setData] = useState<JoinResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [left, setLeft] = useState(false);

    const enter = async () => {
        setJoining(true);
        setError(null);
        setLeft(false);
        try {
            const res = await fetch(`/api/lms/public/event-pass/${encodeURIComponent(token)}/live-join`, { method: "POST" });
            const body = await res.json().catch(() => null);
            if (!res.ok || !body?.success) throw new Error(body?.message || "We couldn’t open the classroom. Please try again.");
            setData(body.data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "We couldn’t open the classroom.");
        } finally {
            setJoining(false);
        }
    };

    if (data?.roomUrl && data.token && !left) {
        return <Room roomUrl={data.roomUrl} token={data.token} onLeave={() => setLeft(true)} />;
    }

    return (
        <div className="rounded-2xl border border-brand-200 bg-brand-50 p-7">
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-brand-800">
                <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-600" />
                </span>
                Open to join
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-ink-900">
                {left ? `You left the ${noun}` : `Your ${noun} is ready`}
            </h2>
            <p className="mt-2 leading-relaxed text-ink-600">
                The class opens right here in your browser. You join with your microphone muted and camera off and can turn them on
                once inside. Allow camera and microphone access when your browser asks.
            </p>
            <button type="button" onClick={enter} disabled={joining} className="btn-primary mt-5 !px-8 !py-3.5 text-base disabled:opacity-60">
                <Video className="h-5 w-5" aria-hidden="true" />
                {joining ? "Opening…" : left ? "Rejoin" : `Enter the ${noun}`}
            </button>
            {error && <p className="mt-3 text-sm text-rose-700">{error}</p>}
        </div>
    );
}

function Room({ roomUrl, token, onLeave }: { roomUrl: string; token: string; onLeave: () => void }) {
    const ref = useRef<HTMLDivElement>(null);
    const [error, setError] = useState<string | null>(null);
    const onLeaveRef = useRef(onLeave);
    useEffect(() => {
        onLeaveRef.current = onLeave;
    });

    useEffect(() => {
        const container = ref.current;
        if (!container) return;
        let cancelled = false;
        let call: DailyCall | null = null;

        const open = async () => {
            // Only one Daily frame may exist at a time: wait for any previous one to close
            const previous = DailyIframe.getCallInstance();
            if (previous) await previous.destroy();
            if (cancelled) return;
            call = DailyIframe.createFrame(container, {
                showLeaveButton: true,
                showFullscreenButton: true,
                iframeStyle: { width: "100%", height: "100%", border: "0", borderRadius: "16px" },
                theme: THEME,
            });
            // A frame closed by this page (unmount) is not the user leaving
            let failed = false;
            call.on("left-meeting", () => {
                if (!cancelled && !failed) onLeaveRef.current();
            });
            call.on("error", () => {
                failed = true;
                setError("The classroom couldn’t start. Please refresh the page in a moment or contact us.");
            });
            await call.join({ url: roomUrl, token }).catch(() => {
                failed = true;
            });
        };
        open();

        return () => {
            cancelled = true;
            call?.destroy().catch(() => undefined);
        };
    }, [roomUrl, token]);

    return (
        <div className="space-y-3">
            {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
            <div ref={ref} className="h-[75vh] min-h-[480px] w-full overflow-hidden rounded-2xl bg-ink-900 shadow-lift [&>iframe]:block [&>iframe]:h-full [&>iframe]:w-full" />
        </div>
    );
}
