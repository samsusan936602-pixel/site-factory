import { create } from 'zustand';

interface UIState {
  cartOpen: boolean;
  setCart: (open: boolean) => void;
}

export const useUI = create<UIState>((set) => ({
  cartOpen: false,
  setCart: (cartOpen) => set({ cartOpen }),
}));
