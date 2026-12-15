"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};
const hourWord = () => {
  const h = new Date().getHours();
  return h < 5 ? "Hello" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

/** Time-of-day greeting from the visitor's own clock; neutral "Hello" on the server. */
export function Greeting({ name }: { name: string }) {
  const word = useSyncExternalStore(noop, hourWord, () => "Hello");
  return (
    <>
      {word}, {name}
    </>
  );
}
