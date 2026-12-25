import {
  Calculator01Icon,
  Camera01Icon,
  Car01Icon,
  ChefHatIcon,
  HelpCircleIcon,
  Home01Icon,
  MapsCircle01Icon,
  MessageMultiple01Icon,
  Money02Icon,
  NoteIcon,
  ShoppingCart01Icon,
  SpoonAndForkIcon,
  TicketIcon,
  UserStar01Icon,
} from '@hugeicons/core-free-icons'
import type { ResponsibilityType } from '@/hooks/api/Useresponsibilities'

export interface ResponsibilityConfig {
  label: string
  icon: any
  group: string
  color: string
}

export const RESPONSIBILITY_CONFIG: Record<
  ResponsibilityType,
  ResponsibilityConfig
> = {
  // Getting There
  driver: {
    label: 'Driver',
    icon: Car01Icon,
    group: 'Getting There',
    color: 'text-blue-500',
  },
  navigator: {
    label: 'Navigator',
    icon: MapsCircle01Icon,
    group: 'Getting There',
    color: 'text-blue-400',
  },

  // Stay & Food
  housing: {
    label: 'Housing',
    icon: Home01Icon,
    group: 'Stay & Food',
    color: 'text-orange-500',
  },
  meal_planner: {
    label: 'Meal Planner',
    icon: SpoonAndForkIcon,
    group: 'Stay & Food',
    color: 'text-orange-400',
  },
  cooking: {
    label: 'Cooking',
    icon: ChefHatIcon,
    group: 'Stay & Food',
    color: 'text-amber-500',
  },
  groceries: {
    label: 'Groceries',
    icon: ShoppingCart01Icon,
    group: 'Stay & Food',
    color: 'text-amber-400',
  },

  // Money
  budget_tracker: {
    label: 'Budget Tracker',
    icon: Money02Icon,
    group: 'Money',
    color: 'text-emerald-500',
  },
  expense_splitter: {
    label: 'Expense Splitter',
    icon: Calculator01Icon,
    group: 'Money',
    color: 'text-emerald-400',
  },

  // Planning
  trip_organizer: {
    label: 'Trip Organizer',
    icon: UserStar01Icon,
    group: 'Planning',
    color: 'text-violet-500',
  },
  itinerary_planner: {
    label: 'Itinerary Planner',
    icon: NoteIcon,
    group: 'Planning',
    color: 'text-violet-400',
  },
  activity_booker: {
    label: 'Activity Booker',
    icon: TicketIcon,
    group: 'Planning',
    color: 'text-purple-400',
  },

  // On the day
  photographer: {
    label: 'Photographer',
    icon: Camera01Icon,
    group: 'On the Day',
    color: 'text-pink-500',
  },
  group_communicator: {
    label: 'Group Chat',
    icon: MessageMultiple01Icon,
    group: 'On the Day',
    color: 'text-pink-400',
  },

  other: {
    label: 'Other',
    icon: HelpCircleIcon,
    group: 'Other',
    color: 'text-zinc-400',
  },
}

export const RESPONSIBILITY_GROUPS = [
  'Getting There',
  'Stay & Food',
  'Money',
  'Planning',
  'On the Day',
  'Other',
]

/** All roles, in the order of the groups */
export const RESPONSIBILITY_TYPES = Object.keys(
  RESPONSIBILITY_CONFIG,
) as Array<ResponsibilityType>

export function getResponsibilitiesByGroup() {
  return RESPONSIBILITY_GROUPS.map((group) => ({
    group,
    types: RESPONSIBILITY_TYPES.filter(
      (type) => RESPONSIBILITY_CONFIG[type].group === group,
    ),
  }))
}
