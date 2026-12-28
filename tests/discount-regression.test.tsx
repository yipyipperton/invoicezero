import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { InvoiceEditor } from "../src/components/editor/InvoiceEditor";
import { InvoicePreview } from "../src/preview/InvoicePreview";
import { useEditor } from "../src/store/editor";
import { invoiceFixture } from "./helpers";

afterEach(cleanup);

function EditorWithPreview() {
  const invoice = useEditor((state) => state.invoice);
  return (
    <>
      <section aria-label="Editor"><InvoiceEditor /></section>
      <section aria-label="Preview">
        {invoice && <InvoicePreview invoice={invoice} dateFormat="D MMM YYYY" />}
      </section>
    </>
  );
}

describe("discount rounding in the editor", () => {
  it("keeps preview and editor totals unchanged when a free line moves", () => {
    const invoice = invoiceFixture({
      currency: "CAD",
      templateId: "studio",
      discountType: "fixed",
      discountValue: "0.05",
      lineItems: [
        ...Array.from({ length: 6 }, (_, index) => ({
          id: `paid-${index}`, description: `Sample ${index + 1}`,
          quantity: "1", unitPrice: "10.01", taxRate: "0",
        })),
        { id: "free", description: "Free sample", quantity: "1", unitPrice: "0", taxRate: "13" },
      ],
    });
    useEditor.getState().load(invoice);
    render(<EditorWithPreview />);
    const editor = within(screen.getByRole("region", { name: "Editor" }));
    const preview = within(screen.getByRole("region", { name: "Preview" }));
    const verify = () => {
      expect(editor.getByText("Total", { exact: true }).parentElement?.textContent).toBe("Total$60.01");
      expect(editor.getByText("Tax", { exact: true }).parentElement?.textContent).toBe("Tax$0.00");
      expect(preview.getAllByText("$60.01", { exact: true }).length).toBeGreaterThan(0);
      expect(preview.queryByText("$60.00", { exact: true })).not.toBeInTheDocument();
    };
    verify();
    for (let index = 6; index > 0; index--) {
      fireEvent.click(editor.getAllByRole("button", { name: "Move item up" })[index]);
      verify();
    }
    expect(useEditor.getState().invoice?.lineItems[0].id).toBe("free");
  });
});
