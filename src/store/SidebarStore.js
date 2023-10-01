import { create } from "zustand";

const initialState = {
  filter: []
};

const useSidebarStore = create()((set, get) => ({
  ...initialState,

  toggle: (num) => {
    const { filter } = get();

    if (filter.includes(num)) {
        // Remove
        const removed = filter.filter(i => i !== num);
        set(() => ({ filter: removed }))
    } else {
        // Add
        const copyObject = structuredClone(filter);
        copyObject.push(num);
        set(() => ({ filter: copyObject }))
    }
  },

  reset: () => {
    set(initialState);
  },
}));

export default useSidebarStore;