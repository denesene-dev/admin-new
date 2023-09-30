import axios from "axios";
import { create } from "zustand";

const initialState = {
  binaryData: null,
  isDataAvailable: false,
  previewMode: {
    isEnabled: false,
    imageUrl: null,
  },
};

const useImageStore = create()((set, get) => ({
  ...initialState,

  setBinaryData: (data) =>
    set(() => ({
      binaryData: data,
      isDataAvailable: true,
      previewMode: initialState.previewMode,
    })),

  postImage: async (url) => {
    try {
      await axios.post(process.env.NEXT_PUBLIC_API_URL + url, get().binaryData);
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  },

  setPreviewMode: (imageUrl) =>
    set({ previewMode: { imageUrl, isEnabled: true } }),

  reset: () => {
    set(initialState);
  },
}));

export default useImageStore;