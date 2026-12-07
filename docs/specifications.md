# Specifications
## Global Requirements
### **Responsive Design**
- Support desktop and mobile screen sizes
- Sidebar adapts to mobile navigation on smaller screens
- Forms, cards, calendars, tables, and charts adapt to available screen size
- Primary actions remain easily accessible on mobile

### **Data and Security**
- User data is private to the authenticated user
- Supabase Row Level Security (RLS) protects user-owned data
- Validate required inputs before submission
- Validate monetary values and dates
- Provide appropriate success and error feedback

### **User Interface**
- Consistent navigation and page layouts
- Loading states for asynchronous operations
- Confirmation prompts for destructive actions such as deleting expenses, tasks, budgets, or accounts
- Empty states when no relevant data exists
- Clear visual distinction between Planned, Spent, Skipped, Pending, Completed, and other statuses

## Initial Setup
### **Authentication**
Users must have an account to access and synchronize their personal budget, expense, task, and savings data.
- Sign up
    - Email
    - Password
    - Confirm password
    - Username
- Log in
    - Email
    - Password
- Log out
- Forgot password
- Reset password
- Persistent authenticated session
- Users can only access their own data

### **First-Time Onboarding**
Displayed after a user successfully creates an account for the first time. The onboarding process collects the minimum information needed to initialize Perdiem.

**General Preferences:**
- Currency
    - Default: PHP (₱)
    - Can be changed later in Account
- Week starts on
    - Default: Monday
    - Can be changed later in Account

**Budget Setup:**
- Select default budget period
    - Weekly
    - Monthly
    - Default: Monthly
- Enter initial budget amount
- Set budget start date
    - Default: Current date
- Create first active budget

**Completion:**
- Save onboarding preferences
- Create the user's first budget
- Redirect user to the Today page
- Onboarding is only displayed for first-time users
- Preferences can be changed later through Account

### **Returning Users**
- Skip onboarding after login
- Restore the user's existing preferences and data
- Redirect to Today
- If an existing budget period has expired:
    - Display the appropriate Needs Review notification
    - Require unresolved expenses and end-of-period handling to be completed when necessary

### **Initial Empty States**
When the user has not yet created certain data, display an appropriate empty state with a relevant action.
- No expenses → + Add Expense
- No tasks → + Add Task
- No savings → Display zero savings balance
- No activity history → Indicate that no activity has been recorded
- No budget history → Indicate that completed budget periods will appear here
- No analytics data → Indicate that analytics will become available after spending data is recorded
- No weekly schedule → Offer to create a blank weekly schedule
---

## Pages
These are the pages that users can navigate to in the sidebar. A small badge is displayed beside an option to indicate items that need attention.

- Today
- Calendar
- Weekly Schedule
- Budget and Expenses
- Tasks
- Progress
- Budget Analytics

- Account (icon)

## Features of Pages
### **Today**
- Today's date
- Today's expenses
    - Display expense status visually
    - Confirm expense as Spent
        - Confirm planned amount
        - Enter different actual amount
    - Mark expense as Skipped
    - Reschedule expense
- Today's tasks
- Task completion progress
    - Days/Time until deadline (Can be edited to exclude some days, like weekends or only considering school days)
- Quick-add expense
- Quick-add task
- Small daily summary
    - Amount spent today
    - Amount still planned today
    - Tasks completed
    - Tasks remaining
- Needs review (Displays past-due expenses whose status remains Planned)
    - Mark as Spent
        - Confirm planned amount
        - Enter actual amount
    - Mark as Skipped
    - Reschedule to another date

**Example Menu**
```
THURSDAY, AUGUST 13

GOOD MORNING
──────────────────────────────────────

BUDGET

Actual Balance                   ₱8,500
Available After Plans            ₱4,500
Spent Today                        ₱380

──────────────────────────────────────

TODAY'S EXPENSES

✓ Transportation                    ₱60
✓ Lunch                            ₱200
✓ Coffee                           ₱120
○ Dinner                           ₱120

[ + Expense ]

──────────────────────────────────────

TODAY'S TASKS                       2/5

✓ Submit assignment
○ Review chapter            HIGH • 30 min
○ Exercise                   LOW • 1 hour

[ + Task ]

──────────────────────────────────────

NEEDS REVIEW

○ Yesterday: Groceries              ₱800

[ Review ]
```
---

### **Calendar**
A monthly or weekly overview showing tasks and planned/actual expenses for each day.

- Monthly calendar (toggled option)
- Weekly calendar (toggled option)
- View daily budget allocation, expenses, and tasks for each day
    - Expense status (If an expense is checked or not checked, it would reflect on amount spent and budget)
        - Planned (Displayed as ○)
        - Spent (Displayed as ✓) (Users will be asked if they actually spent the exact amount, if no, they will enter the right amount)
        - Skipped (Displayed with strikethrough)
```
        AUGUST 2026

            13
         THURSDAY

Daily Budget           ₱500
Planned Spending       ₱500
Actual Spending        ₱380
Remaining Today        ₱120

✓ Transportation       ₱60
✓ Lunch                ₱200
✓ Coffee                ₱120
○ Dinner               ₱120
```
---

### **Weekly Schedule**
Users manage a recurring, personal seven-day time-block schedule. It is a planning template: blocks repeat by weekday and are separate from dated Calendar items, task occurrences, expense plans, and budget calculations. The user's **Week starts on** preference controls column order; it does not change the saved weekday of a block.

- **Schedule view:** Show seven weekday columns against a shared local-time axis, with colored, labeled tiles whose height and position reflect duration and start time. Show start and end times on a tile or in its accessible details. Empty intervals remain visible as unallocated time. The default visible window is 4:00 AM–8:00 PM, and the user can adjust the window to see earlier or later blocks, including overnight portions.
- **Day context:** Allow an optional day type and primary focus for each weekday, such as on-campus classes, online classes, or no classes. These are descriptive labels, not enforced scheduling rules.
- **Areas and blocks:** Provide user-editable area names and colors (for example, Academics, Career, Personal, and Routine). Each block has a title or focus, area, weekday, start time, end time, and optional note. Examples include Class, Thesis, Project, Commute, Lunch, Workout, Coding, Dinner, Free Time, and Sleep. Areas can be included in or excluded from focus-time summaries so meals, commuting, sleep, and vacancies do not inflate productive hours.
- **Direct manipulation:** Add a block from an empty interval; drag a tile within or between day columns to change its day and start time; resize its top or bottom edge to adjust start or end time; select a tile to edit its details, duplicate it, or delete it. Show a live preview while dragging or resizing, snap to five-minute increments, and save the resulting times and weekday when the operation completes. Invalid drops leave the saved block unchanged and explain the conflict.
- **Table/text editing:** Provide an editable table with one row per block and fields for weekday, start, end, area, title, and note. Allow users to add, change, and remove rows, including pasting multiple rows in a consistent tabular format. Parse 12-hour or 24-hour times; an end time earlier than its start time means the following day. Valid row edits immediately preview in the diagram; invalid rows identify the field needing correction and cannot be saved. After saving, both views show the same persisted blocks; diagram edits immediately update the table. Neither view stores a separate copy of the schedule.
- **Validation:** Require a title, valid area and weekday, positive duration, five-minute time boundaries, and a maximum duration of 24 hours. Prevent blocks from overlapping on the same local timeline, including across midnight and the Sunday-to-Monday boundary; touching edges are allowed. Allow intentional gaps. Users can move or resize adjacent blocks separately.
- **Summaries:** Derive daily and weekly duration totals by area and block title from saved block times, respecting each area's inclusion setting. Display hours and percentages calculated from the current schedule, rather than fixed targets. The schedule remains editable without enforcing a particular priority hierarchy or sleep/workout target.
- **Usability:** Support pointer and touch drag/resize, with table and keyboard controls for the same edits. Keep day labels and times legible on narrow screens through horizontal scrolling or a focused-day view. Provide loading, empty, save, validation, and deletion-confirmation states.

---

### **Budget and Expenses**
Users set a weekly or monthly budget and can plan expenses throughout the budget period. Planned expenses reduce the amount available after plans but do not reduce the actual balance. Once an expense is confirmed as Spent, its actual amount is included in Amount Spent and deducted from the Actual Balance. Expenses that do not occur can be marked as Skipped.

Available After Plans may be negative if planned expenses exceed the Actual Balance. A negative value indicates the amount by which the user would exceed their budget if all currently Planned expenses occur.

**Budget:**
- Budget period
    - Weekly
    - Monthly
- Original budget: Amount allocated when the period began
- Adjusted budget: Original Budget + Funds Added − Funds Removed
- Available after plans: Actual Balance − Planned Expenses
- Amount spent: Sum of the Actual Amount of all expenses with Spent status within the current budget period.
- Actual balance: Adjusted Budget − Amount Spent
- Planned Expenses: Sum of the Planned Amount of all expenses with Planned status within the current budget period.
- Budget period status:
    - Active
    - Needs review
    - Finalized
- Adjust budget
    - Add funds
    - Remove funds
    - Amount
    - Date
    - Optional source/reason/note
- End-of-period handling
    - Review unresolved Planned expenses
        - Mark Spent
        - Mark Skipped
        - Move to next budget period
    - Handle remaining balance (Can choose from the three below)
        - Carry-over
        - Save money
        - Split between carry-over and savings
    - Finalize completed budget period
    - Preserve completed period in Budget History
    - Start next budget period
    - No automatic carry-over; user must choose
- Over budget
    - Start next period fresh
    - Optionally deduct deficit from next period

- **Daily Budget Allocation:**
Users can allocate a portion of their current budget to specific days within the budget period. Daily allocations act as spending targets/limits and do not count as expenses themselves.
    - Set a daily budget allocation
    - Edit daily allocation
    - Remove daily allocation
    - View allocated amount for each day
    - Compare daily allocation against:
        - Planned spending
        - Actual spending
    - Display remaining daily budget
    - Daily allocations are associated with the current budget period
    - Allocating money to a day does not reduce the Actual Balance
    - Expenses still determine actual spending

**Expenses:**
- Add expense
- Edit expense
- Delete expense
- Planned amount
- Actual amount
    - Empty while Planned
    - Set when marked Spent
- Category
    - Food
    - Transportation
    - Shopping
    - Bills
    - Entertainment
    - Health
    - Education
    - Other
    - Custom categories
- Date
- Reschedule
- Status
    - Planned
        ```
        Planned
            │
            ├── Confirm ─────→ Spent
            │                    └── Actual Amount
            │
            ├── Skip ────────→ Skipped
            │
            └── Reschedule ──→ Planned
                                (new date)
        ```
    - Spent
    - Skipped
- Optional description/note
- Review Expense (If budget period expires)
    - Mark as Spent
    - Mark as Skipped
    - Move/reschedule to the next budget period

**Activity History:**
- **Activity types:**
    - Expense planned
    - Expense confirmed as Spent
    - Expense skipped
    - Expense rescheduled
    - Expense edited
    - Expense deleted
    - Funds added
    - Funds removed
    - Balance carried over
    - Balance moved to Savings

- **Activity details:**
    - Date/time
    - Activity type
    - Expense/category, if applicable
    - Planned amount, if applicable
    - Actual amount, if applicable
    - Description/note

- **Controls:**
    - Search
    - Filter by activity type
    - Filter by category
    - Filter by date

**Savings:**
Money left over from completed budget periods can be moved to Savings instead of being carried over to the next budget period.

- Total savings balance
- Savings history
    - Amount saved
    - Date
    - Source budget period
- Add to savings from remaining budget
- Split remaining balance between Savings and Carry-over
- Savings are not included in the active budget or Actual Balance

**Budget History:**
- View previous finalized budget periods
- For each period display:
    - Original Budget
    - Adjusted Budget
    - Amount Spent
    - Final Balance
    - Amount Saved
    - Amount Carried Over
    - Amount Over Budget, if applicable
- View expenses associated with the period
---

### **Tasks**
**Task priority**: 🔴 High 🟡 Medium 🟢 Low

**MVP**:
- Title
- Status
    - Pending
    - In Progress
    - Completed
    - Skipped
- Due date
- Priority
- Estimated Duration
    - Small: < 15 min
    - Medium: 15–60 min
    - Large: > 1 hour
- Effort
    - Low effort
    - Medium effort
    - High effort
- Description
- Category/list
- Due time
- Recurrence
    - Daily
    - Weekly
    - Monthly
    - Custom
    - Every N days
    - Selected weekdays
    - Until date
    - N occurrences

**Later**:
- Subtasks
- Attachments
- Tags
- Dependencies
---

### **Budget Analytics**
**Summary:**
- Total spent
- Average daily spending
- Planned vs actual spending
- Amount/percentage of budget used
- Amount saved
- Amount carried over
- Over/under budget

**Spending by category:**
- Amount per category
- Percentage per category

**Spending over time:**
- Daily spending chart

**Comparison:**
- Current period vs previous period

**Filters**
- Current budget period
- Previous budget periods
- Category
---

### **Progress**
Users can create time-based progress trackers for important dates, events, and periods. Trackers display elapsed progress and/or the amount of time remaining until a specified target date. Trackers can also contain milestones representing important events or checkpoints within the tracked period.

- **Tracker:**
    - Title
    - Optional description
    - Tracker type
        - Countdown
        - Date Range
    - Start date
    - Target/end date
    - Optional target time
    - Time remaining
        - Days
        - Weeks and days
    - Percentage completed
        - Applicable to Date Range trackers
    - Visual progress bar
    - Day counting
        - Calendar days
        - Custom counted days
            - Include/exclude specific weekdays
            - Exclude selected dates
    - Status
        - Upcoming
        - In Progress
        - Completed
    - Milestones
        - Add milestone
        - Edit milestone
        - Delete milestone
        - Milestone title
        - Optional description
        - Milestone date
        - Optional milestone time
        - Status
            - Upcoming
            - Reached
        - Time remaining until milestone
        - Display milestones along the tracker's timeline/progress
        - Automatically mark milestone as Reached when its date/time has passed
        - Show next upcoming milestone
    - Pin/unpin from Today
    - Edit tracker
    - Delete tracker
    - Archive completed tracker

- **Today Integration:**
    - Display pinned progress trackers
    - Progress percentage/bar
    - Time remaining
    - Target date
    - Display next upcoming milestone
        - Milestone title
        - Time remaining

- **Calendar Integration:**
    - Display tracker start dates
    - Display tracker target/end dates
    - Display milestone dates
    - Open associated tracker from Calendar
---

### **Account**
- **Profile:**
    - Email
    - Change password
    - Edit username

- **Preferences:**
    - **General:**
        - Currency: PHP (₱)
        - Week starts on: Monday
    - **Appearance:**
        - Theme: System
    - **Budget:**
        - Default budget period: Monthly
    - **Tasks:**
        - Default priority: Medium
        - Default estimated duration: Medium
        - Default effort: Medium

- **Delete Account**
---

## Budget Lifecycle
```mermaid
flowchart TB

    CREATE["CREATE BUDGET"] --> ACTIVE["ACTIVE PERIOD"]

    ACTIVE --> ADD["Add Funds"]
    ACTIVE --> REMOVE["Remove Funds"]
    ACTIVE --> EXPENSES["Expenses"]

    EXPENSES --> PLANNED["Planned Expense"]

    PLANNED --> SPENT["Spent"]
    PLANNED --> SKIPPED["Skipped"]
    PLANNED --> RESCHEDULE["Reschedule"]

    SPENT --> EXPIRES["PERIOD EXPIRES"]
    SKIPPED --> EXPIRES
    RESCHEDULE --> EXPIRES

    EXPIRES --> UNRESOLVED{"Unresolved Expenses?"}

    UNRESOLVED -->|YES| REVIEW["NEEDS REVIEW"]
    UNRESOLVED -->|NO| FINAL_CALC["FINAL CALCULATION"]

    REVIEW --> FINAL_CALC

    FINAL_CALC --> POSITIVE{"Balance > ₱0?"}

    POSITIVE -->|YES| CARRY["Carry Over"]
    POSITIVE -->|YES| SAVE["Save"]
    POSITIVE -->|YES| SPLIT["Split"]
    POSITIVE -->|NO| OVER["Over Budget /<br/>Zero Balance"]

    SPLIT --> SPLIT_CARRY["Carry Over"]
    SPLIT --> SAVINGS["Savings"]

    CARRY --> FINALIZE["FINALIZE"]
    SAVE --> FINALIZE
    SPLIT_CARRY --> FINALIZE
    SAVINGS --> FINALIZE
    OVER --> FINALIZE

    FINALIZE --> HISTORY["Budget History"]
    FINALIZE --> ANALYTICS["Analytics"]

    HISTORY --> NEXT["NEXT PERIOD"]
```
---

# Design Specificaitons
## Color Palette
### **Primary & Accent Colors**
- **Primary Accent (Deep Rose/Burgundy)**: **#703848** – Used for primary buttons (+ EXPENSE, + NEW TRACKER), active badges, progress bar fills, and key call-outs.
- **Secondary Accent (Soft Mauve/Blush)**: **#A66B79** – Used for subtext, secondary button outlines, progress bar fills, and inactive toggle options.
- **Alert / Selection Dark**: **#582333** – Darker burgundy used for checked radio indicators, status pills, and heavy emphasis text.

### **Backgrounds & Glassmorphism**
- **Glass Container Fill**: **rgba(255, 255, 255, 0.45)** to **rgba(255, 255, 255, 0.65)** – Semi-transparent frosted white panels over the ambient backdrop.
- **Sub-Container / Card Fill**: **rgba(255, 255, 255, 0.25)** to **rgba(240, 220, 225, 0.4)** – Inner cards, inputs, and list containers.
- **Modal Overlay / Dropdown Shadow**: Soft rose-tinted box shadow: **0px 10px 30px** **rgba(100, 40, 60, 0.15)**.

### **Text Colors**
- **Primary Text (Dark Cocoa / Near Black)**: **#1E1014** – Main headers, amounts (₱8,500), and primary labels.
- **Secondary Text (Muted Mauve)**: **#7A5C66** – Subheadings, dates (THURSDAY, AUGUST 13), and secondary metadata.
---

## Typography
- **Primary Font Family**: Clean, geometric sans-serif (e.g., Inter, SF Pro Display / Text, or Plus Jakarta Sans).
- **Header Hierarchy & Styles**:
    - **App Logo / Brand**: Bold, Title Case (~22px, Semi-Bold/Bold).
    - **Page Title**: Bold, (~24px - 28px).
    - **Section Headers (Caps Style)**: Uppercase, Bold (~12px - 14px, tracking/letter-spacing: 0.08em), e.g., GOOD MORNING, THURSDAY, AUGUST 13, TODAY'S EXPENSES.
    - **Large Numeric Displays**: Extra Bold / Bold (~28px - 36px), used for primary numbers (₱8,500, 45 days left).
    - **Body & Table Text**: Regular / Medium (~13px - 15px), clean line height (~1.4).
---

## Layout & Structure
- **Sidebar Navigation (Desktop)**:
    - Vertical left-aligned menu featuring logo at top and menu items (Today, Calendar, Budget, Tasks, Progress) with vector icons.
    - Active state highlighted with soft fill or clear bolding.

- **Bottom Navigation Bar (Mobile)**:
    - 5-icon layout (Today, Calendar, Budget, Tasks, Progress) pinned to the bottom viewport.

- **Card Grid System**:
    - Modular content arranged in distinct rounded cards (Today's Expenses, Today's Tasks, Budget Allocation, etc.).
    - Equal spacing / gaps (~16px - 24px) between grid items.
---

## UI Components & Visual Elements
- **Glassmorphic Panels**:
    - **Backdrop filter**: blur(16px) to blur(24px).
    - **Border**: 1px solid rgba(255, 255, 255, 0.6).
    - **Border Radius**: 16px on main panels, 12px on inner cards, 20px+ (fully rounded) on buttons and pills.

- **Buttons**:
    - **Primary Action**: Solid deep mauve/burgundy background with white bold uppercase text (+ EXPENSE, + NEW TRACKER), fully rounded pill shape (border-radius: 9999px).
    - **Icon / Secondary Buttons**: Minimalist circular or rounded square translucent buttons.

- **Form Indicators & Statuses**:
    - **Radio / Status Circles**: Custom circular radio buttons for expense status (e.g., empty pink ring for Planned, solid deep burgundy circle with checkmark for Spent).
    - **Progress Bars**: Smooth, pill-shaped horizontal track with a solid gradient/colored fill showing percentage completion.
    - **Circular Progress Wheels**: Thin circular ring gauge used for countdown percentage completion (e.g., 5%).

- **Calendar Grid**:
    - Clean monthly grid matrix with minimal borders.
    - Days highlighted with soft rounded selection boxes and inline bullet badges showing activity.
