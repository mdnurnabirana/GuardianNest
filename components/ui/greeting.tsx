"use client";

import { useEffect, useState } from "react";

/** Time-of-day greeting from the visitor's own clock; neutral "Hello" until mounted. */
export function Greeting({ name }: { name: string }) {
  const [word, setWord] = useState("Hello");
  useEffect(() => {
    const h = new Date().getHours();
    setWord(h < 5 ? "Hello" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");
  }, []);
  return (
    <>
      {word}, {name}
    </>
  );
}
