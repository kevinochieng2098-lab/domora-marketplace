<<<<<<< HEAD
# DOMORA

DOMORA is a Kenyan hybrid marketplace foundation: buyers can shop products with cart checkout or contact sellers directly about classifieds, property, vehicles, agriculture, and services.

## Technology

- `frontend/` — React, Vite and Tailwind CSS
- `backend/` — Laravel 11 REST API, Sanctum bearer tokens and MySQL migrations
- `docker-compose.yml` — local MySQL, PHP/Apache API and Vite development server

## Run with Docker Desktop

Docker Desktop must be installed and running with its Linux containers engine enabled.

1. Copy `.env.example` to `.env` in the project root.
2. Copy `backend/.env.example` to `backend/.env`.
3. Use a new, private password for `DB_PASSWORD` and `DB_ROOT_PASSWORD` in the root `.env` and set the matching `DB_PASSWORD` in `backend/.env`. The example values are for local setup only.
4. Generate an application key. From the project root, run:

   ```powershell
   docker compose build backend
   docker compose run --rm backend php artisan key:generate --show
   ```

   Copy the generated `base64:...` key into `APP_KEY` in `backend/.env`.
5. To enable the administrator review dashboard, register a trusted account first, then promote that account directly in your private database:

   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'your-admin@example.com';
   ```

   Never promote accounts using public endpoints or commit administrator credentials.
6. Start the services:

   ```powershell
   docker compose up --build
   ```

Open [http://localhost:5173](http://localhost:5173). The API health check is at [http://localhost:8000/up](http://localhost:8000/up). The backend migrates and seeds its category table at startup.

## Deploy to Railway

The Railway configs are in `backend/railway.json` and `frontend/railway.json`. Connect the repository to Railway, then create three services:

1. Add a MySQL service and name it `mysql`.
2. Add a service named `backend` with root directory `/backend` and deploy its Dockerfile. Set:
   - `APP_ENV=production`
   - `APP_DEBUG=false`
   - `APP_KEY` to a fresh Laravel key (generate locally with `node -e "console.log('base64:' + require('node:crypto').randomBytes(32).toString('base64'))"`).
   - `DB_CONNECTION=mysql`
   - `DB_HOST=${{mysql.MYSQLHOST}}`
   - `DB_PORT=${{mysql.MYSQLPORT}}`
   - `DB_DATABASE=${{mysql.MYSQLDATABASE}}`
   - `DB_USERNAME=${{mysql.MYSQLUSER}}`
   - `DB_PASSWORD=${{mysql.MYSQLPASSWORD}}`
   - `CACHE_STORE=file`, `SESSION_DRIVER=file`, `QUEUE_CONNECTION=sync`, and `LOG_CHANNEL=stderr`.
3. Add the React service with root directory `/frontend` and deploy its Dockerfile. Set `API_UPSTREAM` to `http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:80`, referencing the backend service name.
4. Generate a public domain for the frontend service and open it. API calls are proxied privately through that service; the API does not need a public domain.

Do not commit Railway variables, database credentials, or the generated `APP_KEY`. No deployment has been completed yet.

## Run the frontend without the backend

```powershell
npm.cmd install --prefix frontend
npm.cmd run dev --prefix frontend
```

The storefront clearly labels its sample listings when the Laravel API is unavailable. Account, seller, message, and order APIs require the backend and MySQL.

## Backend without Docker

Install PHP 8.2+, Composer and MySQL 8, create a database and configure `backend/.env`, then run:

```powershell
composer install --working-dir=backend
php backend/artisan key:generate
php backend/artisan migrate --seed
php backend/artisan serve --host=0.0.0.0 --port=8000
```

For development, enable the seeded marketplace categories and create an administrator only through a private, trusted setup. Do not commit credentials or deploy with the example passwords.

## Checks

```powershell
npm.cmd run build --prefix frontend
npm.cmd run lint --prefix frontend
```

PHP/Composer and the Docker engine are needed to run Laravel migrations and API integration checks. Payment collection, Cloudinary media uploads, live delivery quotes/tracking, seller ratings/reviews, and AI recommendations still require production provider credentials and integrations.
=======
# domora-marketplace
>>>>>>> 1eb55ef338abfd0e12ad0d59cc28991b37e3df31
