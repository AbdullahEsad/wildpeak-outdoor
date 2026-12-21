# WildPeak Outdoor - Web Design and Programming Final Project

Camping equipment online shop (Turkish UI, 34 products in 7 categories) with product Q&A. React + Material UI front end, Spring Boot + PostgreSQL back end.

## Folder structure

```
SourceCode/
  frontend/   React + Vite + Material UI (node_modules removed, run "npm install")
  backend/    Spring Boot (Maven), src/main/resources/application.properties included
  database/   ecommdb_backup.dump (pg_dump -F c), ecommdb_backup.sql (plain), schema.sql, sample_data.sql
```

## Run

1. PostgreSQL: create an empty database
   `CREATE DATABASE ecommdb;`
   Default connection (change in `backend/src/main/resources/application.properties` or with the
   environment variables DB_URL, DB_USERNAME, DB_PASSWORD): user `postgres`, password `postgres`, port 5432.
2. Back end: `cd SourceCode/backend && mvn spring-boot:run` (Java 17+, port 8080).
   On the first start it creates the tables, the demo accounts and the 34-product camping catalogue
   (product photos are served from `frontend/public/images`). Older sample products are hidden, not deleted.
3. Front end: `cd SourceCode/frontend && npm install && npm run dev` then open http://localhost:5173
4. Optional, restore the backup with demo orders and questions:
   `pg_restore -U postgres -h localhost -p 5432 -d ecommdb --no-owner SourceCode/database/ecommdb_backup.dump`
   (restore into an empty database, before starting the back end for the first time)

Run the back-end tests (no PostgreSQL needed, they use an in-memory H2 database): `mvn test`

Create a new backup: `pg_dump -U postgres -h localhost -p 5432 -d ecommdb -F c -f ecommdb_backup.dump`

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@shopease.com | Admin123! |
| Customer | user@shopease.com | User123! |

## Features mapped to the grading table

| Requirement | Where |
| --- | --- |
| Layered back end (Controller, Service, Repository, Entity, DTO, Security, Exception Handling) | `backend/src/main/java/com/shopease/*` |
| User and admin security | `security/SecurityConfig.java` (JWT, BCrypt, roles USER / ADMIN) |
| Checkout (address, phone, card or cash on delivery, instalments) | `frontend/src/pages/CheckoutPage.jsx`, `OrderService.java` (card data is never sent or stored) |
| Transaction history page | `frontend/src/pages/OrdersPage.jsx` and `GET /api/orders/my` |
| Ask a question / admin answers | `ProductQuestions.jsx`, `MessagesTab.jsx`, `QuestionService.java` |
| Admin panel with 3 tabs | `frontend/src/pages/AdminPage.jsx` and `pages/admin/*` |
| UI/UX principles | `theme.js` (forest/earth palette), validation, loading / empty states, responsive layout |

## REST API

| Method | Path | Access |
| --- | --- | --- |
| POST | /api/auth/register, /api/auth/login | public |
| GET | /api/products, /api/products/{id}, /api/products/{id}/questions | public |
| POST | /api/products, PUT /api/products/{id}, PATCH /api/products/{id}/stock | admin |
| DELETE | /api/products/{id} (hides the product; old orders keep it) | admin |
| POST | /api/orders (cart + address, phone, payment method, instalments), GET /api/orders/my | logged in |
| POST | /api/products/{id}/questions, GET /api/questions/my | logged in |
| GET | /api/admin/questions, PUT /api/admin/questions/{id}/answer | admin |
