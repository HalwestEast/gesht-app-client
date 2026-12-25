import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

interface ResponsiveModalAction {
  label: string
  onClick?: () => void
  variant?:
    | 'default'
    | 'destructive'
    | 'outline'
    | 'secondary'
    | 'ghost'
    | 'link'
  asChild?: boolean
  disabled?: boolean
  /** Whether this button closes the modal (adds DrawerClose wrapper on mobile) */
  closes?: boolean
}

interface ResponsiveModalProps {
  /** The trigger element */
  trigger?: React.ReactNode
  /** Modal title */
  title: string
  /** Optional description shown below the title */
  description?: string
  /** The main content body */
  children: React.ReactNode
  /** Action buttons rendered in the footer */
  actions?: Array<ResponsiveModalAction>
  /** Controlled open state */
  open?: boolean
  /** Controlled open state handler */
  onOpenChange?: (open: boolean) => void
  /** Max width class for the dialog (desktop). Default: "sm:max-w-[425px]" */
  dialogClassName?: string
  /**
   * Optional decoration along the top edge, e.g. <TripStrip tripId={1} />
   * for a band in a trip's colours
   */
  banner?: React.ReactNode
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ResponsiveModal({
  trigger,
  title,
  description,
  children,
  actions,
  open,
  onOpenChange,
  dialogClassName = 'sm:max-w-[425px]',
  banner,
}: ResponsiveModalProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const isDesktop = useMediaQuery('(min-width: 768px)')

  // Without a description, screen readers have to be told there is none
  const describedBy = description ? {} : { 'aria-describedby': undefined }

  const isOpen = open ?? internalOpen
  const setIsOpen = onOpenChange ?? setInternalOpen

  if (isDesktop) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent
          {...describedBy}
          className={cn(
            // Scroll inside the dialog when it is taller than the screen
            'max-h-[calc(100dvh-2rem)] overflow-y-auto',
            // Leave room for the banner along the top edge
            banner && 'pt-9',
            dialogClassName,
          )}
        >
          {banner}
          <DialogHeader>
            <DialogTitle className="text-2xl font-black text-ink">
              {title}
            </DialogTitle>
            {description && (
              <DialogDescription className="text-ink/70">
                {description}
              </DialogDescription>
            )}
          </DialogHeader>

          {children}

          {actions && actions.length > 0 && (
            <DialogFooter className="gap-2">
              {actions.map((action, index) => (
                <Button
                  // Not the label: that changes while it saves
                  key={index}
                  variant={action.variant ?? 'default'}
                  className="h-10 min-w-28"
                  disabled={action.disabled}
                  onClick={() => {
                    action.onClick?.()
                    if (action.closes) setIsOpen(false)
                  }}
                >
                  {action.label}
                </Button>
              ))}
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
      {/* overflow-hidden keeps the banner inside the rounded top corners */}
      <DrawerContent
        {...describedBy}
        className="flex max-h-[90dvh] flex-col overflow-hidden"
      >
        {banner}
        <DrawerHeader>
          <DrawerTitle className="text-2xl font-black text-ink">
            {title}
          </DrawerTitle>
          {description && (
            <DrawerDescription className="text-ink/70">
              {description}
            </DrawerDescription>
          )}
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-4 pb-2">{children}</div>

        {actions && actions.length > 0 && (
          // A soft line separates the buttons from the scrolling form above
          <DrawerFooter className="shrink-0 border-t-2 border-ink/10 pt-3">
            {actions.map((action, index) =>
              action.closes ? (
                <DrawerClose key={index} asChild>
                  <Button
                    variant={action.variant ?? 'default'}
                    className="h-11"
                    disabled={action.disabled}
                    onClick={action.onClick}
                  >
                    {action.label}
                  </Button>
                </DrawerClose>
              ) : (
                <Button
                  key={index}
                  variant={action.variant ?? 'default'}
                  className="h-11"
                  disabled={action.disabled}
                  onClick={action.onClick}
                >
                  {action.label}
                </Button>
              ),
            )}
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  )
}

// ─── Usage Examples ───────────────────────────────────────────────────────────

/**
 * EXAMPLE 1 — Uncontrolled with trigger
 *
 * <ResponsiveModal
 *   trigger={<Button variant="outline">Edit Profile</Button>}
 *   title="Edit Profile"
 *   description="Make changes to your profile here."
 *   actions={[
 *     { label: "Cancel", variant: "outline", closes: true },
 *     { label: "Save changes", onClick: handleSave },
 *   ]}
 * >
 *   <ProfileForm />
 * </ResponsiveModal>
 */

/**
 * EXAMPLE 2 — Controlled (no trigger, driven by external state)
 *
 * const [open, setOpen] = useState(false)
 *
 * <ResponsiveModal
 *   open={open}
 *   onOpenChange={setOpen}
 *   title="Confirm deletion"
 *   description="This action cannot be undone."
 *   actions={[
 *     { label: "Cancel", variant: "outline", closes: true },
 *     { label: "Delete", variant: "destructive", onClick: handleDelete, closes: true },
 *   ]}
 * >
 *   <p>Are you sure you want to delete this item?</p>
 * </ResponsiveModal>
 */

/**
 * EXAMPLE 3 — Custom dialog width
 *
 * <ResponsiveModal
 *   trigger={<Button>Open large modal</Button>}
 *   title="Detailed Settings"
 *   dialogClassName="sm:max-w-[700px]"
 *   actions={[{ label: "Done", closes: true }]}
 * >
 *   <SettingsPanel />
 * </ResponsiveModal>
 */
