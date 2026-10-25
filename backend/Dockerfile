# FastAPI in one container. By default the data is SQLite in /app/instance; mount a volume there to keep it.
#
#   docker build -t tiramisu-api .
#   docker run -p 5000:5000 -v tiramisu-data:/app/instance -e SECRET_KEY=change-me tiramisu-api
#
# Or point it at PostgreSQL instead (no volume needed):
#   docker run -p 5000:5000 -e SECRET_KEY=change-me -e DATABASE_URL=postgresql://user:pass@host/db tiramisu-api

FROM python:3.14-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

# Dependencies first, read straight from pyproject.toml, so code changes don't reinstall them
COPY pyproject.toml ./
RUN python -c "import tomllib; print('\n'.join(tomllib.load(open('pyproject.toml', 'rb'))['project']['dependencies']))" \
        > /tmp/requirements.txt \
    && pip install -r /tmp/requirements.txt \
    && rm /tmp/requirements.txt

# Only the app package is copied: no local .venv, tests or database end up in the image.
# Editable install keeps the code in /app, where create_app() expects instance/ next to it.
COPY app ./app
RUN pip install --no-deps -e . \
    && useradd --create-home --uid 1000 tiramisu \
    && mkdir -p instance \
    && chown tiramisu:tiramisu instance

USER tiramisu
VOLUME ["/app/instance"]
EXPOSE 5000

# init-db only creates missing tables and demo rows (CREATE TABLE IF NOT EXISTS / INSERT OR IGNORE),
# so it is safe on every start. One worker: SQLite and the in-memory rate limiter assume one process.
CMD ["sh", "-c", "tiramisu-db init-db && exec fastapi run --host 0.0.0.0 --port 5000"]
