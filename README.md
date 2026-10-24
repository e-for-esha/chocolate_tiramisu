# Chocolate Tiramisu by Esha

Online store for artisanal tiramisu (university project). Payments are simulated — no real money moves.

| Directory | Stack |
| --- | --- |
| `frontend/` | Vite + Tailwind CSS + vanilla JavaScript |
| `backend/` | Flask + SQLite |

## Run the frontend

```sh
cd frontend
npm install
npm run dev        # http://localhost:3000
```

## Run the backend

Requires Python 3.10+. The only dependency is Flask.

```sh
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/flask --app app init-db          # create + seed instance/tiramisu.sqlite (--reset to start over)
.venv/bin/flask --app app run --port 5000  # http://localhost:5000/api/health
.venv/bin/python -m unittest discover -s tests -t .
```

Demo accounts (seeded):

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@esha.local | Admin@1234 |
| Customer | customer@esha.local | Customer@1234 |
