"""Command line: `python -m app init-db [--reset]`, the counterpart of `flask --app app init-db`."""
import argparse

from . import create_app
from .context import app_context
from .db import init_db_command


def main():
    parser = argparse.ArgumentParser(prog='python -m app')
    commands = parser.add_subparsers(dest='command', required=True)
    init = commands.add_parser('init-db', help='Create the tables and load the demo data.')
    init.add_argument('--reset', action='store_true', help='Delete the existing database first.')
    args = parser.parse_args()

    with app_context(create_app()):
        init_db_command(reset=args.reset)


if __name__ == '__main__':
    main()
