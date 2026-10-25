import sqlite3
from pathlib import Path

from .context import ctx

SCHEMA_PATH = Path(__file__).with_name('schema.sql')


def get_db():
    g = ctx().g
    if 'db' not in g:
        # One request's work can hop between worker threads (never at the same time)
        g['db'] = sqlite3.connect(ctx().config['DATABASE'], check_same_thread=False)
        g['db'].row_factory = sqlite3.Row
        g['db'].execute('PRAGMA foreign_keys = ON')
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


def init_db(with_seed=True):
    db = get_db()
    db.executescript(SCHEMA_PATH.read_text())
    if with_seed:
        from .seed import seed
        seed(db)
    db.commit()


def init_db_command(reset=False):
    """Create the tables and load the demo data."""
    path = Path(ctx().config['DATABASE'])
    if reset and path.exists():
        close_db()
        path.unlink()
    init_db()
    print(f'Database ready at {path}')
