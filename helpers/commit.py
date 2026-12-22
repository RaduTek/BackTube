"""The git commit this copy of BackTube was made from.

Reads git's files directly, so it needs no git program. The Docker image has none, only
the few .git files that .dockerignore lets through, as they were when it was built.
"""

from pathlib import Path

SHORT_LENGTH = 7


def read_commit(git_dir: Path) -> str | None:
    """The short hash of the checked-out commit, or None if it can't be found."""

    try:
        head = (git_dir / 'HEAD').read_text().strip()
        if not head.startswith('ref: '):
            return head[:SHORT_LENGTH] or None  # detached HEAD

        ref = head.removeprefix('ref: ')
        ref_file = git_dir / ref
        if ref_file.is_file():
            return ref_file.read_text().strip()[:SHORT_LENGTH] or None

        # git gc moves refs from their own files into this one
        for line in (git_dir / 'packed-refs').read_text().splitlines():
            commit, _, name = line.partition(' ')
            if name == ref:
                return commit[:SHORT_LENGTH]
    except (OSError, UnicodeDecodeError):
        pass
    return None


# Read once at startup, so that it matches the running code even after a new commit.
COMMIT = read_commit(Path(__file__).resolve().parent.parent / '.git')
