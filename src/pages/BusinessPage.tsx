import { useState } from "react";
import { CURRENCIES } from "../lib/currency";
import { emptyParty } from "../lib/defaults";
import { createId, nowIso } from "../lib/ids";
import { compressLogo } from "../lib/logo";
import { TEMPLATE_META } from "../lib/templates";
import { TEMPLATE_IDS, type TemplateId } from "../types/models";
import { useWorkspace } from "../store/workspace";
import { Button } from "../components/ui/button";
import { ConfirmDialog } from "../components/ui/confirm";
import { Field } from "../components/ui/field";
import { Input, Textarea } from "../components/ui/input";
import { Select } from "../components/ui/select";

export function BusinessPage() {
  const profiles = useWorkspace((state) => state.businessProfiles);
  const upsert = useWorkspace((state) => state.upsertBusinessProfile);
  const remove = useWorkspace((state) => state.removeBusinessProfile);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [draft, setDraft] = useState({
    id: "",
    name: "",
    business: emptyParty(),
    defaultCurrency: "USD",
    paymentInstructions: "",
    bankDetails: "",
    defaultTaxRate: "0",
    defaultTemplateId: "minimal" as TemplateId,
    defaultAccentColor: "#1f2937",
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Business profiles</h1>
        <p className="text-sm text-muted-foreground">Save company details once and reuse them on every invoice.</p>
      </div>
      <form
        className="grid gap-3 rounded-xl border border-border bg-surface p-4 md:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          const timestamp = nowIso();
          void upsert({
            id: draft.id || createId("biz"),
            name: draft.name || draft.business.businessName || "Business",
            business: draft.business,
            defaultCurrency: draft.defaultCurrency,
            paymentInstructions: draft.paymentInstructions,
            bankDetails: draft.bankDetails,
            defaultTaxRate: draft.defaultTaxRate,
            defaultTemplateId: draft.defaultTemplateId,
            defaultAccentColor: draft.defaultAccentColor,
            defaultFontId: "sans",
            defaultPaperSize: "a4",
            createdAt: timestamp,
            updatedAt: timestamp,
          });
          setDraft({
            id: "",
            name: "",
            business: emptyParty(),
            defaultCurrency: "USD",
            paymentInstructions: "",
            bankDetails: "",
            defaultTaxRate: "0",
            defaultTemplateId: "minimal" as TemplateId,
            defaultAccentColor: "#1f2937",
          });
        }}
      >
        <Field label="Profile name">
          <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        </Field>
        <Field label="Business name">
          <Input
            value={draft.business.businessName}
            onChange={(e) => setDraft({ ...draft, business: { ...draft.business, businessName: e.target.value } })}
            required
          />
        </Field>
        <Field label="Contact name">
          <Input
            value={draft.business.contactName}
            onChange={(e) => setDraft({ ...draft, business: { ...draft.business, contactName: e.target.value } })}
          />
        </Field>
        <Field label="Email">
          <Input
            type="email"
            value={draft.business.email}
            onChange={(e) => setDraft({ ...draft, business: { ...draft.business, email: e.target.value } })}
          />
        </Field>
        <Field label="Phone">
          <Input
            value={draft.business.phone}
            onChange={(e) => setDraft({ ...draft, business: { ...draft.business, phone: e.target.value } })}
          />
        </Field>
        <Field label="Website">
          <Input
            value={draft.business.website}
            onChange={(e) => setDraft({ ...draft, business: { ...draft.business, website: e.target.value } })}
          />
        </Field>
        <Field label="Tax registration number">
          <Input
            value={draft.business.taxId}
            onChange={(e) => setDraft({ ...draft, business: { ...draft.business, taxId: e.target.value } })}
          />
        </Field>
        <Field label="Default currency">
          <Select
            ariaLabel="Default currency"
            value={draft.defaultCurrency}
            onValueChange={(value) => setDraft({ ...draft, defaultCurrency: value })}
            options={CURRENCIES.map((item) => ({ value: item.code, label: item.code }))}
          />
        </Field>
        <Field label="Default tax %">
          <Input value={draft.defaultTaxRate} onChange={(e) => setDraft({ ...draft, defaultTaxRate: e.target.value })} />
        </Field>
        <Field label="Default template">
          <Select
            ariaLabel="Default template"
            value={draft.defaultTemplateId}
            onValueChange={(value) => setDraft({ ...draft, defaultTemplateId: value as typeof draft.defaultTemplateId })}
            options={TEMPLATE_IDS.map((id) => ({ value: id, label: TEMPLATE_META[id].name }))}
          />
        </Field>
        <div className="md:col-span-2">
          <Field label="Address">
            <Textarea
              value={draft.business.address}
              onChange={(e) => setDraft({ ...draft, business: { ...draft.business, address: e.target.value } })}
            />
          </Field>
        </div>
        <div className="md:col-span-2">
          <Field label="Payment instructions">
            <Textarea value={draft.paymentInstructions} onChange={(e) => setDraft({ ...draft, paymentInstructions: e.target.value })} />
          </Field>
        </div>
        <div className="md:col-span-2">
          <Field label="Bank details">
            <Textarea value={draft.bankDetails} onChange={(e) => setDraft({ ...draft, bankDetails: e.target.value })} />
          </Field>
        </div>
        <Field label="Logo">
          <Input
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              void compressLogo(file).then((logoDataUrl) => {
                setDraft({ ...draft, business: { ...draft.business, logoDataUrl } });
              });
            }}
          />
        </Field>
        <div className="flex items-end">
          <Button type="submit">{draft.id ? "Update profile" : "Save profile"}</Button>
        </div>
      </form>

      <div className="grid gap-3">
        {profiles.map((profile) => (
          <article key={profile.id} className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{profile.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {profile.business.businessName} · {profile.defaultCurrency} · {TEMPLATE_META[profile.defaultTemplateId].name}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setDraft({
                      id: profile.id,
                      name: profile.name,
                      business: profile.business,
                      defaultCurrency: profile.defaultCurrency,
                      paymentInstructions: profile.paymentInstructions,
                      bankDetails: profile.bankDetails,
                      defaultTaxRate: profile.defaultTaxRate,
                      defaultTemplateId: profile.defaultTemplateId,
                      defaultAccentColor: profile.defaultAccentColor,
                    })
                  }
                >
                  Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setPendingDelete(profile.id)}>
                  Delete
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete business profile?"
        description="Existing invoices keep the details already copied onto them."
        onConfirm={() => {
          if (pendingDelete) void remove(pendingDelete);
        }}
      />
    </div>
  );
}
