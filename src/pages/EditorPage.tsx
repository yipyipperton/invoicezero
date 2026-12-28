import { useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Download, Printer, Redo2, Undo2 } from "lucide-react";
import { InvoiceEditor } from "../components/editor/InvoiceEditor";
import { Button } from "../components/ui/button";
import { Dialog } from "../components/ui/dialog";
import { downloadInvoicePdf } from "../lib/downloadPdf";
import { ScaledPreview } from "../preview/ScaledPreview";
import { useEditor } from "../store/editor";
import { useUi } from "../store/ui";
import { useWorkspace } from "../store/workspace";

export function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const invoices = useWorkspace((state) => state.invoices);
  const settings = useWorkspace((state) => state.settings);
  const upsertInvoice = useWorkspace((state) => state.upsertInvoice);
  const persistDraft = useWorkspace((state) => state.persistDraft);
  const recoveredDraft = useWorkspace((state) => state.recoveredDraft);
  const discardDraft = useWorkspace((state) => state.discardDraft);
  const invoice = useEditor((state) => state.invoice);
  const load = useEditor((state) => state.load);
  const undo = useEditor((state) => state.undo);
  const redo = useEditor((state) => state.redo);
  const dirty = useEditor((state) => state.dirty);
  const markClean = useEditor((state) => state.markClean);
  const previewMode = useUi((state) => state.previewMode);
  const setPreviewMode = useUi((state) => state.setPreviewMode);
  const mobilePane = useUi((state) => state.mobilePane);
  const setMobilePane = useUi((state) => state.setMobilePane);
  const shortcutsOpen = useUi((state) => state.shortcutsOpen);
  const setShortcutsOpen = useUi((state) => state.setShortcutsOpen);

  const source = useMemo(
    () => invoices.find((item) => item.id === id) ?? null,
    [invoices, id],
  );

  useEffect(() => {
    if (source) {
      load(source);
    }
  }, [source, load]);

  useEffect(() => {
    if (!invoice || !dirty) {
      return;
    }
    persistDraft(invoice);
    const timer = window.setTimeout(() => {
      void upsertInvoice(invoice).then(() => markClean());
    }, 400);
    return () => window.clearTimeout(timer);
  }, [invoice, dirty, persistDraft, upsertInvoice, markClean]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const meta = event.metaKey || event.ctrlKey;
      if (meta && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
      if (meta && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (invoice) {
          void upsertInvoice(invoice).then(() => markClean());
        }
      }
      if (meta && event.key.toLowerCase() === "p") {
        event.preventDefault();
        window.print();
      }
      if (meta && event.key.toLowerCase() === "d") {
        event.preventDefault();
        if (invoice) {
          void downloadInvoicePdf(invoice, settings.dateFormat);
        }
      }
      if (event.key === "?" && !meta) {
        setShortcutsOpen(true);
      }
      if (meta && event.key === "\\") {
        event.preventDefault();
        setPreviewMode(!previewMode);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [invoice, undo, redo, upsertInvoice, markClean, settings.dateFormat, previewMode, setPreviewMode, setShortcutsOpen]);

  if (!source && !invoice) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8">
        <p>Invoice not found.</p>
        <Button className="mt-4" onClick={() => navigate("/app/invoices")}>
          Back to invoices
        </Button>
      </div>
    );
  }

  if (!invoice) {
    return <p className="text-sm text-muted-foreground">Loading invoice…</p>;
  }

  return (
    <div className="pb-20 sm:pb-0">
      {recoveredDraft && recoveredDraft.id !== invoice.id ? (
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-sm">
          <span>A recovered draft is available for {recoveredDraft.number}.</span>
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => {
                void upsertInvoice(recoveredDraft).then(() => {
                  discardDraft();
                  navigate(`/app/invoices/${recoveredDraft.id}`);
                });
              }}
            >
              Restore draft
            </Button>
            <Button size="sm" variant="secondary" onClick={discardDraft}>
              Dismiss
            </Button>
          </div>
        </div>
      ) : null}

      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{invoice.number}</h1>
          <p className="text-sm text-muted-foreground">
            {dirty ? "Saving…" : "Saved locally"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="icon" onClick={undo} aria-label="Undo">
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button variant="secondary" size="icon" onClick={redo} aria-label="Redo">
            <Redo2 className="h-4 w-4" />
          </Button>
          <Button className="hidden lg:inline-flex" variant="secondary" onClick={() => setPreviewMode(!previewMode)}>
            {previewMode ? "Exit preview" : "Preview"}
          </Button>
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print
          </Button>
          <Button className="hidden sm:inline-flex" onClick={() => void downloadInvoicePdf(invoice, settings.dateFormat)}>
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      <div className="no-print mb-3 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1 lg:hidden">
        <button
          type="button"
          className={`min-h-11 rounded-lg text-sm font-medium ${mobilePane === "edit" ? "bg-surface text-foreground shadow-sm" : "text-muted-foreground"}`}
          onClick={() => setMobilePane("edit")}
        >
          Edit
        </button>
        <button
          type="button"
          className={`min-h-11 rounded-lg text-sm font-medium ${mobilePane === "preview" ? "bg-surface text-foreground shadow-sm" : "text-muted-foreground"}`}
          onClick={() => setMobilePane("preview")}
        >
          Preview
        </button>
      </div>

      <div className={`grid min-w-0 gap-6 ${previewMode ? "" : "lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]"}`}>
        {!previewMode ? (
          <div className={`min-w-0 ${mobilePane === "preview" ? "hidden lg:block" : ""}`}>
            <InvoiceEditor />
          </div>
        ) : null}
        <div className={`print-root w-full min-w-0 max-w-full overflow-x-hidden ${!previewMode && mobilePane === "edit" ? "hidden lg:block" : ""}`}>
          <div className="w-full min-w-0 lg:sticky lg:top-20">
            <ScaledPreview invoice={invoice} dateFormat={settings.dateFormat} />
          </div>
        </div>
      </div>

      <div
        className="no-print fixed inset-x-0 z-20 border-t border-border bg-background/95 p-3 backdrop-blur sm:hidden"
        style={{ bottom: "calc(3.5rem + env(safe-area-inset-bottom))" }}
      >
        <Button className="w-full" onClick={() => void downloadInvoicePdf(invoice, settings.dateFormat)}>
          <Download className="h-4 w-4" />
          Download PDF
        </Button>
      </div>

      <Dialog
        open={shortcutsOpen}
        onOpenChange={setShortcutsOpen}
        title="Keyboard shortcuts"
        description="These shortcuts work while an invoice is open."
      >
        <ul className="space-y-2 text-sm">
          <li>Ctrl/Cmd + Z — Undo</li>
          <li>Ctrl/Cmd + Shift + Z — Redo</li>
          <li>Ctrl/Cmd + S — Save</li>
          <li>Ctrl/Cmd + P — Print</li>
          <li>Ctrl/Cmd + D — Download PDF</li>
          <li>Ctrl/Cmd + \ — Toggle preview</li>
          <li>? — Show this help</li>
        </ul>
      </Dialog>
    </div>
  );
}
