# Assignment 2 — Contacts API with Express

| | |
|---|---|
| Full name | Rustem Gazymbekov |
| Group | SE-2535 |
| Last digit of student ID | 8 |
| Variant | 8 — Contacts, `/api/contacts`, filter by `group` |

The API from Assignment 1 rebuilt with Express 5 in an MVC-style structure. Logging, request IDs, validation and error handling are written by hand. Data is stored in `data/contacts.json`.

## Install and run

Node.js 22 or newer is required.

```bash
npm install
npm start        # node src/server.js
npm run dev      # node --watch src/server.js, restarts on code changes
```

The server listens on `process.env.PORT`, or on `3000` if it is not set.

## Endpoints

| Method | Path | Action | Success | Errors |
|---|---|---|---|---|
| GET | `/` | API info | 200 | — |
| GET | `/api/contacts` | List contacts, optional filter `?group=work` (exact match, case-insensitive) | 200 | — |
| GET | `/api/contacts/:id` | Get one contact | 200 | 404 |
| POST | `/api/contacts` | Create a contact | 201 + `Location` | 400 |
| PUT | `/api/contacts/:id` | Replace a contact, all required fields must be sent | 200 | 400, 404 |
| PATCH | `/api/contacts/:id` | Update only the fields sent | 200 | 400, 404 |
| DELETE | `/api/contacts/:id` | Delete a contact | 204, empty body | 404 |

An unsupported method on a known path returns 405 with an `Allow` header, an unknown path returns 404, and an unexpected error returns 500 with the request ID.

### Contact fields

| Field | Rules |
|---|---|
| `name` | **required**, non-empty string |
| `email` | **required**, string containing `@` |
| `phone` | optional string |
| `group` | optional, one of `family`, `friends`, `work` |

`id`, `createdAt` and `updatedAt` are set only by the server. Unknown fields are ignored and not saved.

## Architecture

Every request first passes the application middleware in `app.js`: `requestId` gives it an ID, `logger` waits for the response to finish, and `express.json()` parses the body. Then the router in `routes/` matches the method and path; for POST, PUT and PATCH it runs the `validate` middleware, which takes its rules from the model. The controller reads `req`, calls the model, chooses the status code and sends the JSON response, which plays the role of the view. The model is the only layer that works with the data file, and it knows nothing about `req` or `res`. If any step fails, the error goes to `errorHandler`, which is registered last and builds every error response.

```
src/
├── app.js                          # creates the app, registers middleware and routes
├── server.js                       # reads PORT and starts the app
├── config.js                       # resource name, filter field, student info
├── routes/
│   ├── info.routes.js              # GET /
│   └── contacts.routes.js          # /api/contacts
├── controllers/
│   ├── info.controller.js
│   └── contacts.controller.js
├── models/
│   └── contacts.model.js           # data access and validation rules
├── middleware/
│   ├── requestId.js                # req.id and the X-Request-Id header
│   ├── logger.js
│   ├── validate.js                 # reusable, used for POST, PUT and PATCH
│   ├── methodNotAllowed.js         # 405 + Allow
│   ├── notFound.js                 # 404 for unknown paths
│   └── errorHandler.js             # the only place that builds error responses
└── utils/
    └── httpError.js                # an error with an HTTP status
```

## What Express replaced

| Assignment 1, by hand | Assignment 2, Express |
|---|---|
| `parseBody()`: collecting the body from the stream and `JSON.parse` | `express.json()` and `req.body` |
| `matchPath()`: splitting the path and matching the method | `express.Router()` and `router.route()` |
| Taking the id from the path segments | `req.params.id` |
| `new URL(req.url, ...)` and `searchParams` | `req.query` |
| `sendJson()`: `writeHead`, `Content-Type` and `JSON.stringify` | `res.status()` and `res.json()` |
| `try/catch` around the route handlers | Express 5 passes async errors to the error handler |

## Postman

Import `postman/assignment2.postman_collection.json` (Collection v2.1). It has requests for all endpoints and 5 error cases: invalid JSON, validation error, record not found, unsupported method and unknown path. Run the requests in order: `Create contact` saves the new id into the `contactId` variable.

## AI usage statement

Claude was used only for minor brainstorming and checking edge cases; the implementation, testing, and final structure of the project were done by me
