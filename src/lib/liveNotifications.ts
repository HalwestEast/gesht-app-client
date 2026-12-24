import type { TripComment } from '@/hooks/api/commentsQueryOptions'
import type { Notification } from '@/types/notifications.types'
import { apiFetch } from '@/utils/apiClient'

/*
 * Live updates: a WebSocket to the API that delivers each new notification,
 * and each comment change on your trips, the moment it happens instead of on
 * the next page load.
 *
 * Connecting takes two steps (the API side is in gesht-app-api/src/realtime/):
 * 1. Ask the API for a ticket (POST /api/notifications/live-ticket). This goes
 *    through Vercel like every other request, so the login cookie is sent.
 * 2. Open the WebSocket at the `url` that comes back, with the ticket in the
 *    address. That url is on the API's own domain, where the browser doesn't
 *    send our cookie, so the ticket is how the API knows who we are. A ticket
 *    only lasts a minute, so every (re)connect asks for a new one.
 *
 * Connections drop now and then (the phone sleeps, Wi-Fi changes, a new API
 * version is deployed), so it reconnects by itself, waiting a bit longer
 * after each failed attempt.
 */

interface LiveTicket {
  /** null when the API runs without live notifications (e.g. the Node dev server) */
  url: string | null
  ticket: string
  expiresAt: number
}

interface LiveTicketResponse {
  success: boolean
  message: string
  data: LiveTicket
}

/** A comment was added, edited or deleted on one of your trips */
export type LiveCommentEvent =
  | { type: 'comment.created' | 'comment.updated'; data: TripComment }
  | { type: 'comment.deleted'; data: { id: number; tripId: number } }

export interface LiveNotificationHandlers {
  /** A notification was just created for the signed-in user */
  onNotification: (notification: Notification) => void
  /** Also called for your own changes, so your other tabs update too */
  onCommentEvent: (event: LiveCommentEvent) => void
  /**
   * Connected again after the connection had dropped. Anything created in
   * between was missed, so refetch what's on screen.
   */
  onReconnect: () => void
}

/** Send "ping" this often, so the connection isn't closed for being idle */
const PING_INTERVAL_MS = 30_000

/** After failed attempts wait 1s, 2s, 4s… but never longer than this */
const MAX_RETRY_DELAY_MS = 30_000

/**
 * Connects, and stays connected until you call the function it returns.
 */
export function connectLiveNotifications(
  handlers: LiveNotificationHandlers,
): () => void {
  let socket: WebSocket | undefined
  let pingTimer: ReturnType<typeof setInterval> | undefined
  let retryTimer: ReturnType<typeof setTimeout> | undefined
  let failedAttempts = 0
  let hasConnectedBefore = false
  let stopped = false

  function scheduleReconnect() {
    if (stopped) return
    const delay = Math.min(MAX_RETRY_DELAY_MS, 1000 * 2 ** failedAttempts)
    failedAttempts++
    retryTimer = setTimeout(() => void connect(), delay)
  }

  async function connect() {
    let ticket: LiveTicket
    try {
      const res = await apiFetch<LiveTicketResponse>(
        '/api/notifications/live-ticket',
        { method: 'POST' },
      )
      ticket = res.data
    } catch {
      scheduleReconnect()
      return
    }

    // `url` is null when the API has live notifications turned off. The
    // activity feed still works, it just isn't live, so don't keep trying.
    if (stopped || !ticket.url) return

    const ws = new WebSocket(
      `${ticket.url}?ticket=${encodeURIComponent(ticket.ticket)}`,
    )
    socket = ws

    ws.onopen = () => {
      failedAttempts = 0
      if (hasConnectedBefore) handlers.onReconnect()
      hasConnectedBefore = true
      pingTimer = setInterval(() => ws.send('ping'), PING_INTERVAL_MS)
    }

    ws.onmessage = (event: MessageEvent<string>) => {
      // The API answers each "ping" with "pong"; nothing to do with it
      if (event.data === 'pong') return

      let message: { type?: unknown; data?: unknown }
      try {
        message = JSON.parse(event.data)
      } catch {
        return
      }

      // Other message types may be added later; ignore the ones we don't know
      switch (message.type) {
        case 'notification.created':
          handlers.onNotification(message.data as Notification)
          break
        case 'comment.created':
        case 'comment.updated':
        case 'comment.deleted':
          handlers.onCommentEvent(message as LiveCommentEvent)
          break
      }
    }

    // Also fires after an error, so this is the one place that reconnects
    ws.onclose = () => {
      clearInterval(pingTimer)
      scheduleReconnect()
    }
  }

  void connect()

  return () => {
    stopped = true
    clearTimeout(retryTimer)
    clearInterval(pingTimer)
    socket?.close()
  }
}
