import { useEffect, useRef } from "react";
import { cn } from "./cn";

// Uses the browser's built-in <dialog>, so focus stays inside and Escape closes it.
export function Modal({ open, onClose, title, children, footer, size = "md" }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const widths = { sm: "w-[min(92vw,24rem)]", md: "w-[min(92vw,30rem)]", lg: "w-[min(92vw,42rem)]" };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn("m-auto rounded-lg border-0 bg-white p-0 text-ink shadow-xl backdrop:bg-ink/50", widths[size])}
    >
      <div className="flex flex-col gap-4 p-6">
        <h2 className="text-lg font-bold">{title}</h2>
        <div className="text-sm">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 pt-2">{footer}</div>}
      </div>
    </dialog>
  );
}
