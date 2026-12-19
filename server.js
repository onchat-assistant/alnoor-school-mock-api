/*
 * Al Noor International School - mock API for the Smart School Assistant demo.
 *
 * Every response below is SAMPLE DATA. Nothing here talks to a real school system.
 * Implements Section 14 of the build spec (plus the paths the flows call).
 * Base path: /v1  (paths are also served without the /v1 prefix).
 * Any path that is not listed returns {"status":"ok"}.
 *
 * No dependencies. Start with: node server.js  (PORT env optional, default 10000)
 */

const http = require('http');

const PORT = process.env.PORT || 10000;

const STUDENT = {
  student_name: 'Omar Hassan',
  grade_level: 'Grade 7',
  class_section: '7-B',
  class_teacher_phone: '+201000000001',
  bus_number: '12',
  fees_total: 30000,
  fees_paid: 20000,
  fees_balance: 10000,
  fees_due_date: '15/01/2027',
};

const STAFF = {
  TCH2001: { name: 'Ms. Sara Adel', role: 'Teacher', class_section: '7-B' },
  MGR1001: { name: 'Dr. Ahmed Fathy', role: 'Manager' },
};

const CLASS_STUDENTS = [
  { name: 'Omar Hassan', student_id: 'STU10234' },
  { name: 'Laila Mostafa', student_id: 'STU10235' },
  { name: 'Youssef Kamal', student_id: 'STU10236' },
  { name: 'Nour Ali', student_id: 'STU10237' },
  { name: 'Karim Samir', student_id: 'STU10238' },
];

const TIMETABLE = [
  { time: '8:00', subject: 'Math' },
  { time: '8:45', subject: 'Arabic' },
  { time: '9:30', subject: 'Science' },
  { time: '10:30', subject: 'English' },
  { time: '11:15', subject: 'Art' },
];

const EXAMS = [
  { subject: 'Math', date: '12/01/2027' },
  { subject: 'Science', date: '14/01/2027' },
  { subject: 'Arabic', date: '16/01/2027' },
];

const ANNOUNCEMENTS = [
  { title: 'Parent meeting', date: '05/01/2027' },
  { title: 'Sports day', date: '20/01/2027' },
  { title: 'Mid-term exams', date: '12/01/2027' },
];

// ---------------------------------------------------------------- helpers

function send(res, status, body, extraHeaders) {
  const payload = typeof body === 'string' ? body : JSON.stringify(body);
  const headers = Object.assign(
    {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'X-Sample-Data': 'true',
    },
    extraHeaders || {}
  );
  res.writeHead(status, headers);
  res.end(payload);
}

// Next `n` school days (Sunday-Thursday), starting from today in Cairo time.
function nextSchoolDays(n) {
  const now = new Date(Date.now() + 2 * 60 * 60 * 1000); // UTC+2
  const days = [];
  let cursor = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  while (days.length < n) {
    const dow = cursor.getUTCDay(); // 0 = Sunday
    if (dow !== 5 && dow !== 6) {
      const dd = String(cursor.getUTCDate()).padStart(2, '0');
      const mm = String(cursor.getUTCMonth() + 1).padStart(2, '0');
      const yyyy = cursor.getUTCFullYear();
      days.push({ date: `${dd}/${mm}/${yyyy}`, day: names[dow], dow });
    }
    cursor = new Date(cursor.getTime() + 24 * 60 * 60 * 1000);
  }
  return days;
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1e6) req.destroy();
    });
    req.on('end', () => resolve(data));
    req.on('error', () => resolve(''));
  });
}

// ---------------------------------------------------------------- routes

const INDEX = {
  service: 'Al Noor International School - mock API (SAMPLE DATA)',
  note: 'All values are sample data for a demo. No real student, staff or payment records.',
  base_path: '/v1',
  endpoints: [
    'GET /students/STU10234',
    'GET /staff/TCH2001',
    'GET /staff/MGR1001',
    'GET /attendance?student_id=STU10234&date=today',
    'POST /absences',
    'GET /grades?student_id=STU10234&term=Term 1',
    'GET /fees/STU10234',
    'POST /payments/confirm',
    'GET /timetable?class=7-B&day=today',
    'GET /exams?class=7-B',
    'GET /bus/12',
    'GET /announcements?limit=3',
    'GET /admissions/Grade 1-3',
    'GET /tours/slots',
    'POST /tours',
    'GET /classes/7-B/students',
    'POST /attendance/bulk',
    'GET /kpis/today',
    'GET /tickets/summary',
    'GET /health',
  ],
  unmatched: 'any other path returns {"status":"ok"}',
};

async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');
  let path = decodeURIComponent(url.pathname);
  const q = url.searchParams;

  if (path === '/' || path === '/index.json') return send(res, 200, INDEX);
  if (path === '/health') return send(res, 200, { status: 'ok', service: 'alnoor-school-mock-api', sample_data: true });

  // Serve the same routes with or without the /v1 prefix.
  if (path === '/v1') path = '/';
  else if (path.startsWith('/v1/')) path = path.slice(3);

  // tolerate a trailing slash: /v1/students/STU10234/ behaves like /students/STU10234
  if (path.length > 1 && path.endsWith('/')) path = path.replace(/\/+$/, '');

  if (path === '' || path === '/') return send(res, 200, INDEX);

  const method = req.method === 'HEAD' ? 'GET' : req.method.toUpperCase();
  if (method === 'OPTIONS') return send(res, 204, '');

  // ---- students
  let m = path.match(/^\/students\/([^/]+)$/);
  if (m && method === 'GET') {
    const id = m[1].toUpperCase();
    if (id === 'STU10234') return send(res, 200, STUDENT);
    return send(res, 404, { error: 'not_found', message: 'No student with this ID (sample data).' });
  }

  // ---- staff
  m = path.match(/^\/staff\/([^/]+)$/);
  if (m && method === 'GET') {
    const id = m[1].toUpperCase();
    if (STAFF[id]) return send(res, 200, STAFF[id]);
    return send(res, 404, { error: 'not_found', message: 'No staff member with this ID (sample data).' });
  }
  if (path === '/staff' && method === 'GET') {
    return send(res, 200, { staff: Object.entries(STAFF).map(([id, s]) => Object.assign({ staff_id: id }, s)) });
  }

  // ---- attendance
  if (path === '/attendance' && method === 'GET') {
    return send(res, 200, { status: 'Present', month_absences: 2 });
  }
  if (path === '/attendance/bulk' && method === 'POST') {
    await readBody(req);
    return send(res, 200, { present: 4, absent: 1 });
  }
  if (path === '/absences' && method === 'POST') {
    await readBody(req);
    return send(res, 200, { reference: 'ABS-48213' });
  }

  // ---- grades
  if (path === '/grades' && method === 'GET') {
    return send(res, 200, {
      term: q.get('term') || 'Term 1',
      subjects: { Math: 88, Science: 45, Arabic: 92, English: 79 },
      average: 76,
    });
  }

  // ---- fees
  m = path.match(/^\/fees\/([^/]+)$/);
  if (m && method === 'GET') {
    return send(res, 200, {
      fees_total: STUDENT.fees_total,
      fees_paid: STUDENT.fees_paid,
      fees_balance: STUDENT.fees_balance,
      fees_due_date: STUDENT.fees_due_date,
    });
  }
  if (path === '/payments/confirm' && method === 'POST') {
    await readBody(req);
    return send(res, 200, { status: 'success', amount: 10000, receipt: 'RCPT-90311' });
  }

  // ---- timetable and exams
  if (path === '/timetable' && method === 'GET') {
    return send(res, 200, {
      class_section: q.get('class') || q.get('staff_id') || '7-B',
      day: q.get('day') || 'today',
      classes: TIMETABLE,
      summary: TIMETABLE.map((c) => `${c.time} ${c.subject}`).join(', '),
    });
  }
  if (path === '/exams' && method === 'GET') {
    return send(res, 200, {
      class_section: q.get('class') || '7-B',
      exams: EXAMS,
      summary: EXAMS.map((e) => `${e.subject} \u2013 ${e.date}`).join(', '),
    });
  }

  // ---- bus
  m = path.match(/^\/bus\/([^/]+)$/);
  if (m && method === 'GET') {
    return send(res, 200, { bus_number: m[1], eta: 10, location: 'Nasr City, Abbas El Akkad St.' });
  }

  // ---- announcements
  if (path === '/announcements' && method === 'GET') {
    const limit = Math.max(0, parseInt(q.get('limit') || '3', 10) || 3);
    const items = ANNOUNCEMENTS.slice(0, limit);
    return send(res, 200, {
      announcements: items,
      summary: items.map((a) => `${a.title} \u2013 ${a.date}`).join('; '),
    });
  }

  // ---- admissions
  m = path.match(/^\/admissions\/(.+)$/);
  if (m && method === 'GET') {
    return send(res, 200, { grade: m[1], fees: 28000, seats: 6 });
  }

  // ---- tours
  if (path === '/tours/slots' && method === 'GET') {
    const days = nextSchoolDays(3);
    return send(res, 200, {
      days: days.map((d) => `${d.day} ${d.date}`),
      slots: days.map((d) => ({ date: d.date, day: d.day, times: ['9:00 AM', '11:00 AM', '1:00 PM'] })),
    });
  }
  if (path === '/tours' && method === 'POST') {
    await readBody(req);
    return send(res, 200, { tour_id: 'TR-1182' });
  }

  // ---- classes
  m = path.match(/^\/classes\/([^/]+)\/students$/);
  if (m && method === 'GET') {
    return send(res, 200, {
      class_section: m[1],
      count: CLASS_STUDENTS.length,
      students: CLASS_STUDENTS,
      names: CLASS_STUDENTS.map((s) => s.name),
    });
  }

  // ---- manager dashboard
  if (path === '/kpis/today' && method === 'GET') {
    return send(res, 200, {
      attendance_percent: 94,
      absences: 37,
      open_tickets: 12,
      overdue_fees_egp: 185000,
      payments_today_egp: 42000,
      new_leads: 9,
      tours_booked: 4,
      parent_rating: 4.6,
    });
  }
  if (path === '/tickets/summary' && method === 'GET') {
    return send(res, 200, {
      open: 12,
      closed_this_week: 48,
      oldest_open_days: 2,
      top_topics: [
        { topic: 'Transport', count: 5 },
        { topic: 'Fees', count: 4 },
        { topic: 'Academic', count: 3 },
      ],
      summary: 'Open: 12 | Closed this week: 48\nOldest open: 2 days\nTop topics: Transport (5), Fees (4), Academic (3)',
    });
  }

  // ---- everything else
  if (method === 'POST') await readBody(req);
  return send(res, 200, { status: 'ok' });
}

const server = http.createServer((req, res) => {
  route(req, res).catch((err) => {
    send(res, 500, { status: 'error', message: String(err && err.message ? err.message : err) });
  });
});

server.listen(PORT, () => {
  console.log(`alnoor mock API (sample data) listening on ${PORT}`);
});
