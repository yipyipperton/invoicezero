import { useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown, Moon, Sun } from "lucide-react";
import { Wordmark } from "../components/Logo";
import { Button } from "../components/ui/button";
import { createSampleInvoice, defaultSettings } from "../lib/defaults";
import { TEMPLATE_META } from "../lib/templates";
import { TEMPLATE_IDS } from "../types/models";
import { InvoicePreview } from "../preview/InvoicePreview";
import { useTheme } from "../hooks/useTheme";
import { useWorkspace } from "../store/workspace";

const faqs = [
  {
    q: "Do I need an account?",
    a: "No. InvoiceZero runs entirely in your browser. There is no sign-up, subscription, or server that stores invoices.",
  },
  {
    q: "Where is my data stored?",
    a: "Invoices, logos, and profiles stay in this browser using IndexedDB and local storage. Nothing is uploaded.",
  },
  {
    q: "What happens if I clear browser storage?",
    a: "Local invoices can be removed if you clear site data. Export a JSON backup from Settings or the invoices page and keep that file somewhere safe.",
  },
  {
    q: "Can I download a PDF offline?",
    a: "Yes. After the app has loaded, PDF generation uses bundled fonts and does not need a network connection.",
  },
  {
    q: "Does InvoiceZero add a watermark?",
    a: "No. Exported PDFs contain only your invoice.",
  },
];

export function LandingPage() {
  const { resolved, toggle } = useTheme();
  const createInvoice = useWorkspace((state) => state.createInvoice);
  const persistSettings = useWorkspace((state) => state.persistSettings);
  const navigate = useNavigate();
  const sample = useMemo(() => createSampleInvoice(defaultSettings()), []);

  useEffect(() => {
    if (window.location.hash === "#templates") {
      document.getElementById("templates")?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const startInvoice = (templateId?: (typeof TEMPLATE_IDS)[number]) => {
    void createInvoice().then(async (invoice) => {
      if (templateId) {
        invoice.templateId = templateId;
        await useWorkspace.getState().upsertInvoice(invoice);
        await persistSettings({ defaultTemplateId: templateId });
      }
      navigate(`/app/invoices/${invoice.id}`);
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Wordmark />
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
            {resolved === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button variant="secondary" asChild>
            <Link to="/app">Open workspace</Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2">
        <div>
          <p className="text-sm text-muted-foreground">Professional invoices. Zero friction.</p>
          <h1 className="mt-3 max-w-xl text-4xl font-semibold tracking-tight md:text-5xl">
            Create beautiful invoices. For free.
          </h1>
          <p className="mt-4 max-w-lg text-base text-muted-foreground">
            Professional invoices in seconds. No accounts, no subscriptions, and your data never leaves your device.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button size="lg" onClick={() => startInvoice()}>
              Create an invoice
            </Button>
            <Button size="lg" variant="secondary" asChild>
              <a href="#templates">Explore templates</a>
            </Button>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-border bg-muted p-4">
          <div className="h-[420px] overflow-hidden">
            <div className="origin-top-left scale-[0.48]">
              <InvoicePreview invoice={sample} dateFormat="D MMM YYYY" />
            </div>
          </div>
        </div>
      </section>

      <section id="templates" className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-semibold tracking-tight">Six invoice templates</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Each layout is structurally different. Choose one, then change colour, type, and paper size.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {TEMPLATE_IDS.map((id) => {
            const preview = { ...sample, templateId: id };
            return (
              <article key={id} className="rounded-xl border border-border bg-surface p-4">
                <div className="h-56 overflow-hidden rounded-lg border border-border bg-muted">
                  <div className="origin-top-left scale-[0.28]">
                    <InvoicePreview invoice={preview} dateFormat="D MMM YYYY" />
                  </div>
                </div>
                <h3 className="mt-3 font-semibold">{TEMPLATE_META[id].name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{TEMPLATE_META[id].summary}</p>
                <Button className="mt-3" variant="secondary" onClick={() => startInvoice(id)}>
                  Use template
                </Button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["1", "Add your details", "Enter business and client information, or reuse a saved profile."],
            ["2", "Build the invoice", "Add line items, tax, discounts, and payment instructions. Totals update as you type."],
            ["3", "Download the PDF", "Export a print-quality PDF or print directly. The file is generated on your device."],
          ].map(([step, title, copy]) => (
            <div key={step} className="rounded-xl border border-border bg-surface p-5">
              <div className="text-xs text-muted-foreground">Step {step}</div>
              <h3 className="mt-2 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="rounded-2xl border border-border bg-surface p-6 md:p-8">
          <h2 className="text-2xl font-semibold tracking-tight">Private by design</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
            InvoiceZero has no backend, no analytics, and no account system. Invoice contents, logos, and client records
            remain in this browser. Clearing browser storage may remove locally saved invoices, so export a JSON backup
            and keep it with your records.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-semibold tracking-tight">Questions</h2>
        <Accordion.Root type="single" collapsible className="mt-6 divide-y divide-border rounded-xl border border-border bg-surface">
          {faqs.map((item) => (
            <Accordion.Item key={item.q} value={item.q}>
              <Accordion.Header>
                <Accordion.Trigger className="flex w-full items-center justify-between px-4 py-4 text-left text-sm font-medium">
                  {item.q}
                  <ChevronDown className="h-4 w-4" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="px-4 pb-4 text-sm text-muted-foreground">
                {item.a}
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-10 text-sm text-muted-foreground">
        <span>InvoiceZero · MIT licensed</span>
        <a href="https://github.com/yipyipperton/invoicezero" className="hover:text-foreground">
          GitHub repository
        </a>
      </footer>
    </div>
  );
}
