# ER Diagram
```mermaid
erDiagram
    profiles ||--|| preferences : has
    profiles |o--}o budgets : creates
    profiles ||--o| weekly_schedules : owns
    weekly_schedules ||--o{ schedule_days : describes
    weekly_schedules ||--o{ schedule_areas : groups
    weekly_schedules ||--o{ schedule_blocks : contains
    schedule_areas ||--o{ schedule_blocks : classifies

    budgets o{-- }| daily_budget_allocations : contains

    
    profiles {
        uuid id PK
        text username
        timestamptz created_at
    }
    
    preferences {
        uuid profile_id PK,FK
        text currency
        text week_starts
        text theme
        text default_budget_period
        text default_priority
        text default_estimated_duration
        text default_effort
    }

    weekly_schedules {
        uuid id PK
        uuid profile_id FK,UK
        text time_zone "IANA time zone"
        smallint visible_start_minute "0-1439"
        smallint visible_end_minute "1-1440"
        bigint revision
        timestamptz created_at
        timestamptz updated_at
    }

    schedule_days {
        uuid weekly_schedule_id PK,FK
        smallint weekday PK "0=Monday through 6=Sunday"
        text day_type "nullable"
        text primary_focus "nullable"
    }

    schedule_areas {
        uuid id PK
        uuid weekly_schedule_id FK
        text title
        text color "hex color"
        boolean include_in_focus_totals
        timestamptz created_at
        timestamptz updated_at
    }

    schedule_blocks {
        uuid id PK
        uuid weekly_schedule_id FK
        uuid schedule_area_id FK
        smallint weekday "0=Monday through 6=Sunday"
        smallint start_minute "0-1435"
        smallint end_minute "start+5 through start+1440"
        text title
        text note "nullable"
        timestamptz created_at
        timestamptz updated_at
    }

    budgets {
        uuid id PK
        uuid profile_id FK
        text budget_period_type
        numeric original_budget "precision: 12, 2"
        text status
        timestamptz created_at
        timestamptz updated_at
        date start_at
        date end_at
        timestamptz finalized_at
        numeric final_balance "precision: 12, 2"
        numeric amount_saved "precision: 12, 2"
        numeric amount_carried_over "precision: 12, 2"
        numeric amount_over_budget "precision: 12, 2"
    }

    daily_budget_allocations {
        uuid id PK
        uui budget_id FK
        date allocated_at
        numeric amount "precision: 12, 2"
        timestamptz created_at
        timestamptz updated_at
    }

    budget_adjustments {
        uuid id PK
        uuid budget_id FK
        text type
        numeric amount "precision: 12, 2"
        timestamptz adjustment_date_at
        timestamptz created_at
        text description "nullable"
    }

    expenses {
        uuid id PK
        uuid budget_id FK
        numeric planned_amount "precision: 12, 2"
        numeric actual_amount "precision: 12, 2; nullable"
        uuid categories_id FK
        date date_at
        uuid expense_status_id FK
        text description "nullable"
        timestamptz created_at
        timestamptz removed_at
        timestamptz updated_at
    }

    expense_categories {
        uuid id PK
        uuid profile_id FK
        text title
        timestamptz created_at
        timestamptz removed_at "nullable"
        timestamptz updated_at
    }
    
    expense_statuses {
        uuid id PK
        text title
    }
    
    activities_history {
        uuid id PK
        uuid profile_id FK
        uuid budget_id FK
        text activity_type
        timestamptz created_at
        uuid expense_id FK "nullable"
        text expense_category "nullable"
        numeric planned_amount "precision: 12, 2; nullable"
        numeric actual_amount "precision: 12, 2; nullable"
        text description "nullable"
    }
    
    savings {
        uuid id PK
        uuid budget_id FK
        numeric amount "precision: 12, 2"
        timestamptz created_at
    }

    tasks {
        uuid id PK
        uuid profile_id FK
        text title
        uuid task_status_id FK
        uuid priority_id FK
        uuid estimated_duration_id FK
        uuid effort_id FK
        date due_date_at
        date due_time_at "nullable"
        text description "nullable"
        uuid task_category_id FK "nullable"
        timestamptz created_at
        timestamptz updated_at
        text day_counting_mode
    }
    
    task_counted_weekdays {
        uuid task_id FK
        smallint weekday
    }
    
    task_excluded_dates {
        uuid task_id FK
        date excluded_date
    }
    
    task_statuses {
        uuid id PK
        text title
    }
    
    task_priorities {
        uuid id PK
        text title
    }
        
    task_estimated_durations {
        uuid id PK
        text title
    }

    task_efforts {
        uuid id PK
        text title
    }

    task_categories {
        uuid id PK
        uuid profile_id FK
        text title
    }

    task_recurrences {
        uuid id PK
        uuid task_id FK
        text frequency
        integer interval
        date start_at
        date end_at
    }

    task_occurrences {
        uuid id PK
        uuid task_id FK
        date scheduled_date_at
        time scheduled_time_at "nullable"
        uuid task_status_id FK
        timestamptz completed_at "nullable"
    }

    progress_trackers {
        uuid id PK
        uuid profile_id FK
        text title
        text description "nullable"
        uuid tracker_type_id FK
        uuid start_at
        uuid end_at
        time target_time_at "nullable"
        text day_counting_mode
        timestamptz archived_at "nullable"
        timestamptz created_at
        timestamptz updated_at
        boolean is_pinned
        uuid tracker_status_id FK
    }

    tracker_statuses {
        uuid id PK
        text title
    }

    tracker_types {
        uuid id PK
        text title
    }

    tracker_counted_weekdays {
        uuid progress_tracker_id FK
        smallint weekday
    }

    tracker_excluded_dates {
        uuid progress_tracker_id FK
        date excluded_date
    }

    milestones {
        uuid id PK
        uuid progress_tracker_id FK
        text title
        text description "nullable"
        date milestone_date_at
        time milestone_time_at "nullable"
        uuid milestone_status_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    milestone_statuses {
        uuid id PK
        text title
    }
```

# Entities
- profiles
    - id (pk)
    - username
    - created_at
- preferences
    - profile_id (pk + fk)
    - currency
    - week_starts
    - theme
    - default_budget_period
    - default_priority
    - default_estimated_duration
    - default_effort
- weekly_schedules
    - id (pk)
    - profile_id (fk, unique)
    - time_zone (IANA time zone)
    - visible_start_minute
    - visible_end_minute
    - revision
    - created_at
    - updated_at
- schedule_days
    - weekly_schedule_id (composite pk, fk)
    - weekday (composite pk; 0 = Monday through 6 = Sunday)
    - day_type (optional)
    - primary_focus (optional)
- schedule_areas
    - id (pk)
    - weekly_schedule_id (fk)
    - title
    - color (hex color)
    - include_in_focus_totals
    - created_at
    - updated_at
- schedule_blocks
    - id (pk)
    - weekly_schedule_id (fk)
    - schedule_area_id (fk)
    - weekday (0 = Monday through 6 = Sunday)
    - start_minute (minutes after the start of weekday)
    - end_minute (minutes after the start of weekday; may exceed 1440 for an overnight block)
    - title
    - note (optional)
    - created_at
    - updated_at
- budgets
    - id (pk)
    - profile_id (fk)
    - budget_period_type
    - original_budget
    - status
    - created_at
    - updated_at
    - start_at
    - end_at
    - finalized_at
    - final_balance
    - amount_saved
    - amount_carried_over
    - amount_over_budget
- daily_budget_allocations
    - id (pk)
    - budget_id (fk)
    - allocated_at
    - amount
    - created_at
    - updated_at
- budget_adjustments
    - id (pk)
    - budget_id (fk)
    - type
    - amount
    - adjustment_date_at
    - created_at
    - description (optional)
- expenses
    - id (pk)
    - budget_id (fk)
    - planned_amount
    - actual_amount
    - categories_id (fk)
    - date_at
    - expense_status_id (fk)
    - description (optional)
    - created_at
    - removed_at
    - updated_at
- expense_categories
    - id (pk)
    - profile_id (fk)
    - title
    - created_at
    - removed_at
    - updated_at
- expense_statuses
    - id(pk)
    - title
- activities_history
    - id (pk)
    - profile_id (fk)
    - budget_id (fk)
    - activity_type
    - created_at
    - expense_id
    - expense_category
    - planned_amount
    - actual_amount
    - description (optional)
- savings
    - id (pk)
    - budget_id (fk)
    - amount
    - created_at
- tasks
    - id (pk)
    - profile_id (fk)
    - title
    - task_status_id (fk)
    - priority_id (fk)
    - estimated_duration_id (fk)
    - effort_id (fk)
    - due_date_at
    - due_time_at
    - description (optional)
    - task_category_id (fk)
    - created_at
    - updated_at
    - day_counting_mode
- task_counted_weekdays
    - task_id
    - weekday
- task_excluded_dates
    - task_id
    - excluded_date
- task_statuses
    - id (pk)
    - title
- task_priorities
    - id (pk)
    - title
- task_estimated_durations
    - id (pk)
    - title
- task_efforts
    - id (pk)
    - title
- task_categories
    - id (pk)
    - profile_id (fk)
    - title
- task_recurrences
    - id (pk)
    - task_id (fk)
    - frequency
    - interval
    - start_at
    - end_at
- task_occurrences
    - id (pk)
    - task_id (fk)
    - scheduled_date_at
    - scheduled_time_at
    - task_status_id (fk)
    - completed_at
- progress_trackers
    - id (pk)
    - profile_id (fk)
    - title
    - description (optional)
    - tracker_type_id (fk)
    - start_at
    - end_at
    - target_time_at (optional)
    - day_counting_mode
    - archived_at
    - created_at
    - updated_at
    - is_pinned
    - tracker_status_id
- tracker_statuses
    - id (pk)
    - title
- tracker_types
    - id (pk)
    - title
- tracker_counted_weekdays
    - progress_tracker_id
    - weekday
- tracker_excluded_dates
    - progress_tracker_id
    - excluded_date
- milestones
    - id (pk)
    - progress_tracker_id (fk)
    - title
    - description (optional)
    - milestone_date_at
    - milestone_time_at (optional)
    - milestone_status_id (fk)
    - created_at
    - updated_at
- milestone_statuses
    - id (pk)
    - title

## Weekly Schedule Constraints and Calculations

- Each profile has at most one `weekly_schedules` row. `preferences.week_starts` changes display order only. `time_zone` determines how local recurring times are interpreted; schedule blocks are not stored as UTC timestamps or dated task occurrences.
- `schedule_days` has at most one row per schedule and weekday. `schedule_areas.title` is unique per schedule, case-insensitively. An area's color is a valid `#RRGGBB` value. A block's area must belong to the same schedule; enforce this with a composite foreign key or equivalent database constraint.
- `visible_start_minute` and `visible_end_minute` are five-minute multiples with `0 <= visible_start_minute < visible_end_minute <= 1440`. Default to 240 and 1200 (4:00 AM–8:00 PM). The display window is a view setting and does not delete blocks outside it.
- Block `weekday` is 0–6; `start_minute` is 0–1435; `end_minute` is greater than `start_minute` and no greater than `start_minute + 1440`. Both endpoints are five-minute multiples. Values above 1440 represent the following local day, such as 8:00 PM–4:00 AM (`1200`–`1680`). Titles are nonempty after trimming.
- Compare block intervals on a repeating seven-day timeline, including a copy shifted by 10080 minutes to check Sunday-to-Monday overlap. Reject overlapping blocks within one schedule, while allowing adjacent boundaries and unallocated gaps. Apply overlap validation in the database transaction for every insert, update, and bulk table edit so concurrent writes cannot bypass it.
- Save a table edit as one transaction: lock the parent `weekly_schedules` row, compare its revision, validate all rows and their schedule ownership, apply additions/updates/deletions, check the complete resulting schedule for conflicts, then increment `weekly_schedules.revision`. Diagram edits use the same transaction and validation. A stale revision returns a conflict so the client reloads rather than overwriting another edit.
- RLS allows authenticated users to select and modify only their own schedule, day labels, areas, and blocks through their `profile_id`. Deleting a schedule cascades to its days, areas, and blocks; deleting an area in use requires reassigning or deleting its blocks first.
- Daily and weekly area/title totals are derived from `end_minute - start_minute`; split overnight minutes at midnight for daily totals. Include only areas with `include_in_focus_totals = true` in focus totals and percentages. Do not persist derived totals or create expenses, tasks, or Calendar events from these blocks.
