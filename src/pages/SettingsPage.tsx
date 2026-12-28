import { useRef, useState } from "react";
import { CURRENCIES } from "../lib/currency";
import { DATE_FORMATS } from "../types/models";
import { useWorkspace } from "../store/workspace";
import { Button } from "../components/ui/button";
import { Field } from "../components/ui/field";
import { Input, Textarea } from "../components/ui/input";
import { Select } from "../components/ui/select";

export function SettingsPage() {
  const settings = useWorkspace((state) => state.settings);
  const persistSettings = useWorkspace((state) => state.persistSettings);
  const exportBackup = useWorkspace((state) => state.exportBackup);
  const importBackup = useWorkspace((state) => state.importBackup);
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<"merge" | "replace">("merge");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Invoice data lives only in this browser. Clearing site data can erase it. Export a backup regularly.
        </p>
      </div>

      <section className="grid gap-3 rounded-xl border border-border bg-surface p-4 md:grid-cols-2">
        <Field label="Invoice number prefix">
          <Input
            value={settings.invoicePrefix}
            onChange={(e) => void persistSettings({ invoicePrefix: e.target.value })}
          />
        </Field>
        <Field label="Next sequence">
          <Input
            type="number"
            min={1}
            value={settings.nextInvoiceSequence}
            onChange={(e) => void persistSettings({ nextInvoiceSequence: Number(e.target.value) || 1 })}
          />
        </Field>
        <Field label="Date format">
          <Select
            ariaLabel="Date format"
            value={settings.dateFormat}
            onValueChange={(value) => void persistSettings({ dateFormat: value as typeof settings.dateFormat })}
            options={DATE_FORMATS.map((item) => ({ value: item, label: item }))}
          />
        </Field>
        <Field label="Default currency">
          <Select
            ariaLabel="Default currency"
            value={settings.defaultCurrency}
            onValueChange={(value) => void persistSettings({ defaultCurrency: value })}
            options={CURRENCIES.map((item) => ({ value: item.code, label: `${item.code} · ${item.name}` }))}
          />
        </Field>
        <Field label="Theme">
          <Select
            ariaLabel="Theme"
            value={settings.theme}
            onValueChange={(value) => void persistSettings({ theme: value as typeof settings.theme })}
            options={[
              { value: "system", label: "System" },
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
          />
        </Field>
        <div className="md:col-span-2">
          <Field label="Default payment terms">
            <Input
              value={settings.defaultPaymentTerms}
              onChange={(e) => void persistSettings({ defaultPaymentTerms: e.target.value })}
            />
          </Field>
        </div>
        <div className="md:col-span-2">
          <Field label="Default terms and conditions">
            <Textarea
              value={settings.defaultTerms}
              onChange={(e) => void persistSettings({ defaultTerms: e.target.value })}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <h2 className="text-sm font-semibold">Add to Home Screen</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          On iPhone, open InvoiceZero in Safari, tap Share, then Add to Home Screen. The app opens
          full-screen and keeps working offline after the first load. Your invoices stay on this device.
        </p>
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <h2 className="text-sm font-semibold">Backup and restore</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Export includes invoices, business profiles, client profiles, and settings. Import validates the file before applying it.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button onClick={exportBackup}>Export JSON backup</Button>
          <Select
            ariaLabel="Import mode"
            value={mode}
            onValueChange={(value) => setMode(value as "merge" | "replace")}
            options={[
              { value: "merge", label: "Merge with current data" },
              { value: "replace", label: "Replace current data" },
            ]}
            className="w-full sm:w-56"
          />
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            Import JSON backup
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              void file.text().then((raw) =>
                importBackup(raw, mode)
                  .then(() => setMessage("Backup imported."))
                  .catch((error: unknown) =>
                    setMessage(error instanceof Error ? error.message : "Import failed."),
                  ),
              );
              event.target.value = "";
            }}
          />
        </div>
        {message ? <p className="mt-3 text-sm">{message}</p> : null}
      </section>
    </div>
  );
}
