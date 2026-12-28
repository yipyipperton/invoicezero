import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CURRENCIES } from "../lib/currency";
import { aggregateByCurrency, filterInvoices, monthlyActivity } from "../lib/dashboard";
import { formatMoney } from "../lib/money";
import { useWorkspace } from "../store/workspace";
import { Button } from "../components/ui/button";
import { Field } from "../components/ui/field";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";

export function DashboardPage() {
  const invoices = useWorkspace((state) => state.invoices);
  const exportBackup = useWorkspace((state) => state.exportBackup);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [currency, setCurrency] = useState("all");

  const filtered = useMemo(
    () =>
      filterInvoices(invoices, {
        from: from || null,
        to: to || null,
        currency: currency as "all" | string,
      }),
    [invoices, from, to, currency],
  );
  const totals = aggregateByCurrency(filtered);
  const activity = monthlyActivity(filtered);
  const recent = filtered.slice(0, 6);
  const maxActivity = activity.reduce((max, item) => (item.invoicedMinor > max ? item.invoicedMinor : max), 1n);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Totals stay on this device and are never combined across currencies.
          </p>
        </div>
        <Button variant="secondary" onClick={exportBackup}>
          Backup workspace
        </Button>
      </div>

      <div className="grid gap-3 rounded-xl border border-border bg-surface p-4 md:grid-cols-3">
        <Field label="From">
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </Field>
        <Field label="To">
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </Field>
        <Field label="Currency">
          <Select
            ariaLabel="Dashboard currency"
            value={currency}
            onValueChange={setCurrency}
            options={[
              { value: "all", label: "All currencies" },
              ...CURRENCIES.map((item) => ({ value: item.code, label: item.code })),
            ]}
          />
        </Field>
      </div>

      {totals.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-8 text-sm text-muted-foreground">
          No invoices in this range. Create an invoice to see totals here.
        </div>
      ) : (
        totals.map((item) => (
          <section key={item.currency} className="rounded-xl border border-border bg-surface p-4">
            <h2 className="mb-3 text-sm font-semibold">{item.currency}</h2>
            <div className="grid gap-3 md:grid-cols-4">
              <Stat label="Total invoiced" value={formatMoney(item.invoicedMinor, item.currency)} />
              <Stat label="Total received" value={formatMoney(item.receivedMinor, item.currency)} />
              <Stat label="Outstanding" value={formatMoney(item.outstandingMinor, item.currency)} />
              <Stat
                label="Overdue"
                value={`${item.overdueCount} · ${formatMoney(item.overdueMinor, item.currency)}`}
              />
            </div>
          </section>
        ))
      )}

      <section className="rounded-xl border border-border bg-surface p-4">
        <h2 className="mb-4 text-sm font-semibold">Monthly invoice activity</h2>
        {activity.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activity yet.</p>
        ) : (
          <div className="flex h-44 items-end gap-3">
            {activity.map((item) => {
              const ratio = Number(item.invoicedMinor) / Number(maxActivity);
              const height = Math.max(12, Math.round(ratio * 140));
              return (
                <div key={`${item.month}-${item.currency}`} className="flex min-w-12 flex-1 flex-col items-center gap-2">
                  <div
                    className="w-full max-w-16 rounded-t bg-foreground"
                    style={{ height }}
                    title={`${item.month} ${item.currency}: ${formatMoney(item.invoicedMinor, item.currency)}`}
                  />
                  <span className="text-[10px] text-muted-foreground">
                    {item.month.slice(5)} {item.currency}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Recent invoices</h2>
          <Link to="/app/invoices" className="text-sm text-muted-foreground hover:text-foreground">
            View all
          </Link>
        </div>
        <div className="divide-y divide-border">
          {recent.map((invoice) => (
            <Link
              key={invoice.id}
              to={`/app/invoices/${invoice.id}`}
              className="flex items-center justify-between py-3 text-sm hover:bg-muted/40"
            >
              <span>
                {invoice.number} · {invoice.client.companyName || invoice.client.name || "Untitled client"}
              </span>
              <span className="text-muted-foreground">{invoice.currency}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted px-3 py-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  );
}
