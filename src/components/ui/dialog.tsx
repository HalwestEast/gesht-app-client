import * as React from "react"
import { XIcon } from "lucide-react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { Frozen } from "@/components/motion/Frozen"
import {
  ModalOpenContext,
  useModalMotion,
  useModalState,
  useReturnFocus,
} from "@/components/motion/modal"
import { usePresence } from "@/hooks/usePresence"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

function Dialog({
  open: openProp,
  defaultOpen,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  const { open, setOpen } = useModalState({
    open: openProp,
    defaultOpen,
    onOpenChange,
  })

  return (
    <ModalOpenContext value={open}>
      <DialogPrimitive.Root
        data-slot="dialog"
        open={open}
        onOpenChange={setOpen}
        {...props}
      />
    </ModalOpenContext>
  )
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/50",
        className
      )}
      {...props}
    />
  )
}

type DialogContentProps = React.ComponentProps<
  typeof DialogPrimitive.Content
> & {
  showCloseButton?: boolean
}

function DialogContent(props: DialogContentProps) {
  const open = React.use(ModalOpenContext)
  const { present, onExited } = usePresence(open)

  if (!present) return null

  return (
    <DialogPortal forceMount>
      <DialogPanel open={open} onExited={onExited} {...props} />
    </DialogPortal>
  )
}

/** The dimmed page and the panel. Its own component, so it mounts with the portal and can animate (see useModalMotion). */
function DialogPanel({
  open,
  onExited,
  ref,
  className,
  children,
  showCloseButton = true,
  onCloseAutoFocus,
  ...props
}: DialogContentProps & { open: boolean; onExited: () => void }) {
  const { overlayRef, panelRef } = useModalMotion(open, onExited)
  const returnFocus = useReturnFocus(onCloseAutoFocus)
  // The portal passes a ref of its own, so there are two for the same element
  React.useImperativeHandle(ref, () => panelRef.current as HTMLDivElement)

  return (
    <>
      <DialogOverlay ref={overlayRef} forceMount />
      <DialogPrimitive.Content
        ref={panelRef}
        forceMount
        data-slot="dialog-content"
        onCloseAutoFocus={returnFocus}
        // On its way out it takes no more clicks or key presses, so pressing a
        // button twice can't do its work twice
        inert={!open}
        // Centred with margins, not transforms: those belong to the animation
        className={cn(
          "bg-background fixed inset-0 z-50 m-auto grid h-fit w-full max-w-[calc(100%-2rem)] gap-4 rounded-3xl border-2 border-ink p-6 shadow-pop-lg outline-none sm:max-w-lg",
          className
        )}
        {...props}
      >
        <Frozen when={!open}>{children}</Frozen>
        {showCloseButton && (
          <DialogPrimitive.Close asChild>
            <Button
              data-slot="dialog-close"
              variant="outline"
              size="icon-sm"
              className="absolute top-5 right-5 rounded-full"
            >
              <XIcon
                strokeWidth={3}
                className="motion-safe:group-hover/button:rotate-90"
              />
              <span className="sr-only">Close</span>
            </Button>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant="outline">Close</Button>
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-2xl leading-tight font-black text-ink", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-ink/70 text-sm", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
