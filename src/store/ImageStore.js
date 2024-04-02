import axios from 'axios'
import { create } from 'zustand'

const initialState = {
  base64url: null,
  binaryData: null,
  isDataAvailable: false,
  previewMode: {
    isEnabled: false,
    imageUrl: null
  }
}

const useImageStore = create()((set, get) => ({
  ...initialState,

  setBinaryData: (data) =>
    set(() => ({
      binaryData: data,
      isDataAvailable: true,
      previewMode: initialState.previewMode
    })),

  postImage: async (url, base = process.env.NEXT_PUBLIC_API_URL) => {
    try {
      const { data } = await axios.post(base + url, get().binaryData)
      return data
    } catch (error) {
      console.error(error)
      return false
    }
  },

  setBase64URL: (url) => set({ base64url: url }),

  setPreviewMode: (imageUrl) =>
    set({ previewMode: { imageUrl, isEnabled: true } }),

  reset: () => {
    set(initialState)
  }
}))

export default useImageStore
