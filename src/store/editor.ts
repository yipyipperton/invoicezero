import { create } from "zustand";
import type { Invoice } from "../types/models";
import { nowIso } from "../lib/ids";

const HISTORY_LIMIT = 80;
const COALESCE_MS = 500;

interface EditorState {
  invoice: Invoice | null;
  past: Invoice[];
  future: Invoice[];
  lastChangeAt: number;
  dirty: boolean;
  load: (invoice: Invoice) => void;
  patch: (updater: (invoice: Invoice) => Invoice, coalesce?: boolean) => void;
  replace: (invoice: Invoice, recordHistory?: boolean) => void;
  undo: () => void;
  redo: () => void;
  markClean: () => void;
}

function cloneInvoice(invoice: Invoice): Invoice {
  return structuredClone(invoice);
}

export const useEditor = create<EditorState>((set, get) => ({
  invoice: null,
  past: [],
  future: [],
  lastChangeAt: 0,
  dirty: false,

  load: (invoice) => {
    set({
      invoice: cloneInvoice(invoice),
      past: [],
      future: [],
      lastChangeAt: 0,
      dirty: false,
    });
  },

  patch: (updater, coalesce = true) => {
    const current = get().invoice;
    if (!current) {
      return;
    }
    const next = updater(cloneInvoice(current));
    next.updatedAt = nowIso();
    const now = Date.now();
    const shouldCoalesce = coalesce && now - get().lastChangeAt < COALESCE_MS && get().past.length > 0;
    set({
      invoice: next,
      past: shouldCoalesce ? get().past : [...get().past, cloneInvoice(current)].slice(-HISTORY_LIMIT),
      future: [],
      lastChangeAt: now,
      dirty: true,
    });
  },

  replace: (invoice, recordHistory = true) => {
    const current = get().invoice;
    set({
      invoice: cloneInvoice(invoice),
      past:
        recordHistory && current
          ? [...get().past, cloneInvoice(current)].slice(-HISTORY_LIMIT)
          : get().past,
      future: [],
      lastChangeAt: Date.now(),
      dirty: true,
    });
  },

  undo: () => {
    const { past, invoice, future } = get();
    if (!invoice || past.length === 0) {
      return;
    }
    const previous = past[past.length - 1];
    set({
      invoice: cloneInvoice(previous),
      past: past.slice(0, -1),
      future: [cloneInvoice(invoice), ...future].slice(0, HISTORY_LIMIT),
      dirty: true,
    });
  },

  redo: () => {
    const { past, invoice, future } = get();
    if (!invoice || future.length === 0) {
      return;
    }
    const next = future[0];
    set({
      invoice: cloneInvoice(next),
      past: [...past, cloneInvoice(invoice)].slice(-HISTORY_LIMIT),
      future: future.slice(1),
      dirty: true,
    });
  },

  markClean: () => set({ dirty: false }),
}));
