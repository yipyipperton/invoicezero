import { create } from "zustand";

interface UiState {
  previewMode: boolean;
  mobilePane: "edit" | "preview";
  shortcutsOpen: boolean;
  setPreviewMode: (value: boolean) => void;
  setMobilePane: (pane: "edit" | "preview") => void;
  setShortcutsOpen: (value: boolean) => void;
}

export const useUi = create<UiState>((set) => ({
  previewMode: false,
  mobilePane: "edit",
  shortcutsOpen: false,
  setPreviewMode: (previewMode) => set({ previewMode }),
  setMobilePane: (mobilePane) => set({ mobilePane }),
  setShortcutsOpen: (shortcutsOpen) => set({ shortcutsOpen }),
}));
