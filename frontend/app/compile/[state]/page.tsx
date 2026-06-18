"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function RedirectPage() {
    const { state } = useParams<{ state: string }>();
    const router = useRouter();

    useEffect(() => {
        if (state) {
            router.replace(`/states/${state.toUpperCase()}`);
        } else {
            router.replace("/states");
        }
    }, [state, router]);

    return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center text-sm text-slate-500">
            Redirecting to states compiler…
        </div>
    );
}
