"use client";

import { useEffect, useState } from "react";
import { formatRemaining } from "@/lib/date";

export function CountdownTicker({ targetAt }: { targetAt: number }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  const diff = targetAt - now;
  return <span className="badge">{formatRemaining(diff)}</span>;
}
