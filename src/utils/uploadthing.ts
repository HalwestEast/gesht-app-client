import { generateReactHelpers } from '@uploadthing/react'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
export const { useUploadThing } = generateReactHelpers<any>({
  url: `${API_BASE_URL}/api/uploadthing`,
})
