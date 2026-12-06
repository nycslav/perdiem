# Development Roadmap
## PHASE 1 — FOUNDATION
```mermaid
flowchart TD
    subgraph P1["PHASE 1 — FOUNDATION"]
        P1A["Project initialization ✅<br />
            Git/GitHub ✅<br />
            Vite ✅<br />
            Supabase local environment ✅<br />
            CSS foundations ✅<br />
            JS architecture ✅"]
    end
    subgraph P2["PHASE 2 — DATA ARCHITECTURE"]
        P2A["Database design<br />
            Relationships<br />
            Constraints<br />
            RLS policies<br />
            Budget calculations<br />
            Budget history model<br />
            Savings model<br />
            Activity history model<br />
            Task model<br />
            Progress tracker model<br />
            Milestone model"]
    end
    subgraph P3["PHASE 3 — AUTHENTICATION"]
        P3A["Sign up<br />
            Login<br />
            Logout<br />
            Session handling<br />
            Forgot/reset password"]
    end
    subgraph P4["PHASE 4 — ONBOARDING"]
        P4A["Preferences<br />
            Initial budget<br />
            First-time detection<br />
            Redirect to Today"]
    end
    subgraph P5["PHASE 5 — BUDGET CORE"]
        P5A["Active budget<br />
            Adjustments<br />
            Daily allocations<br />
            Balance calculations"]
    end
    subgraph P6["PHASE 6 — EXPENSES AND ACTIVITY"]
        P6A["Plan<br />
            Edit<br />
            Delete<br />
            Spend<br />
            Skip<br />
            Reschedule<br />
            Needs Review<br />
            Activity logging<br />
            Activity history<br />
            Search and filters"]
    end
    subgraph P7["PHASE 7 — TASKS"]
        P7A["MVP task fields<br />
            Statuses<br />
            Priority<br />
            Duration<br />
            Effort"]
    end
    subgraph P8["PHASE 8 — TODAY"]
        P8A["Daily budget summary<br />
            Expenses<br />
            Tasks<br />
            Quick actions<br />
            Needs Review<br />
            Base dashboard"]
    end
    subgraph P9["PHASE 9 — PROGRESS"]
        P9A["Trackers<br />
            Countdowns<br />
            Date ranges<br />
            Progress calculation<br />
            Custom day counting<br />
            Tracker statuses<br />
            Milestones<br />
            Milestone status calculation<br />
            Pinning<br />
            Today integration<br />
            Archive"]
    end
    subgraph P10["PHASE 10 — CALENDAR"]
        P10A["Monthly view<br />
            Weekly view<br />
            Daily allocations<br />
            Expenses<br />
            Tasks<br />
            Progress tracker dates<br />
            Milestones<br />
            Tracker navigation"]
    end
    subgraph P11["PHASE 11 — BUDGET LIFECYCLE"]
        P11A["Period expiration<br />
            Review<br />
            Carry-over<br />
            Savings<br />
            Split<br />
            Finalize<br />
            Next period<br />
            Budget history<br />
            Over-budget handling<br />
            Deficit handling"]
    end
    subgraph P12["PHASE 12 — ANALYTICS"]
        P12A["Summary<br />
            Categories<br />
            Trends<br />
            Period comparison"]
    end
    subgraph P13["PHASE 13 — ACCOUNT"]
        P13A["Profile<br />
            Preferences<br />
            Password<br />
            Account deletion"]
    end
    subgraph P14["PHASE 14 — HARDENING"]
        P14A["Responsive QA<br />
            Security testing<br />
            Validation<br />
            Loading/error/empty states<br />
            Accessibility<br />
            Performance<br />
            Deployment<br />
            Destructive-action confirmations"]
    end

    P1 --> P2
    P2 --> P3
    P3 --> P4
    P4 --> P5
    P5 --> P6
    P6 --> P7
    P7 --> P8
    P8 --> P9
    P9 --> P10
    P10 --> P11
    P11 --> P12
    P12 --> P13
    P13 --> P14
```
---

# Repository Structure
```
perdiem/
│
├── public/
│   ├── favicon.svg
│   └── icons/
│
├── src/
│   │
│   ├── assets/
│   │   └── images/
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── sidebar.js
│   │   │   ├── mobile-nav.js
│   │   │   └── app-shell.js
│   │   │
│   │   ├── ui/
│   │   │   ├── modal.js
│   │   │   ├── toast.js
│   │   │   ├── loading.js
│   │   │   ├── empty-state.js
│   │   │   └── confirm-dialog.js
│   │   │
│   │   └── forms/
│   │       └── form-errors.js
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── auth.service.js
│   │   │   ├── auth.validation.js
│   │   │   └── auth.ui.js
│   │   │
│   │   ├── onboarding/
│   │   │   ├── onboarding.service.js
│   │   │   ├── onboarding.validation.js
│   │   │   └── onboarding.ui.js
│   │   │
│   │   ├── budgets/
│   │   │   ├── budget.service.js
│   │   │   ├── budget.calculations.js
│   │   │   ├── budget.validation.js
│   │   │   └── budget.ui.js
│   │   │
│   │   ├── expenses/
│   │   │   ├── expense.service.js
│   │   │   ├── expense.validation.js
│   │   │   └── expense.ui.js
│   │   │
│   │   ├── activity/
│   │   │   ├── activity.service.js
│   │   │   └── activity.ui.js
│   │   │
│   │   ├── savings/
│   │   │   ├── savings.service.js
│   │   │   └── savings.ui.js
│   │   │
│   │   ├── tasks/
│   │   │   ├── task.service.js
│   │   │   ├── task.validation.js
│   │   │   └── task.ui.js
│   │   │
│   │   ├── progress/
│   │   │   ├── tracker.service.js
│   │   │   ├── tracker.calculations.js
│   │   │   ├── tracker.validation.js
│   │   │   ├── tracker.ui.js
│   │   │   ├── milestone.service.js
│   │   │   └── milestone.ui.js
│   │   │
│   │   ├── analytics/
│   │   │   ├── analytics.service.js
│   │   │   ├── analytics.calculations.js
│   │   │   └── analytics.ui.js
│   │   │
│   │   └── account/
│   │       ├── account.service.js
│   │       ├── account.validation.js
│   │       └── account.ui.js
│   │
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── login.js
│   │   │   ├── signup.js
│   │   │   ├── forgot-password.js
│   │   │   └── reset-password.js
│   │   │
│   │   ├── onboarding.js
│   │   ├── today.js
│   │   ├── calendar.js
│   │   ├── budget-expenses.js
│   │   ├── tasks.js
│   │   ├── progress.js
│   │   ├── analytics.js
│   │   └── account.js
│   │
│   ├── lib/
│   │   └── supabase.js
│   │
│   ├── router/
│   │   ├── router.js
│   │   ├── routes.js
│   │   └── guards.js
│   │
│   ├── utils/
│   │   ├── dates.js
│   │   ├── currency.js
│   │   ├── validation.js
│   │   └── dom.js
│   │
│   ├── styles/
│   │   ├── base/
│   │   │   ├── reset.css
│   │   │   ├── variables.css
│   │   │   └── typography.css
│   │   │
│   │   ├── layout/
│   │   │   ├── app-shell.css
│   │   │   ├── sidebar.css
│   │   │   └── mobile-nav.css
│   │   │
│   │   ├── components/
│   │   │   ├── buttons.css
│   │   │   ├── forms.css
│   │   │   ├── cards.css
│   │   │   ├── modal.css
│   │   │   ├── status.css
│   │   │   └── feedback.css
│   │   │
│   │   ├── pages/
│   │   │   ├── auth.css
│   │   │   ├── onboarding.css
│   │   │   ├── today.css
│   │   │   ├── calendar.css
│   │   │   ├── budget-expenses.css
│   │   │   ├── tasks.css
│   │   │   ├── progress.css
│   │   │   ├── analytics.css
│   │   │   └── account.css
│   │   │
│   │   └── main.css
│   │
│   ├── app.js
│   └── main.js
│
├── supabase/
│   ├── migrations/
│   ├── seed.sql
│   └── config.toml
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── README.md
├── specifications.md
└── development.md
```