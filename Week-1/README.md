# TaskFlow — Android App Development Winter Internship (Week 1)

This repository documents the planning and development of **TaskFlow**, an offline-first, ad-free daily task and reminder Android application built for the **YuvaIntern Android App Development Winter Internship** (25 Dec 2026 – 22 Jan 2027).

## Week 1: Plan Your App
- **Report Document:** [Week1_Plan_Your_App_TaskFlow.docx](./Week1_Plan_Your_App_TaskFlow.docx) (3-page Word report)
- **Category Studied:** To-Do List & Task Management Apps on Google Play Store
- **Apps Analyzed:**
  1. [Todoist: To Do List & Calendar](https://play.google.com/store/apps/details?id=com.todoist)
  2. [TickTick: To Do List & Calendar](https://play.google.com/store/apps/details?id=com.ticktick.task)
  3. [Microsoft To Do: Lists & Tasks](https://play.google.com/store/apps/details?id=com.microsoft.todos)

## Planned Features (6) & Version 1.0 MVP
| ID | Feature | Release |
|---|---|---|
| F1 | Task Management (CRUD + Priority & Due Date) | **MUST — v1.0** |
| F2 | Local Due-Date & Time Reminders (AlarmManager) | **MUST — v1.0** |
| F3 | Categories & "Today" Smart View | **MUST — v1.0** |
| F4 | Recurring Tasks & Quick-Repeat Routines | Future — v2.0 |
| F5 | Search, Sort & Filter | Future — v2.0 |
| F6 | Home Screen Widget & Dark Mode Toggle | Future — v2.0 |

## Planned Tech Stack (Weeks 2–4)
- **Language:** Kotlin
- **UI:** Material Design 3 (XML + ViewBinding)
- **Local Storage:** Room Database (SQLite, offline-first)
- **Architecture:** MVVM (ViewModel + Flow)
- **Notifications:** Android `AlarmManager` & `NotificationManager`

## Roadmap
- **Week 1:** Play Store research, app idea, 6 features & 3 MVP priorities *(Done)*
- **Week 2:** Android Studio setup, Room DB schema & Task CRUD UI
- **Week 3:** Local notifications & Categories / "Today" smart view
- **Week 4:** Testing, polish, APK build & final GitHub submission
