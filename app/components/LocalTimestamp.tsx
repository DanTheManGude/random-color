"use client";

import { useSyncExternalStore } from "react";

interface LocalTimestampProps {
  timestamp: string;
}

const DATE_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  timeZoneName: "short",
};

const emptySubscribe = () => () => {};

export function LocalTimestamp({ timestamp }: LocalTimestampProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const formatted = isClient
    ? new Date(timestamp).toLocaleString([], DATE_FORMAT_OPTIONS)
    : "—";

  return <span className="opacity-80">Released: {formatted}</span>;
}
