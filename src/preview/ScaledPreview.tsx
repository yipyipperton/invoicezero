import { useEffect, useRef, useState } from "react";
import type { DateFormat, Invoice } from "../types/models";
import { cn } from "../lib/cn";
import { InvoicePreview } from "./InvoicePreview";

function fallbackWidth(paperWidth: number): number {
  if (typeof window === "undefined") {
    return Math.min(320, paperWidth);
  }
  return Math.min(Math.max(window.innerWidth - 48, 240), paperWidth);
}

export function ScaledPreview({
  invoice,
  dateFormat,
  className,
}: {
  invoice: Invoice;
  dateFormat: DateFormat;
  className?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const paperWidth = invoice.paperSize === "letter" ? 816 : 794;
  const paperHeight = invoice.paperSize === "letter" ? 1056 : 1123;
  const [frameWidth, setFrameWidth] = useState(() => fallbackWidth(paperWidth));

  useEffect(() => {
    const node = frameRef.current;
    if (!node) {
      return;
    }
    const update = () => {
      const next = node.getBoundingClientRect().width;
      if (next > 0) {
        setFrameWidth(next);
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [paperWidth]);

  const scale = Math.min(1, frameWidth / paperWidth);

  return (
    <div
      ref={frameRef}
      className={cn("relative w-full min-w-0 max-w-full overflow-hidden", className)}
      style={{ height: paperHeight * scale }}
    >
      <div
        className="absolute top-0 left-0"
        style={{
          width: paperWidth,
          height: paperHeight,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          WebkitTransform: `scale(${scale})`,
          WebkitTransformOrigin: "top left",
        }}
      >
        <InvoicePreview invoice={invoice} dateFormat={dateFormat} />
      </div>
    </div>
  );
}
