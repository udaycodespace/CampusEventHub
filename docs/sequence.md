# Key workflows

This sequence documents the implemented event discovery and registration flow. API paths include the `/api` prefix used by the web client.

## Discover and register

```mermaid
sequenceDiagram
  autonumber
  actor Student
  participant Web as React web app
  participant API as Express API
  participant DB as MongoDB
  participant Notify as Notification and email services

  Student->>Web: Browse events
  Web->>API: GET /api/events
  API->>DB: Query events
  DB-->>API: Matching events
  API-->>Web: Event list
  Web-->>Student: Render event list and details

  Student->>Web: Register for an event
  Web->>API: POST /api/registrations/register/{eventId}<br/>with authentication cookie
  API->>DB: Check event, capacity, and existing registration
  alt A spot is available
    API->>DB: Increment participants and create approved registration
    API->>Notify: Send confirmation notification and email
    API-->>Web: 201 registration confirmed
  else Event is full
    API->>DB: Create waitlisted registration with position
    API->>Notify: Send waitlist notification and email
    API-->>Web: 201 waitlist position
  end
  Web-->>Student: Show confirmed or waitlisted status
```

Event browsing is available without a signed-in account. Registration requires an authenticated `student`. A registration with a free spot is confirmed immediately; if the event is full, the student is placed on its waitlist.

## Cancellation and waitlist promotion

When a student cancels a confirmed registration before the cancellation cutoff, the API removes the registration and decrements the participant count. If a waitlisted student is next, that registration is promoted to approved, the waitlist is resequenced, and the promoted student is notified by email and in-app notification. A student can also leave the waitlist, which resequences the remaining positions.

## Reminders, attendance, and feedback

- Scheduled jobs send email and in-app notifications to confirmed registrants 24 hours and 1 hour before an approved event starts.
- After an event, the college admin who owns it or an admin can mark an approved registration as `attended` or `no_show` from the registration-management flow.
- Feedback is available after the event for students whose registration is marked `attended`.

Attendance is marked through the registration API; this workflow does not describe QR check-in. No QR check-in route or implementation was found in the current app.

## Relevant API routes

| Action | Route |
| --- | --- |
| Browse events | `GET /api/events` |
| Read an event | `GET /api/events/:id` |
| Register for an event | `POST /api/registrations/register/:eventId` |
| Read the current student's registrations | `GET /api/registrations/my` |
| Cancel a registration | `DELETE /api/registrations/:id` |
| Mark attendance | `PATCH /api/registrations/:id/attendance` |
| Submit event feedback | `POST /api/feedback` |
