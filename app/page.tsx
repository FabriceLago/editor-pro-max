"use client";

import dynamic from "next/dynamic";

// Remotion compositions aren't guaranteed to produce byte-identical output
// between Node's server-side V8 and the browser's (e.g. Math.sin in
// ParticleField's PRNG can differ in the last few bits), which trips
// React's SSR hydration check. The Player is only ever useful interactively
// anyway, so skip SSR for it entirely rather than chasing floating-point
// parity across environments.
const PreviewApp = dynamic(() => import("./PreviewApp"), {ssr: false});

export default function Page() {
  return <PreviewApp />;
}
