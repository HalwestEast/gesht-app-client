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
}: ResponsiveModalProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const isDesktop = useMediaQuery('(min-width: 768px)')

  const isOpen = open ?? internalOpen
  const setIsOpen = onOpenChange ?? setInternalOpen

  if (isDesktop) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent className={dialogClassName}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>

          {children}

          {actions && actions.length > 0 && (
            <DialogFooter className="gap-2">
              {actions.map((action) => (
                <Button
                  key={action.label}
                  variant={action.variant ?? 'default'}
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
      <DrawerContent className="flex flex-col max-h-[90dvh]">
        <DrawerHeader className="text-left">
          <DrawerTitle>{title}</DrawerTitle>
          {description && <DrawerDescription>{description}</DrawerDescription>}
        </DrawerHeader>

        <div className="px-4 overflow-y-auto flex-1">{children}</div>

        {actions && actions.length > 0 && (
          <DrawerFooter className="pt-2 flex-shrink-0">
            {actions.map((action) =>
              action.closes ? (
                <DrawerClose key={action.label} asChild>
                  <Button
                    variant={action.variant ?? 'default'}
                    onClick={action.onClick}
                  >
                    {action.label}
                  </Button>
                </DrawerClose>
              ) : (
                <Button
                  key={action.label}
                  variant={action.variant ?? 'default'}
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
