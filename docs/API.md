# StageFlow Lite - API Contract

Base URL: /api

## Intern Management

### GET /interns

Description: Retrieve interns.

Response: 200 OK

{
  "success": true,
  "data": []
}

### POST /interns

Description: Create an intern.

Request:

{
  "firstName": "Sarah",
  "lastName": "Amrani",
  "email": "sarah@example.com"
}

Response: 201 Created

{
  "success": true,
  "data": {
    "id": "..."
  }
}

### GET /interns/:id

Description: Retrieve one intern.

### PATCH /interns/:id

Description: Update intern information.

### DELETE /interns/:id

Description: Deactivate an intern account.