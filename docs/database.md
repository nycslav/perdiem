# Database Design

This document defines the Phase 2 data architecture for Perdiem. It is a design
reference for future Supabase migrations; it is not itself an executable
migration. `specifications.md` is the product source of truth. When this document
and the application differ, update the implementation or revise the product
specification before changing the database contract.

## Design principles

- PostgreSQL in Supabase is the authoritative data store.
- `auth.users` owns authentication credentials. Public application tables never
  store passwords or password-reset data.
- Every user-owned record is protected by Row Level Security (RLS).
- Monetary values use `numeric(12,2)`, never floating-point types.
- Calendar-only values use `date`, times without a date use `time`, and actual
  moments use `timestamptz`. Recurring weekly schedule intervals use integer
  minute offsets so overnight blocks can end on the following weekday.
- Stored columns represent source facts or finalization snapshots. Balances,
  totals, percentages, time remaining, and analytics are derived.
- Fixed application choices use seeded reference tables or constrained text.
- Historical financial records are preserved. User-facing expense deletion is
  a soft delete so the corresponding activity entry can remain meaningful.
- Multi-record state changes are performed in database transactions exposed as
  narrowly scoped RPC functions.

## Naming and common defaults

| Kind | Convention |
|---|---|
| Primary key | `id uuid primary key default gen_random_uuid()` |
| User identity | `profile_id uuid` referencing `profiles.id` |
| Money | `numeric(12,2)` |
| Calendar date | suffix `_date` |
| Time without date | suffix `_time` |
| Timestamp | suffix `_at` |
| Creation timestamp | `created_at timestamptz not null default now()` |
| Update timestamp | `updated_at timestamptz not null default now()` maintained by a trigger |
| Weekday | `smallint`, where `0 = Sunday` through `6 = Saturday` |

All names use `snake_case`. Unless explicitly marked nullable, columns are
required.

## Relationship diagram

The Supabase-managed `auth.users` table is shown only to make ownership clear.
Reference tables are shared and read-only to authenticated clients.

```mermaid
erDiagram
    auth_users ||--|| profiles : owns
    profiles ||--|| preferences : has

    profiles ||--o{ budgets : creates
    budgets ||--o{ daily_budget_allocations : contains
    budgets ||--o{ budget_adjustments : receives
    budgets ||--o{ expenses : contains
    budgets ||--o{ activity_history : records
    budgets ||--o| savings : produces
    profiles ||--o{ expense_categories : owns
    expense_categories ||--o{ expenses : classifies
    expense_statuses ||--o{ expenses : assigns
    profiles ||--o{ activity_history : owns
    expenses o|--o{ activity_history : concerns

    profiles ||--o{ tasks : owns
    task_statuses ||--o{ tasks : assigns
    task_priorities ||--o{ tasks : prioritizes
    task_estimated_durations ||--o{ tasks : estimates
    task_efforts ||--o{ tasks : rates
    task_priorities ||--o{ preferences : defaults
    task_estimated_durations ||--o{ preferences : defaults
    task_efforts ||--o{ preferences : defaults
    profiles ||--o{ task_categories : owns
    task_categories o|--o{ tasks : groups
    tasks ||--o{ task_counted_weekdays : counts
    tasks ||--o{ task_excluded_dates : excludes
    tasks ||--o| task_recurrences : repeats_by
    task_recurrences ||--o{ task_recurrence_weekdays : selects
    tasks ||--o{ task_occurrences : generates
    task_statuses ||--o{ task_occurrences : assigns

    profiles ||--o| weekly_schedules : owns
    weekly_schedules ||--o{ schedule_days : describes
    weekly_schedules ||--o{ schedule_areas : groups
    weekly_schedules ||--o{ schedule_blocks : contains
    schedule_areas ||--o{ schedule_blocks : classifies

    profiles ||--o{ progress_trackers : owns
    tracker_types ||--o{ progress_trackers : types
    tracker_statuses ||--o{ progress_trackers : assigns
    progress_trackers ||--o{ tracker_counted_weekdays : counts
    progress_trackers ||--o{ tracker_excluded_dates : excludes
    progress_trackers ||--o{ milestones : contains
    milestone_statuses ||--o{ milestones : assigns
```

## Table definitions

### Identity and preferences

#### `profiles`

Public application profile corresponding one-to-one with a Supabase Auth user.

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK, FK → `auth.users.id` | No | No generated default; uses the Auth user ID |
| `username` | `text` | — | No | Editable display name; not a login identifier |
| `onboarding_completed_at` | `timestamptz` | — | Yes | Set only after onboarding succeeds |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

`username` must be non-blank. The specification does not require usernames to
be globally unique, so email remains the authentication identifier.

#### `preferences`

One settings row per profile. `profiles.onboarding_completed_at`, rather than the
mere presence of this row, determines whether first-time onboarding is complete.

| Column | Type | Key / reference | Nullable | Default / notes |
|---|---|---|---|---|
| `profile_id` | `uuid` | PK, FK → `profiles.id` | No | One-to-one ownership |
| `currency` | `text` | — | No | `'PHP'`; store an uppercase currency code |
| `week_starts_on` | `text` | — | No | `'monday'` |
| `theme` | `text` | — | No | `'system'` |
| `default_budget_period` | `text` | — | No | `'monthly'` |
| `default_priority_id` | `uuid` | FK → `task_priorities.id` | No | Seeded Medium ID |
| `default_estimated_duration_id` | `uuid` | FK → `task_estimated_durations.id` | No | Seeded Medium ID |
| `default_effort_id` | `uuid` | FK → `task_efforts.id` | No | Seeded Medium ID |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

Allowed values are `monday` through `sunday` for `week_starts_on`, `system` for
the currently specified theme, and `weekly` or `monthly` for
`default_budget_period`. The schema may add appearance themes later without
changing existing records.

### Budgets, expenses, activity, and savings

#### `budgets`

Represents both the current budget and Budget History. A finalized budget remains
in this table with immutable finalization snapshots.

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `profile_id` | `uuid` | FK → `profiles.id` | No | Budget owner |
| `period_type` | `text` | — | No | `weekly` or `monthly` |
| `original_budget` | `numeric(12,2)` | — | No | Amount allocated when the period began |
| `status` | `text` | — | No | `active`, `needs_review`, or `finalized` |
| `start_date` | `date` | — | No | Inclusive |
| `end_date` | `date` | — | No | Inclusive and materialized at creation |
| `finalized_at` | `timestamptz` | — | Yes | Set only for finalized periods |
| `final_balance` | `numeric(12,2)` | — | Yes | Snapshot; may be negative |
| `amount_saved` | `numeric(12,2)` | — | Yes | Finalization snapshot, otherwise null |
| `amount_carried_over` | `numeric(12,2)` | — | Yes | Finalization snapshot, otherwise null |
| `amount_over_budget` | `numeric(12,2)` | — | Yes | Non-negative finalization snapshot |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

`original_budget` must be non-negative and `end_date >= start_date`. There may
be at most one non-finalized (`active` or `needs_review`) budget per profile.
Computed values such as adjusted budget and actual balance are not stored.

#### `daily_budget_allocations`

Daily targets within a budget. Allocations do not spend or reserve money.

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `budget_id` | `uuid` | FK → `budgets.id` | No | Parent period |
| `allocation_date` | `date` | — | No | Must fall within the parent period |
| `amount` | `numeric(12,2)` | — | No | Strictly positive daily target |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

Only one allocation is allowed for each `(budget_id, allocation_date)` pair.

#### `budget_adjustments`

Records funds added to or removed from an active budget.

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `budget_id` | `uuid` | FK → `budgets.id` | No | Adjusted period |
| `adjustment_type` | `text` | — | No | `add` or `remove` |
| `amount` | `numeric(12,2)` | — | No | Strictly positive; direction comes from type |
| `adjustment_date` | `date` | — | No | User-selected effective date |
| `description` | `text` | — | Yes | Source, reason, or note |
| `created_at` | `timestamptz` | — | No | Actual record timestamp |

The effective date must fall within the budget period. Adjustments are immutable;
a correction creates a compensating adjustment so financial history is retained.

#### `expense_categories`

Contains both the predefined categories and user-created categories. The eight
predefined categories are copied for each new profile so every category remains
user-owned and simple to protect with RLS.

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `profile_id` | `uuid` | FK → `profiles.id` | No | Category owner |
| `title` | `text` | — | No | Non-blank display name |
| `is_default` | `boolean` | — | No | Default `false`; `true` for seeded categories |
| `removed_at` | `timestamptz` | — | Yes | Soft deletion timestamp |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

Active category names are unique per profile, case-insensitively. Seeded titles
are Food, Transportation, Shopping, Bills, Entertainment, Health, Education,
and Other.

#### `expense_statuses`

| Column | Type | Key | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Stable seeded ID |
| `code` | `text` | Unique | No | Machine-readable value |
| `title` | `text` | — | No | Display label |

Seed values: `planned` / Planned, `spent` / Spent, and `skipped` / Skipped.

#### `expenses`

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `budget_id` | `uuid` | FK → `budgets.id` | No | Associated budget period |
| `category_id` | `uuid` | FK → `expense_categories.id` | No | Must belong to the budget owner |
| `status_id` | `uuid` | FK → `expense_statuses.id` | No | Current status |
| `planned_amount` | `numeric(12,2)` | — | No | Strictly positive intended amount |
| `actual_amount` | `numeric(12,2)` | — | Yes | Required only when Spent |
| `expense_date` | `date` | — | No | Planned or actual calendar date |
| `description` | `text` | — | Yes | Optional note |
| `removed_at` | `timestamptz` | — | Yes | User-facing soft deletion |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

For Planned and Skipped expenses, `actual_amount` is null. For Spent expenses,
it is present and non-negative. An expense date must be inside its current budget
period. Moving an unresolved expense to the next period updates both its
`budget_id` and `expense_date` in one transaction.

#### `activity_history`

Append-only audit entries for the budget and expense activity types required by
the specification. Snapshot fields keep entries understandable if the related
expense is later changed or soft-deleted.

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `profile_id` | `uuid` | FK → `profiles.id` | No | Owner |
| `budget_id` | `uuid` | FK → `budgets.id` | No | Related period |
| `expense_id` | `uuid` | FK → `expenses.id` | Yes | Null when not expense-related |
| `activity_type` | `text` | — | No | One of the allowed activity codes below |
| `expense_category` | `text` | — | Yes | Category title snapshot |
| `planned_amount` | `numeric(12,2)` | — | Yes | Snapshot when applicable |
| `actual_amount` | `numeric(12,2)` | — | Yes | Snapshot when applicable |
| `description` | `text` | — | Yes | Note or event detail |
| `created_at` | `timestamptz` | — | No | Activity date/time |

Allowed activity codes are `expense_planned`, `expense_spent`,
`expense_skipped`, `expense_rescheduled`, `expense_edited`, `expense_deleted`,
`funds_added`, `funds_removed`, `balance_carried_over`, and
`balance_moved_to_savings`.

Clients may read this table but do not insert, update, or delete it directly.
Transactional database functions create entries alongside the corresponding
state change.

#### `savings`

Savings History entries created only when a budget is finalized with all or part
of its remaining balance moved to Savings.

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `budget_id` | `uuid` | FK → `budgets.id` | No | Source finalized budget; unique |
| `amount` | `numeric(12,2)` | — | No | Strictly positive amount saved |
| `created_at` | `timestamptz` | — | No | Date/time saved |

The total savings balance is the sum of these records. Savings are not included
in any active budget balance.

### Tasks

#### Task reference tables

Each table has `id uuid primary key`, a unique `code text`, and `title text`.
They are seeded and read-only to authenticated clients.

| Table | Seeded codes and labels |
|---|---|
| `task_statuses` | `pending` / Pending; `in_progress` / In Progress; `completed` / Completed; `skipped` / Skipped |
| `task_priorities` | `high` / High; `medium` / Medium; `low` / Low |
| `task_estimated_durations` | `small` / Small (`< 15 min`); `medium` / Medium (`15–60 min`); `large` / Large (`> 1 hour`) |
| `task_efforts` | `low` / Low; `medium` / Medium; `high` / High |

#### `task_categories`

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `profile_id` | `uuid` | FK → `profiles.id` | No | Owner |
| `title` | `text` | — | No | Non-blank category/list name |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

Category names are unique per profile, case-insensitively. Deleting a task
category sets the corresponding `tasks.category_id` to null.

#### `tasks`

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `profile_id` | `uuid` | FK → `profiles.id` | No | Owner |
| `title` | `text` | — | No | Non-blank title |
| `status_id` | `uuid` | FK → `task_statuses.id` | No | Current status |
| `priority_id` | `uuid` | FK → `task_priorities.id` | No | Priority |
| `estimated_duration_id` | `uuid` | FK → `task_estimated_durations.id` | No | Size estimate |
| `effort_id` | `uuid` | FK → `task_efforts.id` | No | Effort estimate |
| `category_id` | `uuid` | FK → `task_categories.id` | Yes | Optional category/list owned by the same profile |
| `due_date` | `date` | — | No | Due date |
| `due_time` | `time` | — | Yes | Optional due time |
| `description` | `text` | — | Yes | Optional details |
| `day_counting_mode` | `text` | — | No | `calendar` or `custom`; default `calendar` |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

#### `task_counted_weekdays`

Weekdays included when a task uses custom deadline counting.

| Column | Type | Key / reference | Nullable |
|---|---|---|---|
| `task_id` | `uuid` | Composite PK, FK → `tasks.id` | No |
| `weekday` | `smallint` | Composite PK | No |

#### `task_excluded_dates`

| Column | Type | Key / reference | Nullable |
|---|---|---|---|
| `task_id` | `uuid` | Composite PK, FK → `tasks.id` | No |
| `excluded_date` | `date` | Composite PK | No |

An excluded date matters only when it would otherwise be counted. Custom mode
must have at least one counted weekday.

#### `task_recurrences`

At most one recurrence definition belongs to a task.

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `task_id` | `uuid` | Unique FK → `tasks.id` | No | Parent template |
| `frequency` | `text` | — | No | `daily`, `weekly`, `monthly`, or `custom` |
| `interval_value` | `integer` | — | No | Positive; `1` means every period |
| `start_date` | `date` | — | No | First recurrence date |
| `end_date` | `date` | — | Yes | Implements “until date” |
| `occurrence_limit` | `integer` | — | Yes | Positive; implements “N occurrences” |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

`end_date` and `occurrence_limit` may both be null for an open-ended recurrence,
but they cannot both be set. “Every N days” is `daily` with an
`interval_value` greater than one. Selected weekdays are stored separately.

#### `task_recurrence_weekdays`

| Column | Type | Key / reference | Nullable |
|---|---|---|---|
| `recurrence_id` | `uuid` | Composite PK, FK → `task_recurrences.id` | No |
| `weekday` | `smallint` | Composite PK | No |

Weekly/custom selected-weekday recurrence must contain at least one row.

#### `task_occurrences`

Materialized instances let recurring tasks be completed or skipped independently.
Occurrence generation must be idempotent.

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `task_id` | `uuid` | FK → `tasks.id` | No | Parent task/template |
| `scheduled_date` | `date` | — | No | Occurrence date |
| `scheduled_time` | `time` | — | Yes | Copied from the task due time |
| `status_id` | `uuid` | FK → `task_statuses.id` | No | Per-occurrence status |
| `completed_at` | `timestamptz` | — | Yes | Set only when Completed |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

Only one occurrence is allowed per `(task_id, scheduled_date, scheduled_time)`;
use a null-safe unique index because `scheduled_time` is optional.

### Weekly schedule

The weekly schedule is one recurring, user-owned template. Its blocks describe
local weekday times rather than dated Calendar entries or task occurrences.
`preferences.week_starts_on` changes only the order in which weekdays are shown.
The common weekday convention applies here: `0 = Sunday` through `6 = Saturday`.

#### `weekly_schedules`

At most one row exists per profile. Create it when the user starts a schedule;
the absence of a row supports the empty state.

| Column | Type | Key / reference | Nullable | Default / notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `profile_id` | `uuid` | Unique FK to `profiles.id` | No | Schedule owner |
| `time_zone` | `text` | — | No | Valid IANA time zone for recurring local times |
| `visible_start_minute` | `smallint` | — | No | `240` (4:00 AM) |
| `visible_end_minute` | `smallint` | — | No | `1200` (8:00 PM) |
| `revision` | `bigint` | — | No | Starts at `0`; increments for each committed edit |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

The visible window is a display setting; changing it does not remove blocks
outside that window. It satisfies `0 <= visible_start_minute <
visible_end_minute <= 1440`, and both values are divisible by five. Schedule
times remain local wall-clock values; neither time zone changes nor daylight
saving transitions rewrite the stored weekday and minute values.

#### `schedule_days`

Optional descriptive context for a weekday. Missing rows have no day type or
primary focus; the seven weekday columns still render.

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `weekly_schedule_id` | `uuid` | Composite PK, FK to `weekly_schedules.id` | No | Parent schedule |
| `weekday` | `smallint` | Composite PK | No | `0` through `6` |
| `day_type` | `text` | — | Yes | Optional label such as on-campus, online, or no classes |
| `primary_focus` | `text` | — | Yes | Optional descriptive focus |

Non-null labels are trimmed and non-blank. They do not restrict where blocks
may be placed.

#### `schedule_areas`

User-defined areas supply tile colors and determine which blocks count toward
focus-time summaries. Routine activities can use an area excluded from those
summaries.

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `weekly_schedule_id` | `uuid` | FK to `weekly_schedules.id` | No | Parent schedule |
| `title` | `text` | — | No | Trimmed, non-blank area name |
| `color` | `text` | — | No | Hex color in `#RRGGBB` format |
| `include_in_focus_totals` | `boolean` | — | No | User-controlled; default `true` |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

Area names are unique within a schedule after trimming and case folding. A
unique `(weekly_schedule_id, id)` key supports the same-schedule composite
foreign key from blocks.

#### `schedule_blocks`

Each row is one tile in the diagram and one editable table row. The table view
and diagram read the same records; neither has separate persisted data.

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID; preserved on edits |
| `weekly_schedule_id` | `uuid` | FK to `weekly_schedules.id` | No | Parent schedule |
| `schedule_area_id` | `uuid` | Composite FK with `weekly_schedule_id` to `schedule_areas` | No | Area in the same schedule |
| `weekday` | `smallint` | — | No | Start weekday, `0` through `6` |
| `start_minute` | `smallint` | — | No | Minutes after start of `weekday` |
| `end_minute` | `smallint` | — | No | Minutes after start of `weekday`; can exceed `1440` |
| `title` | `text` | — | No | Trimmed, non-blank focus or activity title |
| `note` | `text` | — | Yes | Optional details |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

`start_minute` is a five-minute multiple from `0` through `1435`; `end_minute`
is a five-minute multiple greater than `start_minute` and no greater than
`start_minute + 1440`. Thus a block lasts at most 24 hours. For example,
8:00 PM to 4:00 AM the next day is `1200` to `1680`. A table end time earlier
than its start time is interpreted as the next day before saving. Empty
intervals have no row. Tile position and size are derived from these values.

### Progress trackers and milestones

#### Tracker reference tables

Each table has `id uuid primary key`, a unique `code text`, and `title text`.

| Table | Seeded codes and labels |
|---|---|
| `tracker_types` | `countdown` / Countdown; `date_range` / Date Range |
| `tracker_statuses` | `upcoming` / Upcoming; `in_progress` / In Progress; `completed` / Completed |
| `milestone_statuses` | `upcoming` / Upcoming; `reached` / Reached |

#### `progress_trackers`

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `profile_id` | `uuid` | FK → `profiles.id` | No | Owner |
| `title` | `text` | — | No | Non-blank title |
| `description` | `text` | — | Yes | Optional details |
| `tracker_type_id` | `uuid` | FK → `tracker_types.id` | No | Countdown or Date Range |
| `status_id` | `uuid` | FK → `tracker_statuses.id` | No | Synchronized status |
| `start_date` | `date` | — | No | Start date |
| `end_date` | `date` | — | No | Target/end date |
| `target_time` | `time` | — | Yes | Optional target time |
| `day_counting_mode` | `text` | — | No | `calendar` or `custom`; default `calendar` |
| `is_pinned` | `boolean` | — | No | Default `false` |
| `archived_at` | `timestamptz` | — | Yes | Set when archived |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

`end_date >= start_date`. The current date/time determines Upcoming, In
Progress, or Completed; `status_id` is synchronized by the tracker query/update
function and must not be accepted blindly from the client. Percentage completed
applies only to Date Range trackers and is derived rather than stored.

#### `tracker_counted_weekdays`

| Column | Type | Key / reference | Nullable |
|---|---|---|---|
| `progress_tracker_id` | `uuid` | Composite PK, FK → `progress_trackers.id` | No |
| `weekday` | `smallint` | Composite PK | No |

#### `tracker_excluded_dates`

| Column | Type | Key / reference | Nullable |
|---|---|---|---|
| `progress_tracker_id` | `uuid` | Composite PK, FK → `progress_trackers.id` | No |
| `excluded_date` | `date` | Composite PK | No |

Custom mode must have at least one counted weekday. Excluded dates must fall
between the tracker start and end dates.

#### `milestones`

| Column | Type | Key / reference | Nullable | Notes |
|---|---|---|---|---|
| `id` | `uuid` | PK | No | Generated UUID |
| `progress_tracker_id` | `uuid` | FK → `progress_trackers.id` | No | Parent tracker |
| `title` | `text` | — | No | Non-blank title |
| `description` | `text` | — | Yes | Optional details |
| `milestone_date` | `date` | — | No | Must be inside the tracker range |
| `milestone_time` | `time` | — | Yes | Optional time |
| `status_id` | `uuid` | FK → `milestone_statuses.id` | No | Synchronized Upcoming/Reached status |
| `created_at` | `timestamptz` | — | No | Defaults to `now()` |
| `updated_at` | `timestamptz` | — | No | Maintained automatically |

Milestone status is determined from its date/time and synchronized by database
query/update logic. Time remaining and “next milestone” are derived.

## Derived calculations

Only non-soft-deleted expenses participate in these formulas.

```text
funds_added = sum(adjustment.amount where adjustment_type = 'add')
funds_removed = sum(adjustment.amount where adjustment_type = 'remove')

adjusted_budget = original_budget + funds_added - funds_removed

amount_spent = sum(expense.actual_amount where status = 'spent')
actual_balance = adjusted_budget - amount_spent

planned_expenses = sum(expense.planned_amount where status = 'planned')
available_after_plans = actual_balance - planned_expenses

daily_planned = sum(planned_amount for Planned expenses on the selected date)
daily_spent = sum(actual_amount for Spent expenses on the selected date)
remaining_daily_budget = daily_allocation - daily_spent

final_balance = adjusted_budget - amount_spent
amount_over_budget = greatest(-final_balance, 0)
total_savings = sum(savings.amount)
```

`available_after_plans` and `remaining_daily_budget` are intentionally allowed to
be negative. Skipped expenses contribute to neither planned nor actual totals.

Analytics are query results, not writable tables:

- budget used = `amount_spent / adjusted_budget` when adjusted budget is positive;
- average daily spending = spending in the selected range divided by the number
  of elapsed days in that range;
- category totals group Spent expenses by their current referenced category;
  Activity History filtering uses its stored category snapshot;
- period comparison joins the selected budget with the previous finalized period
  for the same profile.

For Date Range trackers, progress is the ratio of counted elapsed days to counted
total days, clamped to `0–100%`. Countdown trackers expose time remaining but no
required completion percentage. Custom counted days include only configured
weekdays and then remove configured excluded dates.

Weekly schedule totals are query results from `schedule_blocks`, never stored
columns. A block contributes `end_minute - start_minute` minutes to its weekly
total. Split overnight blocks at local midnight for daily totals, including a
Sunday block's Monday portion. Group durations by schedule area and block title.
Focus totals include only areas with `include_in_focus_totals = true`; each
focus-area percentage divides that area's minutes by the total included focus
minutes, with no percentage when the denominator is zero. Unallocated gaps have
no duration contribution.

## State and lifecycle rules

### Expense transitions

```text
Planned -> Spent       actual_amount becomes required
Planned -> Skipped     actual_amount remains null
Planned -> Planned     reschedule changes date and, when needed, budget
```

The spend, skip, reschedule, edit, and soft-delete operations each write their
activity entry in the same transaction. The database rejects unsupported status
transitions and inconsistent actual amounts.

### Budget expiration and finalization

1. When an active period passes `end_date`, set it to `needs_review`. If no
   Planned expenses remain, the review proceeds directly to balance handling.
2. Resolve every Planned expense by spending it, skipping it, or selecting it to
   move into the next period. A move selection requires creation of a next period
   within the same finalization transaction.
3. Recalculate the final balance from source records inside the finalization
   transaction; never trust client-submitted totals.
4. For a positive balance, require an explicit carry-over amount, savings amount,
   or split whose sum equals the final balance. There is no automatic carry-over.
5. For zero/negative balances, both saved and carried amounts are zero. A deficit
   may optionally be reflected in the next period's opening amount.
6. Insert a Savings History row when the savings amount is positive and append
   the required activity entries.
7. Store final snapshots, set `status = 'finalized'`, and set `finalized_at`.
8. Create the next budget in the same transaction when requested, then move all
   selected unresolved expenses to it before commit. Its
   `original_budget` is the user-selected new-period amount after the explicitly
   chosen carry-over or optional deficit treatment.

Finalized budgets, their adjustments, expenses, and finalization snapshots are
read-only except through an administrative repair migration.

### Tasks and recurrence

- Non-recurring tasks use the status on `tasks`.
- Recurring tasks use `tasks` as the template and `task_occurrences` for each
  date's status.
- Recurrence generation uses an upsert/unique key so retries cannot create
  duplicates.
- Completing an occurrence sets `completed_at`; reopening it clears that value.
- Deadline and tracker day-count rules are computed from weekdays and exclusions,
  not stored as counters that can become stale.

### Weekly schedule

- Blocks repeat by weekday and remain independent of dated tasks, expenses,
  budget periods, and Calendar events. Editing a tile or table row changes the
  same `schedule_blocks` row.
- Treat each block as a half-open interval `[start, end)`. On a seven-day cycle,
  the start is `weekday * 1440 + start_minute` and the end is
  `weekday * 1440 + end_minute`. Compare intervals with copies shifted by
  `10080` minutes to catch overlap across Sunday and Monday. Touching edges
  are valid; any positive overlap within one schedule is rejected.
- Persist valid drag, resize, row edit, and multi-row paste changes through the
  same database operation. Check the complete resulting block set so a batch
  can move adjoining blocks without transient conflicts. Invalid operations
  leave the previous schedule intact.
- Lock the `weekly_schedules` row during each write, compare the caller's
  expected `revision`, and increment it once per committed edit. A stale
  revision returns a conflict; the client reloads before retrying.

### Progress and milestones

- Tracker status is Upcoming before its start, In Progress from its start until
  its target, and Completed when the target date/time has passed.
- Milestone status becomes Reached when its date/time has passed.
- Archiving sets `archived_at`; it does not delete the tracker.
- Pinning affects only Today-page visibility and does not change tracker status.

## Referential actions

| Relationship | Delete behavior |
|---|---|
| `auth.users` → `profiles` | Cascade, supporting Delete Account |
| `profiles` → preferences and all directly owned domain records | Cascade |
| budgets → allocations, adjustments, expenses, activity, savings | Cascade only when the owning account/non-finalized budget is legitimately deleted |
| tasks → day rules, recurrence, occurrences | Cascade |
| recurrences → recurrence weekdays | Cascade |
| trackers → day rules and milestones | Cascade |
| weekly schedules → days, areas, blocks | Cascade |
| schedule areas → blocks | Reject standalone area deletion while blocks reference it; reassign or delete those blocks first. Use deferrable `NO ACTION` so deleting the whole schedule can cascade. |
| task category → tasks | Set `category_id` to null |
| expense category → expenses | Restrict hard deletion; categories are soft-deleted |
| expense → activity history | Set `expense_id` to null; snapshot fields remain |
| reference rows → domain rows | Restrict |

Budget deletion must be routed through a guarded function: an authenticated user
may delete only their own non-finalized budget after confirmation. Finalized
history is preserved until the account itself is deleted.

## Required constraints and indexes

In addition to primary keys, foreign keys, and the checks described above, the
migrations must include:

- partial unique index on `budgets(profile_id)` where status is `active` or
  `needs_review`;
- unique `(budget_id, allocation_date)` on daily allocations;
- unique active, case-insensitive category titles per profile;
- unique `task_recurrences(task_id)`;
- composite primary keys on all weekday and excluded-date tables;
- null-safe unique occurrence schedule per task;
- unique `savings(budget_id)`;
- unique `weekly_schedules(profile_id)`;
- composite primary key on `schedule_days(weekly_schedule_id, weekday)`;
- unique `(weekly_schedule_id, id)` on schedule areas for same-schedule block references;
- unique, case-insensitive trimmed `schedule_areas` titles per schedule;
- checks for weekday range, five-minute boundaries, positive block duration,
  at-most-24-hour blocks, valid visible window, non-blank titles, valid area
  colors, and nonnegative schedule revisions;
- indexes for every foreign key used in RLS ownership checks;
- `budgets(profile_id, status, start_date desc)`;
- `expenses(budget_id, expense_date, status_id)` where `removed_at is null`;
- `activity_history(profile_id, created_at desc)` plus indexes for activity type
  and expense category filters;
- `tasks(profile_id, due_date, status_id)`;
- `task_occurrences(task_id, scheduled_date, status_id)`;
- `schedule_blocks(weekly_schedule_id, weekday, start_minute)` for grid and
  overlap reads;
- `schedule_areas(weekly_schedule_id)` for ownership and area reads;
- `progress_trackers(profile_id, is_pinned, archived_at)`;
- `milestones(progress_tracker_id, milestone_date, milestone_time)`.

Cross-table rules—such as category ownership, dates falling inside a parent
period, and status-specific amount requirements—must be enforced in database
functions/triggers as well as validated in the UI.

## Row Level Security

RLS is enabled and forced on every table in the `public` schema. Policies are
defined for the `authenticated` role only. Both `USING` and `WITH CHECK` clauses
are required for writable tables.

### Direct ownership predicates

| Tables | Ownership predicate |
|---|---|
| `profiles` | `id = auth.uid()` |
| `preferences` | `profile_id = auth.uid()` |
| `budgets`, `expense_categories`, `tasks`, `task_categories`, `progress_trackers`, `weekly_schedules` | `profile_id = auth.uid()` |
| `activity_history` | `profile_id = auth.uid()` for SELECT only |

### Ownership through a parent

| Tables | Required ownership lookup |
|---|---|
| `daily_budget_allocations`, `budget_adjustments`, `expenses`, `savings` | Parent `budgets.profile_id = auth.uid()` |
| `task_counted_weekdays`, `task_excluded_dates`, `task_recurrences`, `task_occurrences` | Parent `tasks.profile_id = auth.uid()` |
| `task_recurrence_weekdays` | Recurrence → task owner equals `auth.uid()` |
| `schedule_days`, `schedule_areas`, `schedule_blocks` | Parent `weekly_schedules.profile_id = auth.uid()` |
| `tracker_counted_weekdays`, `tracker_excluded_dates`, `milestones` | Parent `progress_trackers.profile_id = auth.uid()` |

Reference tables allow SELECT to authenticated users and no client writes.
Activity History allows owner SELECT only; trusted RPC functions perform inserts.
Finalization and other sensitive financial operations use guarded RPC functions
rather than broad direct-update policies.

Schedule tables allow owner SELECT through RLS. Revoke direct client INSERT,
UPDATE, and DELETE on these tables; guarded RPC functions perform writes so
ownership, area/schedule matching, revision checks, and complete-set overlap
validation cannot be bypassed by separate client requests.

Any `security definer` function must set a safe `search_path`, derive the acting
user from `auth.uid()`, verify ownership internally, and revoke execution from
`anon` and `public` unless intentionally exposed.

RLS isolates rows but does not by itself guarantee that two referenced rows have
the same owner. Database validation must also reject, for example, an expense
using another profile's category or a task using another profile's task category.

## Transactional database operations

The implementation should expose focused functions for operations that must be
atomic:

- create the profile, default preferences, and default expense categories after
  sign-up;
- save onboarding preferences, create the initial budget, and set
  `onboarding_completed_at` only if the entire transaction succeeds;
- add/remove funds and append Activity History;
- plan, spend, skip, reschedule, edit, or soft-delete an expense and append its
  Activity History entry;
- move an unresolved expense into a next period;
- finalize a budget, create savings/carry-over records and activity, and
  optionally create the next period;
- generate recurring task occurrences idempotently;
- create a user's blank weekly schedule and areas, then save schedule settings,
  day context, area changes, and block changes with a revision check and
  complete-set overlap validation;
- apply pasted or edited schedule table rows as one transaction, including
  additions, updates, and deletions, preserving existing block IDs on edits;
- refresh/synchronize time-derived tracker and milestone statuses.

Read views or stable SQL functions should provide budget summaries, daily
summaries, savings balance, analytics aggregates, tracker progress, next
milestone data, and weekly schedule duration summaries. These interfaces
centralize the formulas in this document and
prevent each page from implementing slightly different calculations.

## Seed data

Migrations seed all reference rows listed above. Profile creation seeds the eight
default expense categories. Seed operations must be idempotent so local resets
and production deployments produce the same codes without duplicates.

No demo budget, expense, task, savings, tracker, milestone, or weekly schedule
belongs in the production migration seed; those records are user-owned and are
created through onboarding or application actions.
