"use client";

import { useState, useEffect } from "react";
import { Icon } from "./icons";

export function Copy({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className: string;
}) {
  const [result, setResult] = useState<{ value: string; copied: boolean }>();
  const copied = result?.value === value && result.copied;
  useEffect(() => {
    if (!result?.copied) return;
    const timer = setTimeout(() => setResult(undefined), 1800);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setResult({ value, copied: true });
    } catch {
      setResult({ value, copied: false });
    }
  }
  return (
    <>
      <button className={className} type="button" onClick={copy} aria-live="polite">
        <span data-copied={copied}>
          <Icon name={copied ? "check" : "copy"} />
          <span>{copied ? "Copied" : label}</span>
        </span>
      </button>
      {result?.value === value && !result.copied && (
        <textarea
          readOnly
          aria-label="Select and copy"
          onFocus={(e) => e.target.select()}
          value={value}
        />
      )}
    </>
  );
}
