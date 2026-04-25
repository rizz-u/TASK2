# Task 2 – REST API (Node.js + Express.js)

## Setup & Run

```bash
npm install       # install dependencies
npm start         # run server  →  http://localhost:3000
npm run dev       # run with nodemon (auto-restart on changes)
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API info & route list |
| GET | `/api/students` | Get all students |
| GET | `/api/students/:id` | Get student by ID |
| GET | `/api/students/search?name=` | Search by name |
| POST | `/api/students` | Create a student |
| PUT | `/api/students/:id` | Full update |
| PATCH | `/api/students/:id` | Partial update |
| DELETE | `/api/students/:id` | Delete student |

---

## Test with curl

### CREATE
```bash
curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{"name":"David Roy","email":"david@example.com","course":"Biology","marks":82}'
```

### READ ALL
```bash
curl http://localhost:3000/api/students
```

### READ ONE
```bash
curl http://localhost:3000/api/students/1
```

### UPDATE (PUT)
```bash
curl -X PUT http://localhost:3000/api/students/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice Johnson","email":"alice@example.com","course":"Data Science","marks":95}'
```

### PARTIAL UPDATE (PATCH)
```bash
curl -X PATCH http://localhost:3000/api/students/1 \
  -H "Content-Type: application/json" \
  -d '{"marks":98}'
```

### DELETE
```bash
curl -X DELETE http://localhost:3000/api/students/2
```

### SEARCH
```bash
curl "http://localhost:3000/api/students/search?name=alice"
```

---

## Sample Response Format

```json
{
  "status": 200,
  "message": "Student found.",
  "data": {
    "id": 1,
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "course": "Computer Science",
    "marks": 89
  }
}
```

## Dependencies

- **express** – Web framework for routing and middleware
- **cors** – Enables cross-origin resource sharing
- **morgan** – HTTP request logger (dev mode)
- **nodemon** *(dev)* – Auto-restarts server on file changes
