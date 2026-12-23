import { cn } from '@/lib/utils'

/** Small animated dot used in the brand mark */
function BrandDot() {
  return (
    <span
      className="inline-block size-1.5 rounded-full bg-foreground mb-0.5 ml-0.5 animate-pulse"
      aria-hidden="true"
    />
  )
}

/** `className` lets a caller change the text size, e.g. `text-2xl` in the desktop nav. */
export default function Logo({ className }: { className?: string }) {
  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <p className={cn('text-3xl font-semibold tracking-tight', className)}>
        gesht
        <BrandDot />
      </p>
    </div>
  )
}
