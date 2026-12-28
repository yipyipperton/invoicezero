import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { InvoiceStatus } from "../types/models";
import { searchInvoices, effectiveStatus } from "../lib/dashboard";
import { calculateInvoice } from "../lib/calculations";
import { formatMoney } from "../lib/money";
import { useWorkspace } from "../store/workspace";
import { Button } from "../components/ui/button";
import { ConfirmDialog } from "../components/ui/confirm";
import { Field } from "../components/ui/field";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";

export function InvoicesPage() {
  const invoices = useWorkspace((state) => state.invoices);
  const createInvoice = useWorkspace((state) => state.createInvoice);
  const duplicateInvoice = useWorkspace((state) => state.duplicateInvoice);
  const removeInvoice = useWorkspace((state) => state.removeInvoice);
  const exportBackup = useWorkspace((state) => state.exportBackup);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [client, setClient] = useState("");
  const [status, setStatus] = useState<InvoiceStatus | "all">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const clients = useMemo(() => {
    const names = new Set<string>();
    invoices.forEach((invoice) => {
      const name = invoice.client.companyName || invoice.client.name;
      if (name) {
        names.add(name);
      }
    });
    return [...names];
  }, [invoices]);

  const filtered = searchInvoices(invoices, query, client, status, from || null, to || null);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Invoices</h1>
          <p className="text-sm text-muted-foreground">
            Stored only in this browser. Clearing site data can erase them — keep a JSON backup.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={exportBackup}>
            Backup
          </Button>
          <Button
            onClick={() => {
              void createInvoice().then((invoice) => navigate(`/app/invoices/${invoice.id}`));
            }}
          >
            New invoice
          </Button>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-border bg-surface p-4 md:grid-cols-5">
        <Field label="Search">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Number or client" />
        </Field>
        <Field label="Client">
          <Select
            ariaLabel="Filter by client"
            value={client || "all"}
            onValueChange={(value) => setClient(value === "all" ? "" : value)}
            options={[{ value: "all", label: "All clients" }, ...clients.map((name) => ({ value: name, label: name }))]}
          />
        </Field>
        <Field label="Status">
          <Select
            ariaLabel="Filter by status"
            value={status}
            onValueChange={(value) => setStatus(value as InvoiceStatus | "all")}
            options={[
              { value: "all", label: "All statuses" },
              { value: "draft", label: "Draft" },
              { value: "sent", label: "Sent" },
              { value: "paid", label: "Paid" },
              { value: "overdue", label: "Overdue" },
            ]}
          />
        </Field>
        <Field label="From">
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </Field>
        <Field label="To">
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </Field>
      </div>

      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <p className="rounded-xl border border-border bg-surface p-6 text-sm text-muted-foreground">
            No invoices match these filters.
          </p>
        ) : (
          filtered.map((invoice) => {
            const totals = calculateInvoice(invoice);
            return (
              <article key={invoice.id} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link to={`/app/invoices/${invoice.id}`} className="font-medium">
                      {invoice.number}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {invoice.client.companyName || invoice.client.name || "Untitled client"}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <div>{formatMoney(totals.grandTotalMinor, invoice.currency)}</div>
                    <div className="capitalize text-muted-foreground">{effectiveStatus(invoice)}</div>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => navigate(`/app/invoices/${invoice.id}`)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      void duplicateInvoice(invoice.id).then((copy) => {
                        if (copy) {
                          navigate(`/app/invoices/${copy.id}`);
                        }
                      });
                    }}
                  >
                    Duplicate
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setPendingDelete(invoice.id)}>
                    Delete
                  </Button>
                </div>
              </article>
            );
          })
        )}
      </div>

      <div className="hidden overflow-hidden rounded-xl border border-border bg-surface md:block">
        {filtered.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No invoices match these filters.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Number</th>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((invoice) => {
                const totals = calculateInvoice(invoice);
                return (
                  <tr key={invoice.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <Link to={`/app/invoices/${invoice.id}`} className="font-medium hover:underline">
                        {invoice.number}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{invoice.client.companyName || invoice.client.name || "—"}</td>
                    <td className="px-4 py-3 capitalize">{effectiveStatus(invoice)}</td>
                    <td className="px-4 py-3">{formatMoney(totals.grandTotalMinor, invoice.currency)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Button size="sm" variant="ghost" onClick={() => navigate(`/app/invoices/${invoice.id}`)}>
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            void duplicateInvoice(invoice.id).then((copy) => {
                              if (copy) {
                                navigate(`/app/invoices/${copy.id}`);
                              }
                            });
                          }}
                        >
                          Duplicate
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setPendingDelete(invoice.id)}>
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingDelete(null);
          }
        }}
        title="Delete invoice?"
        description="This removes the invoice from this browser. Export a backup first if you may need it later."
        onConfirm={() => {
          if (pendingDelete) {
            void removeInvoice(pendingDelete);
          }
        }}
      />
    </div>
  );
}
