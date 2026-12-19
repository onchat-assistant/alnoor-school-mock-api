# Al Noor School - mock API (sample data)

Mock backend for the "Smart School Assistant" demo. Implements Section 14 of the build spec.
**All values are sample data** - no real students, staff, fees or payments.

- Runtime: Node 18+, no dependencies.
- Start: `node server.js` (honours `PORT`, default 10000).
- Base path: `/v1`. Paths are also served without the `/v1` prefix.
- Auth: the flows send `Authorization: Token demo-token-123`. The server accepts it and does not require it, so a mis-set header cannot break a demo.
- Unmatched paths return `{"status":"ok"}`.

Every endpoint that takes an identifier accepts it **in the query string as well as in the path**, because the
flow engine interpolates tokens in a query string but not in a path segment:

| Path form | Query form |
|---|---|
| /v1/students/STU10234 | /v1/students?student_id=STU10234 (or ?id=) |
| /v1/staff/TCH2001 | /v1/staff?staff_id=TCH2001 (or ?id=) |
| /v1/fees/STU10234 | /v1/fees?student_id=STU10234 |
| /v1/bus/12 | /v1/bus?bus_number=12 |
| /v1/admissions/Grade 1-3 | /v1/admissions?grade=Grade 1-3 |
| /v1/classes/7-B/students | /v1/classes/students?class=7-B |

An identifier that arrives empty falls back to the demo record (STU10234, TCH2001, bus 12, Grade 1-3) so a
token that fails to interpolate still returns data instead of the catch-all.

| Method & path | Response |
|---|---|
| GET /v1/students/STU10234 | student record (name, grade, class, teacher phone, bus, fees) |
| GET /v1/staff/TCH2001 | `{"name":"Ms. Sara Adel","role":"Teacher","class_section":"7-B"}` |
| GET /v1/staff/MGR1001 | `{"name":"Dr. Ahmed Fathy","role":"Manager"}` |
| GET /v1/attendance | `{"status":"Present","month_absences":2}` |
| POST /v1/absences | `{"reference":"ABS-48213"}` |
| GET /v1/grades | subjects + average (echoes `term`) |
| GET /v1/fees/STU10234 | fee fields |
| POST /v1/payments/confirm | `{"status":"success","amount":10000,"receipt":"RCPT-90311"}` |
| GET /v1/timetable | 5 classes + summary string |
| GET /v1/exams | 3 exams + summary string |
| GET /v1/bus/12 | `{"eta":10,"location":"Nasr City, Abbas El Akkad St."}` |
| GET /v1/announcements | 3 announcements + summary string |
| GET /v1/admissions/{grade} | `{"fees":28000,"seats":6}` |
| GET /v1/tours/slots | next 3 school days (Sun-Thu) |
| POST /v1/tours | `{"tour_id":"TR-1182"}` |
| GET /v1/classes/7-B/students | 5 students |
| POST /v1/attendance/bulk | `{"present":4,"absent":1}` |
| GET /v1/kpis/today | dashboard figures |
| GET /v1/tickets/summary | ticket figures |

Deployed on Render as a Node web service (free plan). Free instances sleep when idle; the first request after a quiet period takes ~30-50s to wake, so warm it before recording.
