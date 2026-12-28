import { useEffect, useRef, useState } from "react";
import type { DateFormat, Invoice } from "../types/models";
import { InvoicePreview } from "./InvoicePreview";

export function ScaledPreview({
  invoice,
  dateFormat,
}: {
  invoice: Invoice;
  dateFormat: DateFormat;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const paperWidth = invoice.paperSize === "letter" ? 816 : 794;
  const paperHeight = invoice.paperSize === "letter" ? 1056 : 1123;

  useEffect(() => {
    const node = frameRef.current;
    if (!node) {
      return;
    }
    const update = () => {
      const width = node.clientWidth;
      setScale(width > 0 ? Math.min(1, width / paperWidth) : 1);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [paperWidth]);

  return (
    <div ref={frameRef} className="w-full overflow-hidden">
      <div style={{ height: paperHeight * scale }}>
        <InvoicePreview invoice={invoice} dateFormat={dateFormat} scale={scale} />
      </div>
    </div>
  );
}
