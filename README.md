# TaskFlow — Android App Development Winter Internship

**TaskFlow** is a lightweight, offline-first daily to-do list and reminder application for Android, planned and developed as part of the **YuvaIntern Android App Development Winter Internship** (25 December 2026 – 22 January 2027).

The full Week 1 planning report is available here: **[`Week-1/Week1_Plan_Your_App_TaskFlow.docx`](./Week-1/Week1_Plan_Your_App_TaskFlow.docx)**.

---

## Table of Contents

1. [About TaskFlow](#about-taskflow)
2. [Problem Statement](#problem-statement)
3. [Target Users](#target-users)
4. [Play Store Research & Market Gaps](#play-store-research--market-gaps)
5. [Planned Features & v1.0 (MVP) Scope](#planned-features--v10-mvp-scope)
6. [Planned Screens & Navigation](#planned-screens--navigation)
7. [Technical Stack & Architecture](#technical-stack--architecture)
8. [Four-Week Development Roadmap](#four-week-development-roadmap)
9. [Repository Structure](#repository-structure)
10. [References](#references)

---

## About TaskFlow

TaskFlow is designed to do one job well: help people capture daily tasks quickly, organize them without clutter, and receive timely local reminders — **without requiring an account, an internet connection, or a paid subscription**.

The application stores all data locally on the user's device using Android's Room (SQLite) library and schedules reminders through `AlarmManager`. This keeps the app fast to open, completely free of ads or upgrade prompts, and reliable even in low-connectivity environments such as classrooms, hostels, or commutes.

### Design Principles

- **Zero sign-up friction:** Opening the app lands directly on the **Today** task list with no login wall or onboarding carousel.
- **Free, offline reminders:** Scheduled notifications run locally on the device rather than behind a subscription paywall or cloud service.
- **Focused, minimal layout:** Clean lists, clear priority labels, and a small number of tabs instead of crowded calendars, timers, or extra dashboards.

---

## Problem Statement

Many students and everyday Android users rely on plain notes apps or messages to themselves to keep track of assignments, chores, and errands. When they move to dedicated to-do apps on the Play Store, they commonly run into one of two issues:

1. **Essential features sit behind paywalls:** Basic needs like reminders, custom filters, or unlimited lists are often restricted to paid subscriptions.
2. **Unnecessary complexity or forced logins:** Some apps pack too many modules onto a small mobile screen, while free alternatives often require creating a cloud account just to keep a local checklist.

As a result, users either miss deadlines because plain notes cannot send alerts, or abandon overly complex task apps after a few days. **TaskFlow** addresses this gap by combining fast task entry, clear priority labels, simple category grouping, and free offline reminders in a single straightforward Android app.

---

## Target Users

| User Group | Typical Things They Track | What Matters Most |
| --- | --- | --- |
| **College & School Students** | Assignments, lab submissions, exam revision checklists, project deadlines | Works offline in hostels or classrooms, free reminders, clear priority order |
| **Interns & Young Professionals** | Daily internship deliverables, meeting follow-ups, personal errands | Fast task entry in a few seconds and a focused **Today** view without clutter |
| **Everyday Android Users** | Grocery lists, bill due dates, medicine reminders, household chores | No account sign-up required; simple layout that sends alerts on time |

---

## Play Store Research & Market Gaps

Before defining TaskFlow, three leading Android apps in the **To-Do List & Task Management** category were studied using Google Play Store listings and recurring user review feedback (reviewed December 2026).

| Application | Rating (Reviews) | Installs | Pricing | Main Strengths (Likes) | Common Complaints (Dislikes) |
| --- | --- | --- | --- | --- | --- |
| **[Todoist](https://play.google.com/store/apps/details?id=com.todoist)**<br>Doist Inc. | 4.6 / 5 (~310K+) | 50M+ | Freemium (Pro) | Natural-language quick entry; clean, fast UI; cross-platform sync & widgets | Free plan capped at 5 projects; reminders, custom filters & full calendar paywalled; frequent upgrade prompts & rising cost |
| **[TickTick](https://play.google.com/store/apps/details?id=com.ticktick.task)**<br>Appest Inc. | 4.6–4.7 / 5 (~150K+) | 10M+ | Freemium (Premium) | All-in-one suite (tasks, calendar, habits, Pomodoro); smart date parsing; strong widgets | Full calendar & higher limits require Premium; crowded interface & learning curve; battery savers occasionally delay reminders |
| **[Microsoft To Do](https://play.google.com/store/apps/details?id=com.microsoft.todos)**<br>Microsoft Corp. | 4.6 / 5 (~478K+) | 10M+ | Free, no ads | Completely free with no ads; calm **My Day** daily planner; dark mode & actionable notifications | Mandatory Microsoft account login; limited organization (no tags, priority levels, or nested subtasks); basic widgets |

### Key Gaps TaskFlow Targets

- **Paywalled essentials:** Unlike Todoist and TickTick, core reminders and task lists stay free with no project caps.
- **Interface clutter:** Unlike all-in-one suites, TaskFlow keeps only the screens needed to plan and finish daily work.
- **Mandatory sign-in:** Unlike Microsoft To Do, TaskFlow runs locally without forcing a cloud account.
- **Missing basic priorities:** TaskFlow adds straightforward `High` / `Medium` / `Low` priority labels that Microsoft To Do omits.

---

## Planned Features & v1.0 (MVP) Scope

Six features are planned for TaskFlow overall. To keep the four-week internship deliverable focused, testable, and stable, **three features are scoped as Must-Have for Version 1.0 (MVP)** and the remaining three are queued for **Version 2.0**.

### Version 1.0 — Must-Have (MVP)

| ID | Feature | Description | Why It Is in v1.0 |
| --- | --- | --- | --- |
| **F1** | **Task Management (CRUD & Priority)** | Create, edit, mark complete, and delete tasks with a title, optional short notes, due date, and priority level (`High`, `Medium`, `Low`). | Core foundation — a to-do app cannot function without reliable task creation, updates, and completion. |
| **F2** | **Local Due-Date Reminders** | Schedule offline Android notifications using `AlarmManager` and `NotificationChannel`, with notification actions to **Mark Done** or **Snooze**. | Directly solves missed deadlines and provides the free reminder experience users complain about losing in competing apps. |
| **F3** | **Categories & "Today" Smart View** | Organize tasks into `Study`, `Work`, `Personal`, and `Errands`, plus a focused **Today** view showing only due-today and overdue tasks. | Prevents one long flat list from feeling overwhelming and encourages realistic daily planning. |

### Version 2.0 — Planned Later

| ID | Feature | Description | Why It Is Deferred |
| --- | --- | --- | --- |
| **F4** | **Recurring Tasks & Routines** | Automatically repeat tasks daily, on weekdays, or weekly for recurring classes, habits, or bill payments. | Easier and safer to build once single-task storage and one-time alarm scheduling are fully verified. |
| **F5** | **Search, Sort & Filter** | Keyword search bar paired with sorting by due date, priority level, or completion status. | Becomes valuable once users build up larger backlogs (30+ tasks); secondary for an initial MVP launch. |
| **F6** | **Home Screen Widget & Dark Mode** | Compact Material 3 home screen widget displaying today's top tasks with quick check-off, plus a manual Light/Dark theme toggle. | Polish and convenience enhancements best completed after core app testing is finished. |

---

## Planned Screens & Navigation

TaskFlow v1.0 is organized around four focused screens:

| Screen | Purpose | Main UI Elements |
| --- | --- | --- |
| **Today (Home)** | Show tasks that need attention today | Overdue section, due-today checklist, priority tags, and `+ Add` floating action button |
| **Add / Edit Task** | Create a new task or update an existing one | Title field, optional notes, category selector, priority option, and date/time picker |
| **Categories** | Browse tasks grouped by topic | `Study`, `Work`, `Personal`, and `Errands` groups with pending task counts |
| **Completed** | Review finished tasks | List of checked-off items with restore or permanent delete options |

---

## Technical Stack & Architecture

Planned implementation for Weeks 2–4:

| Layer | Technology | Role in TaskFlow |
| --- | --- | --- |
| **Language & IDE** | Kotlin, Android Studio (Gradle) | Native Android development |
| **UI Layer** | Material Design 3, XML layouts, ViewBinding | Clean, accessible, responsive screens |
| **Architecture** | MVVM (`ViewModel` + Kotlin `Flow`) | Clear separation between UI and data logic |
| **Local Storage** | Room Database (SQLite) | Persistent, 100% offline task and category storage |
| **Notifications** | `AlarmManager` + `NotificationManager` | Scheduled local reminders with Done/Snooze actions |

```text
UI (Activities / Fragments / ViewBinding)
   └── ViewModel (State & Actions via Flow)
          ├── Room Repository (Local SQLite CRUD)
          └── Reminder Scheduler (AlarmManager -> BroadcastReceiver -> NotificationManager)
```

---

## Four-Week Development Roadmap

| Week | Dates | Milestone | Planned Deliverables | Status |
| --- | --- | --- | --- | --- |
| **Week 1** | 25–31 Dec 2026 | Research & Planning | Play Store study of 3 apps, TaskFlow concept, 6 features, and 3 MVP selections | Completed |
| **Week 2** | 01–07 Jan 2027 | Project Setup & CRUD | Android Studio project, Room DB schema, Material 3 layouts, and **F1** Task CRUD | Upcoming |
| **Week 3** | 08–14 Jan 2027 | Reminders & Views | Implement **F2** local notifications (Done/Snooze) and **F3** Categories / Today view | Planned |
| **Week 4** | 15–22 Jan 2027 | Testing & Submission | Test offline use and reminder reliability, polish code, build APK, update GitHub | Planned |

---

## Repository Structure

```text
Android-App-Development-Winter-Internship/
├── README.md                                  # Project overview and TaskFlow documentation
└── Week-1/
    ├── README.md                              # Week 1 deliverable summary
    ├── Week1_Plan_Your_App_TaskFlow.docx      # 3-page Word report (Play Store study & MVP plan)
    └── build_docx.js                          # Node.js script used to generate the .docx report
```

---

## References

1. Doist Inc. *Todoist: To Do List & Calendar*. Google Play Store. https://play.google.com/store/apps/details?id=com.todoist
2. Appest Inc. *TickTick: To Do List & Calendar*. Google Play Store. https://play.google.com/store/apps/details?id=com.ticktick.task
3. Microsoft Corporation. *Microsoft To Do: Lists & Tasks*. Google Play Store. https://play.google.com/store/apps/details?id=com.microsoft.todos
