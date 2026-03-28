"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container flex min-h-[50vh] items-center justify-center pb-20 pt-10">
      <div className="max-w-xl rounded-[2rem] border border-white/10 bg-white/5 p-8 text-center shadow-glow">
        <p className="text-sm uppercase tracking-[0.35em] text-brand.red">Render Error</p>
        <h1 className="mt-4 text-3xl font-semibold text-white">The dashboard could not finish rendering.</h1>
        <p className="mt-4 text-white/70">
          Try reloading this route. If the issue persists, restart the frontend server to clear stale build artifacts.
        </p>
        <div className="mt-6 flex justify-center">
          <Button onClick={reset}>Retry rendering</Button>
        </div>
      </div>
    </div>
  );
}
