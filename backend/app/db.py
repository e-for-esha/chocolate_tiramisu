"""SQLite or PostgreSQL, picked by the DATABASE_URL setting.

The rest of the app writes one dialect: `?` placeholders and SQL both databases accept.
Database smooths over the few places they differ: placeholders, new row ids, write locks and the schema.
"""
import re
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

from .context import ctx

SCHEMAS = {
    'sqlite': Path(__file__).with_name('schema.sql'),
    'postgres': Path(__file__).with_name('schema_postgres.sql'),
}
# Key for pg_advisory_xact_lock in lock_writes(); any constant works
WRITE_LOCK_KEY = 20251


def parse_database_url(url):
    """'sqlite:///relative.sqlite', 'sqlite:////absolute/path.sqlite' or 'postgresql://user:pass@host/db'."""
    if url.startswith('sqlite:///'):
        return 'sqlite', url[len('sqlite:///'):]
    if url.startswith(('postgresql://', 'postgres://')):
        return 'postgres', url
    raise ValueError(f'Unsupported DATABASE_URL {url!r}: use sqlite:///path/to/file.sqlite or postgresql://...')


def utc_now():
    """Now in the TEXT format every timestamp column uses."""
    return datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S')


def redacted(url):
    """The URL without its password, safe to print."""
    return re.sub(r'//([^:/@]+):[^@/]*@', r'//\1:***@', url)


class Database:
    def __init__(self, url):
        self.kind, target = parse_database_url(url)
        if self.kind == 'sqlite':
            # One request's work can hop between worker threads (never at the same time)
            self.conn = sqlite3.connect(target, check_same_thread=False)
            self.conn.row_factory = sqlite3.Row
            self.conn.execute('PRAGMA foreign_keys = ON')
        else:
            import psycopg
            from psycopg.rows import dict_row
            self.conn = psycopg.connect(target, row_factory=dict_row)

    def _sql(self, sql):
        # psycopg takes %s placeholders, so a literal % has to be doubled first
        return sql if self.kind == 'sqlite' else sql.replace('%', '%%').replace('?', '%s')

    def execute(self, sql, params=()):
        return self.conn.execute(self._sql(sql), params)

    def executemany(self, sql, seq_of_params):
        if self.kind == 'sqlite':
            return self.conn.executemany(sql, seq_of_params)
        cur = self.conn.cursor()
        cur.executemany(self._sql(sql), seq_of_params)
        return cur

    def executescript(self, script):
        if self.kind == 'sqlite':
            self.conn.executescript(script)
        else:
            self.conn.execute(script)  # no parameters, so psycopg allows several statements

    def insert(self, sql, params=()):
        """Run an INSERT into a table with an `id` column and return the new id. Does not commit."""
        if self.kind == 'sqlite':
            return self.conn.execute(sql, params).lastrowid
        return self.conn.execute(self._sql(sql) + ' RETURNING id', params).fetchone()['id']

    def lock_writes(self):
        """Start a transaction that other lock_writes() callers wait for. Commit or roll back to release it."""
        if self.kind == 'sqlite':
            self.conn.execute('BEGIN IMMEDIATE')
        else:
            self.conn.execute('SELECT pg_advisory_xact_lock(%s)', (WRITE_LOCK_KEY,))

    def commit(self):
        self.conn.commit()

    def rollback(self):
        self.conn.rollback()

    def close(self):
        self.conn.close()


def get_db():
    g = ctx().g
    if 'db' not in g:
        g['db'] = Database(ctx().config['DATABASE_URL'])
    return g['db']


def close_db():
    db = ctx().g.pop('db', None)
    if db is not None:
        db.close()


def query_one(sql, params=()):
    return get_db().execute(sql, params).fetchone()


def query_all(sql, params=()):
    return get_db().execute(sql, params).fetchall()


def execute(sql, params=()):
    cur = get_db().execute(sql, params)
    get_db().commit()
    return cur


def insert(sql, params=()):
    """INSERT, commit, and return the new row's id."""
    row_id = get_db().insert(sql, params)
    get_db().commit()
    return row_id


def init_db(with_seed=True):
    db = get_db()
    db.executescript(SCHEMAS[db.kind].read_text())
    if with_seed:
        from .seed import seed
        seed(db)
    db.commit()


def drop_tables():
    db = get_db()
    tables = re.findall(r'CREATE TABLE IF NOT EXISTS (\w+)', SCHEMAS[db.kind].read_text())
    db.execute(f'DROP TABLE IF EXISTS {", ".join(reversed(tables))} CASCADE')
    db.commit()


def init_db_command(reset=False):
    """Create the tables and load the demo data. --reset deletes the existing data first."""
    url = ctx().config['DATABASE_URL']
    kind, target = parse_database_url(url)
    if reset:
        if kind == 'sqlite':
            close_db()
            Path(target).unlink(missing_ok=True)
        else:
            drop_tables()
    init_db()
    print(f'Database ready at {target if kind == "sqlite" else redacted(url)}')


def init_app(app):
    """Fail fast on a bad DATABASE_URL and make sure a SQLite file's folder exists."""
    kind, target = parse_database_url(app.state.config['DATABASE_URL'])
    if kind == 'sqlite':
        Path(target).parent.mkdir(parents=True, exist_ok=True)
