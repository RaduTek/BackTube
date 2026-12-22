"""Finding the current commit from git's files (helpers/commit.py)."""

from helpers.commit import read_commit

HASH = '67b7b94' + '0' * 33


def test_branch(tmp_path):
    (tmp_path / 'HEAD').write_text('ref: refs/heads/main\n')
    (tmp_path / 'refs/heads').mkdir(parents=True)
    (tmp_path / 'refs/heads/main').write_text(HASH + '\n')
    assert read_commit(tmp_path) == '67b7b94'


def test_packed_branch(tmp_path):
    (tmp_path / 'HEAD').write_text('ref: refs/heads/main\n')
    (tmp_path / 'packed-refs').write_text(
        f'# pack-refs with: peeled fully-peeled sorted\n{"1" * 40} refs/heads/dev\n{HASH} refs/heads/main\n')
    assert read_commit(tmp_path) == '67b7b94'


def test_detached_head(tmp_path):
    (tmp_path / 'HEAD').write_text(HASH + '\n')
    assert read_commit(tmp_path) == '67b7b94'


def test_no_git_files(tmp_path):
    assert read_commit(tmp_path / '.git') is None
