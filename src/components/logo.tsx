/** Small animated dot used in the brand mark */
function BrandDot() {
  return (
    <span
      className="inline-block size-1.5 rounded-full bg-foreground mb-0.5 ml-0.5 animate-pulse"
      aria-hidden="true"
    />
  )
}

export default function Logo() {
  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <p className="text-3xl font-semibold tracking-tight">
        gesht
        <BrandDot />
      </p>
    </div>
  )
}
