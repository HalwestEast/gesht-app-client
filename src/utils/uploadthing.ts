import { generateReactHelpers } from '@uploadthing/react'

export const { useUploadThing } = generateReactHelpers<any>({
  url: 'http://localhost:5000/api/uploadthing',
})
