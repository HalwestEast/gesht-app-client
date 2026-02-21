import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Pencil, PlusIcon, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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

import {
  createTripCommentMutationOptions,
  deleteTripCommentMutationOptions,
  getTripCommentsQueryOptions,
  updateTripCommentMutationOptions,
} from '@/hooks/api/commentsQueryOptions'
import { HugeiconsIcon } from '@hugeicons/react'
import { Comment01Icon } from '@hugeicons/core-free-icons'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { MentionsInput, Mention } from 'react-mentions'

interface Props {
  tripId: number
  currentUserId: string
}

const CommentsSection = ({ tripId, currentUserId }: Props) => {
  const queryClient = useQueryClient()

  const { data: comments = [] } = useQuery(getTripCommentsQueryOptions(tripId))

  const createMutation = useMutation({
    ...createTripCommentMutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trip-comments', tripId] })
    },
  })

  const updateMutation = useMutation({
    ...updateTripCommentMutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trip-comments', tripId] })
    },
  })

  const deleteMutation = useMutation({
    ...deleteTripCommentMutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trip-comments', tripId] })
    },
  })

  const [newComment, setNewComment] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editContent, setEditContent] = useState('')
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [showCommentBox, setShowCommentBox] = useState(false)

  const handleAddComment = () => {
    if (!newComment.trim()) return

    createMutation.mutate({
      tripId,
      content: newComment,
    })

    setNewComment('')
    setShowCommentBox(false)
  }

  const users = [
    { id: '1', display: 'Alice' },
    { id: '2', display: 'Bob' },
    { id: '3', display: 'Charlie' },
  ]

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

  const getInitials = (name?: string) => {
    if (!name) return '?'

    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Add Comment */}
      {!showCommentBox ? (
        <div className="flex justify-between items-center text-2xl font-semibold">
          <h2>Comments</h2>
          <Button
            variant={'outline'}
            size={'icon'}
            className="rounded-full"
            onClick={() => setShowCommentBox(true)}
          >
            <PlusIcon />
          </Button>
        </div>
      ) : (
        <div className="border border-dashed p-4 rounded-lg">
          <Textarea
            placeholder="Write a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="mb-3"
            rows={3}
            autoFocus
          />
          <div className="flex gap-2">
            <Button
              onClick={handleAddComment}
              disabled={!newComment.trim() || createMutation.isPending}
            >
              Post Comment
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setNewComment('')
                setShowCommentBox(false)
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {!showCommentBox && comments.length === 0 && (
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <HugeiconsIcon icon={Comment01Icon} />
              </EmptyMedia>
              <EmptyTitle>No comments yet</EmptyTitle>
            </EmptyHeader>
          </Empty>
        )}
        {comments.map((comment) => (
          <div key={comment.id} className="border border-dashed p-6 rounded-lg">
            <div className="flex gap-4">
              <Avatar>
                <AvatarImage src={comment.author?.avatar} />
                <AvatarFallback>
                  {getInitials(comment.author?.name)}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-semibold">
                      {comment.author?.name || 'Unknown'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(comment.createdAt).toLocaleString()}
                    </p>
                  </div>

                  {comment.authorId === currentUserId &&
                    editingId !== comment.id && (
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleStartEdit(comment)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteId(comment.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                </div>

                {editingId === comment.id ? (
                  <div className="space-y-3">
                    <Textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <Button
                        size="icon"
                        variant={'outline'}
                        className="rounded-full"
                        onClick={() => handleSaveEdit(comment.id)}
                        disabled={!editContent.trim()}
                      >
                        <Check />
                      </Button>
                      <Button
                        size="icon"
                        variant={'outline'}
                        className="rounded-full"
                        onClick={() => {
                          setEditingId(null)
                          setEditContent('')
                        }}
                      >
                        <X />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-700">{comment.content}</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Comment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this comment? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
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
