import { useState } from "react";
import { Link } from "react-router-dom";
import { createId, nowIso } from "../lib/ids";
import { useWorkspace } from "../store/workspace";
import { Button } from "../components/ui/button";
import { ConfirmDialog } from "../components/ui/confirm";
import { Field } from "../components/ui/field";
import { Input, Textarea } from "../components/ui/input";

export function ClientsPage() {
  const profiles = useWorkspace((state) => state.clientProfiles);
  const invoices = useWorkspace((state) => state.invoices);
  const upsert = useWorkspace((state) => state.upsertClientProfile);
  const remove = useWorkspace((state) => state.removeClientProfile);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [draft, setDraft] = useState({
    id: "",
    name: "",
    companyName: "",
    email: "",
    billingAddress: "",
    defaultPaymentTerms: "Due within 14 days",
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Clients</h1>
        <p className="text-sm text-muted-foreground">Reusable client profiles stored on this device.</p>
      </div>
      <form
        className="grid gap-3 rounded-xl border border-border bg-surface p-4 md:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          const timestamp = nowIso();
          void upsert({
            id: draft.id || createId("cli"),
            client: {
              name: draft.name,
              companyName: draft.companyName,
              email: draft.email,
              billingAddress: draft.billingAddress,
            },
            defaultPaymentTerms: draft.defaultPaymentTerms,
            createdAt: timestamp,
            updatedAt: timestamp,
          });
          setDraft({
            id: "",
            name: "",
            companyName: "",
            email: "",
            billingAddress: "",
            defaultPaymentTerms: "Due within 14 days",
          });
        }}
      >
        <Field label="Client name">
          <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} required />
        </Field>
        <Field label="Company name">
          <Input value={draft.companyName} onChange={(e) => setDraft({ ...draft, companyName: e.target.value })} />
        </Field>
        <Field label="Email">
          <Input type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
        </Field>
        <Field label="Default payment terms">
          <Input value={draft.defaultPaymentTerms} onChange={(e) => setDraft({ ...draft, defaultPaymentTerms: e.target.value })} />
        </Field>
        <div className="md:col-span-2">
          <Field label="Billing address">
            <Textarea value={draft.billingAddress} onChange={(e) => setDraft({ ...draft, billingAddress: e.target.value })} />
          </Field>
        </div>
        <div>
          <Button type="submit">{draft.id ? "Update client" : "Save client"}</Button>
        </div>
      </form>

      <div className="grid gap-3">
        {profiles.map((profile) => {
          const previous = invoices.filter((invoice) => invoice.clientProfileId === profile.id || invoice.client.email === profile.client.email);
          return (
            <article key={profile.id} className="rounded-xl border border-border bg-surface p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{profile.client.companyName || profile.client.name}</h2>
                  <p className="text-sm text-muted-foreground">{profile.client.name} · {profile.client.email}</p>
                  <p className="mt-2 whitespace-pre-line text-sm">{profile.client.billingAddress}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setDraft({
                        id: profile.id,
                        name: profile.client.name,
                        companyName: profile.client.companyName,
                        email: profile.client.email,
                        billingAddress: profile.client.billingAddress,
                        defaultPaymentTerms: profile.defaultPaymentTerms,
                      })
                    }
                  >
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setPendingDelete(profile.id)}>
                    Delete
                  </Button>
                </div>
              </div>
              {previous.length > 0 ? (
                <div className="mt-3 text-sm">
                  <div className="text-xs text-muted-foreground">Previous invoices</div>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {previous.map((invoice) => (
                      <Link key={invoice.id} to={`/app/invoices/${invoice.id}`} className="underline">
                        {invoice.number}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </article>
          );
        })}
        {profiles.length === 0 ? (
          <p className="text-sm text-muted-foreground">No client profiles yet.</p>
        ) : null}
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete client profile?"
        description="Invoices already created from this client stay in your workspace."
        onConfirm={() => {
          if (pendingDelete) void remove(pendingDelete);
        }}
      />
    </div>
  );
}
