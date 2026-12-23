from helpers.flags import get_layout


def get_preferred_template(template: str, ext: str = '.html.j2') -> str:
    """Return the user's preferred template"""

    return f"/{get_layout()}/{template}{ext}"