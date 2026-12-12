"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getYearSnapshot = () => new Date().getFullYear();
const getServerYearSnapshot = () => null;

export default function CurrentYear() {
  const year = useSyncExternalStore(
    subscribe,
    getYearSnapshot,
    getServerYearSnapshot,
  );

  return year ?? "";
}
