# Event Registration System — Assignment Report

**Course:** Web Programming  
**Course Code:** CSE0613314/329  
**Term:** Autumn 2026  
**Student Name:** [Your name]  
**Student ID:** [Your ID]  
**Submission Date:** [Date]

## 1. System Overview

The Event Registration System is a web application developed using HTML, CSS, Vanilla JavaScript, Node.js, Express.js and MongoDB. It provides event-management features for administrators and event-registration features for users.

### 1.1 Main Features

- Admin: add, view, update and delete events.
- User: register, log in, view events, register for events and cancel registrations.
- Seat management: available seats decrease on successful registration and increase on cancellation.
- Access control: only administrators can manage events; users can access only their own registrations.
- Validation: browser-side and server-side validation.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Authentication | Express Session |
| Password hashing | bcrypt |
| Version control | Git and GitHub |
| Hosting | [Complete after deployment] |

## 3. Database Design

### Users collection

| Field | Description |
|---|---|
| name | User's display name |
| email | Unique email address |
| passwordHash | bcrypt password hash |
| role | `user` or `admin` |

### Events collection

| Field | Description |
|---|---|
| title | Event title |
| description | Event description |
| date | Event date and time |
| venue | Event venue |
| seatLimit | Maximum number of seats |
| seatsAvailable | Remaining seats |
| createdBy | Admin user reference |

### Registrations collection

| Field | Description |
|---|---|
| user | Registered user reference |
| event | Event reference |
| timestamps | Registration creation time |

A unique compound index on `(user, event)` prevents duplicate registrations.

## 4. Route List

Copy the API route table from README.md and explain any additional routes you implemented.

## 5. Screenshots

Insert your own screenshots after running the application:
1. Home / event listing
2. Registration page
3. Login page
4. User dashboard / registrations
5. Admin dashboard
6. Add or edit event
7. Successful registration and updated seat count
8. Validation or access-denied example

## 6. Security Threat Analysis

| Threat | Risk in this system | Prevention implemented |
|---|---|---|
| Cross-Site Scripting (XSS) | Malicious event text could execute in a visitor's browser if inserted as HTML. | Frontend uses `textContent`; Helmet CSP restricts script sources. |
| NoSQL Injection | Untrusted query operators could alter database queries. | Server uses fixed query structures, validates input types and IDs, and does not accept user-supplied query objects. |
| Weak Authentication | Plain-text passwords or long-lived predictable sessions could expose accounts. | bcrypt hashing, session regeneration, HttpOnly cookie, session expiry and rate limiting. |
| Broken Access Control | A user could attempt admin actions or access another user's registration. | Server-side admin middleware and ownership filtering on cancellation. |
| Missing Input Validation | Invalid or oversized input could corrupt data or cause errors. | Browser constraints plus server-side type, length, date and numeric validation. |
| CSRF | A malicious site could try to trigger an authenticated state-changing request. | Session-bound CSRF token required in `X-CSRF-Token` for state-changing API requests. |

For each row, include the relevant source-code file/route and a screenshot or test result from your own execution.

## 7. Git History Summary

| Commit hash | Change | Evidence |
|---|---|---|
| [Hash 1] | Initial working version | [GitHub commit URL] |
| [Hash 2] | [Your first meaningful improvement] | [GitHub commit URL] |
| [Hash 3] | [Your second meaningful improvement] | [GitHub commit URL] |

Use actual commits and hashes. Do not claim changes that were not implemented.

## 8. Deployment

**Platform:** [Render or selected platform]  
**Live URL:** [Insert deployed URL]  
**GitHub Repository:** [Insert repository URL]

Summarize the actual deployment steps and environment variables configured. Do not include secret values.

## 9. Problems Faced

[Describe problems you actually faced and how you solved them.]

## 10. Conclusion

[Summarize the completed system, its main functions, security controls and possible future improvements.]
