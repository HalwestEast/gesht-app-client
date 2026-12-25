import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Check,
  Pencil,
  PlusIcon,
  SendHorizontal,
  Trash2,
  X,
} from 'lucide-react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Comment01Icon } from '@hugeicons/core-free-icons'
import { toast } from 'sonner'
import { AnimatedList } from '@/components/motion/AnimatedList'
import { Arrival } from '@/components/motion/Arrival'
import { SmoothHeight } from '@/components/motion/SmoothHeight'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Pattern } from '@/components/pop/Pattern'
import { Sticker } from '@/components/pop/Sticker'
import { PersonAvatar } from '@/components/trip-sections/PersonAvatar'

import {
  createTripCommentMutationOptions,
  deleteTripCommentMutationOptions,
  getTripCommentsQueryOptions,
  updateTripCommentMutationOptions,
} from '@/hooks/api/commentsQueryOptions'
import { getTripTheme } from '@/lib/palettes'
import { cn } from '@/lib/utils'

/*
 * The trip's comments as a chat: other people's messages are white bubbles
 * on the start side, your own are yellow bubbles on the end side.
 */

interface Props {
  tripId: number
  currentUserId: string
}

/** Where the placeholder bubbles sit and how long their text bar is */
const SKELETON_BUBBLES = [
  { own: false, width: 'w-44' },
  { own: true, width: 'w-36' },
  { own: false, width: 'w-56' },
]

/**
 * Shown while the comments load: bubbles in the same places as real ones
 * (others on the start side with an avatar, yours on the end side).
 */
function CommentsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-4">
      <p role="status" className="sr-only">
        Loading comments
      </p>
      {SKELETON_BUBBLES.map(({ own, width }, i) => (
        <div
          key={i}
          className={cn('flex items-start gap-2.5', own && 'justify-end')}
        >
          {!own && (
            <Skeleton className="size-8 shrink-0 rounded-full bg-ink/10 motion-reduce:animate-none" />
          )}
          <div
            className={cn(
              'max-w-[85%] space-y-2 rounded-2xl border border-ink/15 px-4 py-3',
              own ? 'rounded-se-sm bg-yellow-50' : 'rounded-ss-sm bg-white',
            )}
          >
            <Skeleton className="h-3 w-20 bg-ink/10 motion-reduce:animate-none" />
            <Skeleton
              className={cn(
                'h-3.5 max-w-full bg-ink/10 motion-reduce:animate-none',
                width,
              )}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

/** A short date and time in the reader's own language, e.g. "Dec 22, 7:21 PM". */
function formatCommentTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const CommentsSection = ({ tripId, currentUserId }: Props) => {
  const queryClient = useQueryClient()

  const { data: comments = [], isPending } = useQuery(
    getTripCommentsQueryOptions(tripId),
  )

  // The changes below return this, so each counts as pending until the list on
  // the page is up to date
  const refreshComments = () =>
    queryClient.invalidateQueries({ queryKey: ['trip-comments', tripId] })

  const createMutation = useMutation({
    ...createTripCommentMutationOptions(),
    onSuccess: refreshComments,
    onError: () => toast.error("Couldn't post the comment. Try again."),
  })

  const updateMutation = useMutation({
    ...updateTripCommentMutationOptions(),
    onSuccess: refreshComments,
    onError: () => toast.error("Couldn't save the comment. Try again."),
  })
  // An edit on its way to the server. We show its text already, or the old one
  // would come back for a moment.
  const sentEdit = updateMutation.isPending
    ? updateMutation.variables
    : undefined

  const deleteMutation = useMutation({
    ...deleteTripCommentMutationOptions(),
    onSuccess: refreshComments,
    onError: () => toast.error("Couldn't delete the comment. Try again."),
  })

  const [newComment, setNewComment] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editContent, setEditContent] = useState('')
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [showCommentBox, setShowCommentBox] = useState(false)

  // Same colour and pattern as the trip's card and header
  const { palette, pattern, patternScale } = getTripTheme(tripId)

  const closeCommentBox = () => {
    setNewComment('')
    setShowCommentBox(false)
  }

  const handleAddComment = () => {
    if (!newComment.trim()) return

    // The box stays open until the comment is posted. If that doesn't work, the
    // text is still there.
    createMutation.mutate(
      { tripId, content: newComment },
      { onSuccess: closeCommentBox },
    )
  }

  const handleStartEdit = (comment: any) => {
    setEditingId(comment.id)
    setEditContent(comment.content)
  }

  const handleSaveEdit = (id: number) => {
    if (!editContent.trim()) return

    updateMutation.mutate({
      commentId: id,
      content: editContent,
      tripId,
    })

    setEditingId(null)
    setEditContent('')
  }

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ commentId: id, tripId })
    setDeleteId(null)
  }

  const isEmpty = !isPending && comments.length === 0

  // The parts below each bring the space above them (pt-5), so it opens and
  // closes along with them
  return (
    <div>
      {/* Header: title, comment count and the "write a comment" button */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-black text-ink">Comments</h2>
          {comments.length > 0 && (
            <Sticker tilt="none">{comments.length}</Sticker>
          )}
        </div>
        {/* Hidden while you write. It keeps its place, so nothing moves. */}
        <Button
          variant="secondary"
          size="icon"
          aria-label="Add a comment"
          className={cn(
            'size-10 rounded-full transition-[background-color,box-shadow,translate,scale,opacity,visibility]',
            showCommentBox && 'invisible opacity-0 motion-safe:scale-75',
          )}
          onClick={() => setShowCommentBox(true)}
        >
          <PlusIcon className="size-5 motion-safe:group-hover/button:rotate-90" />
        </Button>
      </div>

      {/* Composer */}
      <SmoothHeight open={showCommentBox}>
        <div className="pt-5">
          <div className="rounded-2xl border border-ink/15 bg-yellow-50 p-3">
            <Textarea
              dir="auto"
              placeholder="Write a comment"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows={3}
              autoFocus
              disabled={createMutation.isPending}
            />
            <div className="mt-3 flex justify-end gap-2">
              <Button
                variant="outline"
                className="h-10"
                onClick={closeCommentBox}
                disabled={createMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                className="h-10"
                onClick={handleAddComment}
                disabled={!newComment.trim() || createMutation.isPending}
              >
                <SendHorizontal className="motion-safe:group-hover/button:translate-x-0.5" />
                Post
              </Button>
            </div>
          </div>
        </div>
      </SmoothHeight>

      {/* Placeholder bubbles while the comments load */}
      {isPending && (
        <div className="pt-5">
          <CommentsSkeleton />
        </div>
      )}

      {/* Empty state: a pale panel in the trip's colours. Not while your first
          comment is on its way. */}
      <SmoothHeight
        open={isEmpty && !showCommentBox && !createMutation.isPending}
      >
        <div className="pt-5">
          <div
            className={cn(
              'relative overflow-hidden rounded-2xl px-6 py-10 text-center',
              palette.tint,
            )}
          >
            <Pattern
              name={pattern}
              seed={tripId}
              scale={patternScale}
              className="text-ink/[0.07]"
            />
            <div className="relative flex flex-col items-center gap-1.5">
              <span className="mb-2 grid size-14 -rotate-3 place-items-center rounded-2xl border-2 border-ink bg-white text-ink shadow-pop-sm">
                <HugeiconsIcon icon={Comment01Icon} size={26} strokeWidth={2} />
              </span>
              <p className="text-base font-black text-ink">No comments yet</p>
              <Button
                variant="outline"
                className="mt-3 h-10"
                onClick={() => setShowCommentBox(true)}
              >
                Write a comment
              </Button>
            </div>
          </div>
        </div>
      </SmoothHeight>

      {/* The chat */}
      {!isPending && (
        <Arrival items="li">
          <AnimatedList className={cn('space-y-4', !isEmpty && 'pt-5')}>
            {comments.map((comment) => {
              const isOwn = comment.authorId === currentUserId
              const isEditing = editingId === comment.id
              const isDeleting =
                deleteMutation.isPending &&
                deleteMutation.variables.commentId === comment.id

              return (
                <li
                  key={comment.id}
                  className={cn(
                    'flex items-start gap-2.5',
                    isOwn && 'justify-end',
                  )}
                >
                  {/* Only other people's messages get an avatar */}
                  {!isOwn && (
                    <PersonAvatar
                      name={comment.author?.name}
                      image={comment.author?.image}
                      seed={comment.authorId}
                    />
                  )}

                  <div
                    className={cn(
                      'flex max-w-[85%] min-w-0 flex-col transition-opacity sm:max-w-[75%]',
                      isOwn && 'w-full items-end',
                      isDeleting && 'opacity-50',
                    )}
                  >
                    {/* The bubble. Its pointy corner faces the writer's side. */}
                    <div
                      className={cn(
                        'max-w-full rounded-2xl border border-ink/15 px-4 py-2.5',
                        isOwn
                          ? 'rounded-se-sm bg-yellow-100'
                          : 'rounded-ss-sm bg-white',
                        // It gets wider while you edit. (Browsers that don't
                        // know interpolate-size do that at once.)
                        '[interpolate-size:allow-keywords] motion-safe:transition-[width] motion-safe:duration-360',
                        isEditing ? 'w-full' : 'w-fit',
                      )}
                    >
                      <p className="flex flex-wrap items-baseline gap-x-2">
                        <span
                          dir="auto"
                          className="text-xs font-extrabold text-ink"
                        >
                          {comment.author?.name || 'Unknown'}
                        </span>
                        <time
                          dateTime={comment.createdAt}
                          className="text-[11px] font-semibold text-ink/60"
                        >
                          {formatCommentTime(comment.createdAt)}
                        </time>
                      </p>

                      <SmoothHeight>
                        {isEditing ? (
                          <div className="animate-in space-y-2 pt-2 duration-300 fade-in">
                            <Textarea
                              dir="auto"
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                              rows={3}
                            />
                            <div className="flex justify-end gap-2">
                              <Button
                                size="icon"
                                variant="outline"
                                aria-label="Cancel editing"
                                className="size-10 rounded-full"
                                onClick={() => {
                                  setEditingId(null)
                                  setEditContent('')
                                }}
                              >
                                <X />
                              </Button>
                              <Button
                                size="icon"
                                aria-label="Save comment"
                                className="size-10 rounded-full"
                                onClick={() => handleSaveEdit(comment.id)}
                                disabled={!editContent.trim()}
                              >
                                <Check />
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <p
                            dir="auto"
                            className="pt-0.5 text-sm whitespace-pre-wrap text-ink wrap-break-word"
                          >
                            {sentEdit?.commentId === comment.id
                              ? sentEdit.content
                              : comment.content}
                          </p>
                        )}
                      </SmoothHeight>
                    </div>

                    {/* Edit and delete, under your own messages */}
                    <SmoothHeight open={isOwn && !isEditing}>
                      <div className="flex gap-1 pt-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit comment"
                          className="size-10 rounded-full md:size-8"
                          onClick={() => handleStartEdit(comment)}
                        >
                          <Pencil className="size-4 motion-safe:group-hover/button:-rotate-12" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete comment"
                          className="size-10 rounded-full hover:bg-rose-100 hover:text-rose-700 md:size-8"
                          onClick={() => setDeleteId(comment.id)}
                        >
                          <Trash2 className="size-4 motion-safe:group-hover/button:rotate-6" />
                        </Button>
                      </div>
                    </SmoothHeight>
                  </div>
                </li>
              )
            })}
          </AnimatedList>
        </Arrival>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete comment?</AlertDialogTitle>
            <AlertDialogDescription>
              This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => deleteId && handleDelete(deleteId)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default CommentsSection
