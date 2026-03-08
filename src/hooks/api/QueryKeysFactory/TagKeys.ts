export const tagKeys = {
  all: ['tags'] as const,
  tripTags: (tripId: string) => [...tagKeys.all, 'trip', tripId] as const,
}
