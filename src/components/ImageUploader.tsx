import { useState } from 'react'
import { useUploadThing } from '@/utils/uploadthing'

export default function ImageUploader() {
  const [imageUrl, setImageUrl] = useState<string | null>(null)

  const { startUpload, isUploading } = useUploadThing('imageUploader', {
    onClientUploadComplete: (res) => {
      console.log('Files: ', res)
      setImageUrl(res?.[0]?.url)
    },
    onUploadError: (error) => {
      alert(`ERROR! ${error.message}`)
    },
  })

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    await startUpload(files)
  }

  return (
    <div>
      <input type="file" accept="image/*" onChange={handleFileChange} />

      {isUploading && <p>Uploading...</p>}

      {imageUrl && (
        <img
          src={imageUrl}
          alt="Uploaded"
          style={{ width: 300, marginTop: 10 }}
        />
      )}
    </div>
  )
}
