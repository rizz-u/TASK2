// ============================================================
// Task 2 – REST API with Node.js + Express.js
// CRUD: Create, Read, Update, Delete (in-memory store)
// ============================================================

const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');

const app  = express();
const PORT = process.env.PORT || 3000;

// ---------- MIDDLEWARE ----------
app.use(cors());              // Allow cross-origin requests
app.use(express.json());      // Parse incoming JSON body
app.use(morgan('dev'));        // HTTP request logger

// ---------- IN-MEMORY DATA STORE ----------
// (Replace with MongoDB/MySQL in production)
let students = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', course: 'Computer Science', marks: 89 },
  { id: 2, name: 'Bob Smith',     email: 'bob@example.com',   course: 'Mathematics',      marks: 74 },
  { id: 3, name: 'Carol White',   email: 'carol@example.com', course: 'Physics',           marks: 91 }
];

let nextId = 4;   // auto-increment counter

// ---------- HELPER: send standard JSON response ----------
const sendResponse = (res, status, message, data = null) => {
  const body = { status, message };
  if (data !== null) body.data = data;
  return res.status(status).json(body);
};

// ============================================================
// ROUTES
// ============================================================

// GET /  — Welcome / Health check
app.get('/', (req, res) => {
  res.json({
    message: 'Task 2 – Student REST API',
    endpoints: {
      'GET    /api/students'         : 'Get all students',
      'GET    /api/students/:id'     : 'Get student by ID',
      'POST   /api/students'         : 'Create a new student',
      'PUT    /api/students/:id'     : 'Update student (full)',
      'PATCH  /api/students/:id'     : 'Update student (partial)',
      'DELETE /api/students/:id'     : 'Delete a student',
      'GET    /api/students/search'  : 'Search by name (?name=)'
    }
  });
});

// ----------------------------------------------------------
// CREATE — POST /api/students
// ----------------------------------------------------------
app.post('/api/students', (req, res) => {
  const { name, email, course, marks } = req.body;

  // Validation
  if (!name || !email || !course) {
    return sendResponse(res, 400, 'name, email, and course are required.');
  }
  if (typeof marks !== 'undefined' && (marks < 0 || marks > 100)) {
    return sendResponse(res, 400, 'marks must be between 0 and 100.');
  }
  if (students.find(s => s.email === email)) {
    return sendResponse(res, 409, 'A student with this email already exists.');
  }

  const newStudent = {
    id:     nextId++,
    name:   name.trim(),
    email:  email.trim().toLowerCase(),
    course: course.trim(),
    marks:  marks !== undefined ? Number(marks) : 0
  };

  students.push(newStudent);
  return sendResponse(res, 201, 'Student created successfully.', newStudent);
});

// ----------------------------------------------------------
// READ ALL — GET /api/students
// ----------------------------------------------------------
app.get('/api/students', (req, res) => {
  // Optional query param: ?course=Mathematics
  const { course } = req.query;
  let result = students;

  if (course) {
    result = students.filter(s =>
      s.course.toLowerCase().includes(course.toLowerCase())
    );
  }

  return sendResponse(res, 200, `${result.length} student(s) found.`, result);
});

// ----------------------------------------------------------
// SEARCH — GET /api/students/search?name=alice
// (Must be defined BEFORE /:id route to avoid conflict)
// ----------------------------------------------------------
app.get('/api/students/search', (req, res) => {
  const { name } = req.query;
  if (!name) {
    return sendResponse(res, 400, 'Query parameter ?name= is required.');
  }
  const result = students.filter(s =>
    s.name.toLowerCase().includes(name.toLowerCase())
  );
  return sendResponse(res, 200, `${result.length} result(s) found.`, result);
});

// ----------------------------------------------------------
// READ ONE — GET /api/students/:id
// ----------------------------------------------------------
app.get('/api/students/:id', (req, res) => {
  const id      = parseInt(req.params.id);
  const student = students.find(s => s.id === id);

  if (!student) {
    return sendResponse(res, 404, `Student with id ${id} not found.`);
  }
  return sendResponse(res, 200, 'Student found.', student);
});

// ----------------------------------------------------------
// UPDATE FULL — PUT /api/students/:id
// ----------------------------------------------------------
app.put('/api/students/:id', (req, res) => {
  const id    = parseInt(req.params.id);
  const index = students.findIndex(s => s.id === id);

  if (index === -1) {
    return sendResponse(res, 404, `Student with id ${id} not found.`);
  }

  const { name, email, course, marks } = req.body;

  if (!name || !email || !course) {
    return sendResponse(res, 400, 'name, email, and course are required for full update.');
  }

  students[index] = {
    id,
    name:   name.trim(),
    email:  email.trim().toLowerCase(),
    course: course.trim(),
    marks:  marks !== undefined ? Number(marks) : students[index].marks
  };

  return sendResponse(res, 200, 'Student updated successfully.', students[index]);
});

// ----------------------------------------------------------
// UPDATE PARTIAL — PATCH /api/students/:id
// ----------------------------------------------------------
app.patch('/api/students/:id', (req, res) => {
  const id    = parseInt(req.params.id);
  const index = students.findIndex(s => s.id === id);

  if (index === -1) {
    return sendResponse(res, 404, `Student with id ${id} not found.`);
  }

  // Merge only the fields provided
  students[index] = { ...students[index], ...req.body, id };

  return sendResponse(res, 200, 'Student partially updated.', students[index]);
});

// ----------------------------------------------------------
// DELETE — DELETE /api/students/:id
// ----------------------------------------------------------
app.delete('/api/students/:id', (req, res) => {
  const id    = parseInt(req.params.id);
  const index = students.findIndex(s => s.id === id);

  if (index === -1) {
    return sendResponse(res, 404, `Student with id ${id} not found.`);
  }

  const deleted = students.splice(index, 1)[0];   // remove from array
  return sendResponse(res, 200, 'Student deleted successfully.', deleted);
});

// ---------- 404 HANDLER (unknown routes) ----------
app.use((req, res) => {
  sendResponse(res, 404, `Route ${req.method} ${req.originalUrl} not found.`);
});

// ---------- GLOBAL ERROR HANDLER ----------
app.use((err, req, res, next) => {
  console.error(err.stack);
  sendResponse(res, 500, 'Internal Server Error.');
});

// ---------- START SERVER ----------
app.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`📖 API Docs: http://localhost:${PORT}/\n`);
});
