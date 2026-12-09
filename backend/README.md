# Django API

The Django REST backend provides session authentication and the first reports-management workflow. It uses SQLite for local development; configure a production database and a non-default `DJANGO_SECRET_KEY` before deployment.

## Local setup

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py makemigrations accounts departments reports
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

During `createsuperuser`, use the email and password you want to use at `/admin/login`. Django superusers are automatically treated as portal Administrators, so no additional role edit is required.

Set frontend environment variables as follows:

```text
VITE_API_URL=http://localhost:8000/api
```

The default CORS origin is `http://localhost:5173`; change `CORS_ALLOWED_ORIGINS` when hosting the frontend elsewhere.

In development, Django runs the API at `http://127.0.0.1:8000/` and Vite serves the resident/admin portal at `http://localhost:5173/`. Start both servers in separate terminals:

```powershell
# repository root
npm run dev

# backend directory
python manage.py runserver
```

## Current endpoints

```text
GET  /api/auth/csrf/
POST /api/auth/login/
POST /api/auth/logout/
GET  /api/auth/me/

POST /api/reports/                 public submission
GET  /api/reports/                 staff list
GET  /api/reports/:id/             staff details
POST /api/reports/:id/assign/
POST /api/reports/:id/status/
POST /api/reports/:id/escalate/
POST /api/reports/:id/resolve/
```
