export const tripKeys = {
  all: ['trips'] as const,
  lists: () => [...tripKeys.all, 'list'] as const,
  list: () => [...tripKeys.lists()] as const,
  details: () => [...tripKeys.all, 'detail'] as const,
  detail: (id: string) => [...tripKeys.details(), id] as const,
  responsibilities: (id: string) =>
    [...tripKeys.detail(id), 'responsibilities'] as const,
}
