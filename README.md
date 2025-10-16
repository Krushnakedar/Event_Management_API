# Event Management API

## Overview

This is a RESTful Event Management API built using **Node.js**, **Express**, and **PostgreSQL**.  
The API allows users to create events, register for events, cancel registrations, list upcoming events, and view event statistics.

It demonstrates backend development skills, including business logic implementation, input validation, concurrency handling, and custom sorting.

---

## Features

### Event Entity

- Unique ID (UUID)
- Title
- Date & Time (ISO format)
- Location
- Capacity (max 1000)
- Registrations (users registered)

### User Entity

- Unique ID (UUID)
- Name
- Email

### Relationships

- Many-to-Many between Users and Events via a `Registration` table.

---

## Endpoints

### 1. Create Event

- **URL:** `POST /api/events`
- **Body:**

```json
{
  "title": "Tech Workshop",
  "datetime": "2025-10-20T15:00:00.000Z",
  "location": "Mumbai",
  "capacity": 50
}
```
