import sqlite3
from pathlib import Path

import click
from flask import current_app, g

SCHEMA_PATH = Path(__file__).with_name('schema.sql')


def get_db():
    if 'db' not in g:
        g.db = sqlite3.connect(current_app.config['DATABASE'])
        g.db.row_factory = sqlite3.Row
        g.db.execute('PRAGMA foreign_keys = ON')
    return g.db


def close_db(_exc=None):
    db = g.pop('db', None)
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


@click.command('init-db')
@click.option('--reset', is_flag=True, help='Delete the existing database first.')
def init_db_command(reset):
    """Create the tables and load the demo data."""
    path = Path(current_app.config['DATABASE'])
    if reset and path.exists():
        close_db()
        path.unlink()
    init_db()
    click.echo(f'Database ready at {path}')


def init_app(app):
    app.teardown_appcontext(close_db)
    app.cli.add_command(init_db_command)
