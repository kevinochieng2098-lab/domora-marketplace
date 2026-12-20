# DOMORA Marketplace 🇰🇪

DOMORA is a Kenyan hybrid online marketplace where buyers can shop for products, contact sellers, discover property, vehicles, agricultural products and services.

## Technology Stack

- **Frontend:** React, Vite and Tailwind CSS.
- **Backend:** Laravel 11 REST API.
- **Authentication:** Laravel Sanctum.
- **Database:** MySQL.
- **Deployment:** Railway.
- **Development:** Docker Compose.

## Project Structure

```text
domora-marketplace/
├── backend/
├── frontend/
├── .env.example
├── .gitignore
├── docker-compose.yml
├── requirements.md
└── README.md
```

## Run Locally Using Docker

1. Install Docker Desktop.
2. Copy `.env.example` to `.env`.
3. Copy `backend/.env.example` to `backend/.env`.
4. Configure your database credentials.
5. Generate a Laravel application key:

```powershell
docker compose build backend
docker compose run --rm backend php artisan key:generate --show
```

6. Add the generated key to `backend/.env`.
7. Start the application:

```powershell
docker compose up --build
```

Open the frontend:

http://localhost:5173

Backend health check:

http://localhost:8000/up

## Deploy to Railway

Create three Railway services:

### 1. MySQL Database

Create a MySQL service named `mysql`.

### 2. Laravel Backend

- Root directory: `/backend`
- Deploy using the backend Dockerfile.

Configure:

```env
APP_ENV=production
APP_DEBUG=false
APP_KEY=your_generated_laravel_key
DB_CONNECTION=mysql
DB_HOST=${{mysql.MYSQLHOST}}
DB_PORT=${{mysql.MYSQLPORT}}
DB_DATABASE=${{mysql.MYSQLDATABASE}}
DB_USERNAME=${{mysql.MYSQLUSER}}
DB_PASSWORD=${{mysql.MYSQLPASSWORD}}
CACHE_STORE=file
SESSION_DRIVER=file
QUEUE_CONNECTION=sync
LOG_CHANNEL=stderr
```

### 3. React Frontend

- Root directory: `/frontend`
- Deploy using the frontend Dockerfile.

Configure:

```env
API_UPSTREAM=http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:80
```

Generate a public domain for the frontend service.

Never commit private credentials, database passwords or application keys.

## Run Frontend Without Backend

```powershell
npm.cmd install --prefix frontend
npm.cmd run dev --prefix frontend
```

The storefront supports sample listings when the API is unavailable.

## Run Backend Without Docker

Requirements:

- PHP 8.2+
- Composer
- MySQL 8

Commands:

```powershell
composer install --working-dir=backend
php backend/artisan key:generate
php backend/artisan migrate --seed
php backend/artisan serve --host=0.0.0.0 --port=8000
```

## Build and Lint Checks

```powershell
npm.cmd run build --prefix frontend
npm.cmd run lint --prefix frontend
```

## Future Integrations

The following features require additional production integrations:

- Online payment collection.
- Cloudinary media uploads.
- Live delivery quotes and tracking.
- Seller ratings and reviews.
- AI-powered recommendations.

## Project Status

DOMORA is under development. Production deployment and third-party integrations remain to be completed.