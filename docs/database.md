# ER Diagram
```mermaid
erDiagram
    profiles ||--|| preferences : has
    profiles |o--}o budgets : creates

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