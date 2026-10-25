"""The served app. `fastapi dev` / `fastapi run` need an app object, not the create_app factory."""
from . import create_app

app = create_app()
