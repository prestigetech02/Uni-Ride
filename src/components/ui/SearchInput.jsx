import { useEffect, useState } from "react";
import { cn } from "./cn";

// Waits until the person stops typing, then calls onSearch(text). Use it for the student and booking filters.
export function SearchInput({ value = "", onSearch, placeholder = "Search", label = "Search", delay = 400, className }) {
  const [text, setText] = useState(value);

  useEffect(() => {
    if (text === value) return undefined;
    const timer = setTimeout(() => onSearch(text), delay);
    return () => clearTimeout(timer);
  }, [text, value, delay, onSearch]);

  return (
    <input
      type="search"
      aria-label={label}
      value={text}
      placeholder={placeholder}
      onChange={(e) => setText(e.target.value)}
      className={cn(
        "w-full rounded-md border border-line bg-white px-3 py-2.5 text-sm placeholder:text-ink-soft/60 sm:max-w-xs",
        "focus-visible:outline-2 focus-visible:outline-primary",
        className
      )}
    />
  );
}
