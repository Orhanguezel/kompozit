#!/usr/bin/env python3
"""Kompozit G0005. Build locally. Install, static repair and rollback require approval."""
import argparse
import fcntl
import hashlib
import io
import os
from pathlib import Path
import shutil
import socket
import subprocess
import tarfile
import tempfile
import time

SITE = '313f207d5f9d6e0873bebd82b4cf029b5cc3fa07'
SHARED = '71bbeee625c9d6f0a602d9e44a45ee65bbf77213'
SEED = '336_kompozit_product_images.sql'
SQL_HASH = '33a1eb725e164fa2d2b261d0b035d6d5a853b14cd211d9a7b103cc52be728ca9'
ROOT = Path('/var/www/Ensotek/kompozit')
HOST = 'srv1428702'
REV = f'kompozit={SITE}\nEnsotek={SHARED}\n'
BACK = Path('backend/dist')
FRONT = Path('frontend/.next/standalone')
WEB = Path('kompozit/frontend')
APPS = {'kompozit-backend': ('backend', 8186, '/api/health'),
        'kompozit-frontend': (FRONT / WEB, 3020, '/en')}


def require(ok, message):
    if not ok:
        raise RuntimeError(message)


def output(*args, **kwargs):
    return subprocess.check_output(args, **kwargs).decode().strip()


def checksum(file):
    with file.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def verify_checkout(repo, revision, name):
    origin = output('git', 'remote', 'get-url', 'origin', cwd=repo)
    require(origin in [f'github.com-orhanguezel:Orhanguezel/{name}.git',
                       f'git@github.com:Orhanguezel/{name}.git',
                       f'https://github.com/Orhanguezel/{name}.git'], 'Unexpected Git remote')
    subprocess.run(['git', 'merge-base', '--is-ancestor', revision, 'origin/main'],
                   cwd=repo, check=True)


def extract(archive, target):
    for entry in archive:
        require(entry.isfile() or entry.isdir(), 'Links and special files are not allowed')
        require(not any(p.startswith('.env') or p == '.git' for p in Path(entry.name).parts),
                'Unexpected private file')
        archive.extract(entry, path=target, filter='data')


def export(repo, revision, dest, files):
    raw = subprocess.check_output(['git', 'archive', revision, '--', *files], cwd=repo)
    with tarfile.open(fileobj=io.BytesIO(raw)) as archive:
        extract(archive, dest)


def build(work):
    # Reuse prepared dependencies only. No local worktree files enter this package.
    root = Path(__file__).resolve().parents[2]
    base = (Path.home()/'tmp').resolve(strict=True)
    require(work.parent == base and work.name.startswith('proje.') and
            not base.is_relative_to('/mnt/projeler'), 'K007 local build root required')
    verify_checkout(root, SITE, 'kompozit')
    verify_checkout(root.parent, SHARED, 'Ensotek')
    site = work / 'kompozit'
    for folder in [work, site, site/'frontend', site/'backend', work/'packages']:
        if folder.exists():
            allowed = {work: {'kompozit', 'packages'}, site: {'frontend', 'backend'}}
            require(not folder.is_symlink() and all(
                item.name in allowed.get(folder, set()) | {'node_modules'}
                and not item.is_symlink() for item in folder.iterdir()), 'Use a fresh dependency tree')
    export(root.parent, SHARED, work, ['package.json', 'bun.lock', 'packages/shared-backend',
                                       'packages/shared-ui/public', 'scripts/build-checklist-production.sh'])
    export(root, SITE, site, ['backend/src', 'backend/package.json', 'backend/tsconfig.json',
                             'backend/scripts/fix-esm-extensions.mjs', 'frontend/src', 'frontend/scripts',
                             'frontend/public', 'frontend/tests', 'frontend/next-env.d.ts',
                             'frontend/package.json', 'frontend/tsconfig.json', 'frontend/next.config.ts',
                             'frontend/postcss.config.mjs'])
    require((work/'node_modules/@ensotek/shared-backend').resolve() ==
            work/'packages/shared-backend', 'Shared package must resolve to the pinned source')
    env = dict(PATH=os.environ['PATH'], HOME=os.environ['HOME'], TMPDIR=str(work),
               NEXT_TELEMETRY_DISABLED='1', RAYON_NUM_THREADS='2', BUN_CONFIG_NO_INSTALL='1',
               BACKEND_INTERNAL_URL='https://www.karbonkompozit.com.tr')
    # The checks use throwaway process-local test keys. No operational settings are read.
    import secrets
    subprocess.run(['bun', 'test', 'packages/shared-backend/modules/products/product-content.test.ts',
                    'kompozit/frontend/src/features/products/gallery.test.ts'], check=True, cwd=work,
                   env={**env, 'NODE_ENV': 'test', 'JWT_SECRET': secrets.token_hex(32),
                        'COOKIE_SECRET': secrets.token_hex(32)})
    for folder, action in [('backend', 'build'), ('frontend', 'type-check')]:
        subprocess.run(['bun', 'run', action], check=True, cwd=site/folder, env=env)
    subprocess.run(['bash', 'scripts/build-checklist-production.sh', 'kompozit'],
                   check=True, cwd=work, env=env)
    api, web = site/BACK, site/FRONT
    shutil.copytree(work/'packages/shared-backend', api/'node_modules/@ensotek/shared-backend',
                    ignore=shutil.ignore_patterns('node_modules', '*.test.ts'))
    for folder in [api, web]:
        (folder/'REVISION').write_text(REV)
    seed = site/'backend/src/db/seed/sql'/SEED
    require(checksum(seed) == SQL_HASH, 'Unexpected schema')
    bundle = work/'kompozit-g0005.tar.gz'
    # Resolve links only within the isolated build. Do not copy host configuration.
    with tarfile.open(bundle, 'x:gz', dereference=True, compresslevel=2) as archive:
        for folder in [api, web]:
            for path in folder.rglob('*'):
                require(not path.name.startswith('.env') and path.resolve().is_relative_to(work),
                        'Unsafe package file')
            archive.add(folder, arcname=folder.name)
        archive.add(seed, arcname=SEED)
    print(bundle, checksum(bundle))


def mysql(statement):
    return output('mysql', '--no-defaults', '--protocol=SOCKET', '--connect-timeout=5',
                  '--batch', '--skip-column-names', '--database=kompozit',
                  input=statement.encode())


def seed_table(file):
    require(checksum(file) == SQL_HASH, 'Unexpected SQL')
    require(mysql("SELECT COUNT(*) FROM information_schema.columns WHERE TABLE_SCHEMA=DATABASE() "
                  "AND TABLE_NAME='products' AND COLUMN_NAME='id' AND COLUMN_TYPE='char(36)' "
                  "AND COLUMN_KEY='PRI' AND COLLATION_NAME='utf8mb4_unicode_ci'") == '1', 'Wrong products key')
    if mysql("SELECT COUNT(*) FROM information_schema.tables WHERE TABLE_SCHEMA=DATABASE() "
             "AND TABLE_NAME='product_images'") == '0':
        mysql(file.read_text())
    columns = mysql("SELECT GROUP_CONCAT(COLUMN_NAME ORDER BY ORDINAL_POSITION) FROM "
                    "information_schema.columns WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='product_images'")
    require(columns == 'id,product_id,locale,image_url,image_asset_id,title,alt,caption,display_order,'
            'is_active,created_at,updated_at', 'Unexpected product_images schema')
    require(mysql("SELECT COUNT(*) FROM information_schema.key_column_usage WHERE "
                  "TABLE_SCHEMA=DATABASE() AND TABLE_NAME='product_images' AND COLUMN_NAME='product_id' "
                  "AND REFERENCED_TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME='products' "
                  "AND REFERENCED_COLUMN_NAME='id'") == '1', 'Wrong foreign key')


def check_processes():
    for name, (directory, _, _) in APPS.items():
        pid = output('pm2', 'pid', name)
        require(pid.isdecimal() and int(pid) > 1 and
                Path('/proc', pid, 'cwd').resolve() == (ROOT/directory).resolve(), 'Unexpected PM2 target')


def health():
    for _, port, route in APPS.values():
        for _ in range(20):
            result = subprocess.run(['curl', '--silent', '--max-time', '4', '--output', '/dev/null',
                                     '--write-out', '%{http_code}', f'http://127.0.0.1:{port}{route}'],
                                    stdout=subprocess.PIPE)
            if result.returncode == 0 and result.stdout == b'200':
                break
            time.sleep(1)
        else:
            raise RuntimeError(f'Unhealthy service on {port}')


def restart():
    for service in APPS:
        subprocess.run(['pm2', 'restart', service], check=True, stdout=subprocess.DEVNULL)
    health()
    check_processes()


def activate(root, candidate, previous):
    # Rename on the same filesystem. Restore both entries even after a partial switch.
    previous.mkdir()
    moved = []
    try:
        for target in [BACK, FRONT]:
            current, saved, incoming = root/target, previous/target.name, candidate/target.name
            current.rename(saved)
            moved.append((current, saved, incoming))
            incoming.rename(current)
        restart()
    except BaseException:
        for current, saved, incoming in reversed(moved):
            if current.exists():
                current.rename(incoming)
            saved.rename(current)
        previous.rmdir()
        restart()
        raise


def publish_static(web, *, existing_only=False):
    """Keep immutable assets across releases. Never inherit private staging permissions."""
    source = web/WEB/'.next/static'
    public = ROOT/'frontend/.next/static'
    require(source.is_dir() and source.resolve() == source and public.resolve() == public,
            'Unexpected static path')
    entries = [source, *source.rglob('*')]
    require(any(p.is_file() and p.suffix == '.js' for p in entries), 'Static assets missing')
    modes = []
    for path in entries:
        target = public/path.relative_to(source)
        require(not path.is_symlink() and (path.is_dir() or path.is_file())
                and not path.name.startswith('.') and not target.is_symlink(),
                'Unsafe static entry')
        if target.exists():
            if path.is_dir():
                require(target.is_dir(), 'Static directory collision')
            else:
                require(target.is_file() and target.stat().st_nlink == 1, 'Unsafe static file')
                # Source maps can differ by build path even when the JS hash is identical.
                if path.suffix != '.map':
                    require(checksum(path) == checksum(target), 'Static content mismatch')
        else:
            require(not existing_only, 'Missing deployed static asset')
        modes.append((target, 0o755 if path.is_dir() else 0o644))

    if not existing_only:
        # -a would propagate mode 0700 onto existing directories even with --ignore-existing.
        subprocess.run(['rsync', '-r', '--chmod=D755,F644', '--ignore-existing',
                        str(source)+'/', str(public)+'/'], check=True)
    # Check skipped files too. Repair only the public tree, never the standalone or .env.
    changed = 0
    for target, mode in reversed(modes):
        required = mode & 0o555
        if target.stat().st_mode & required != required:
            target.chmod(mode)
            changed += 1
        require(target.stat().st_mode & required == required, 'Static permissions mismatch')
    return changed


def install(bundle, digest, candidate, previous):
    require(not previous.exists() and not previous.is_symlink(), 'Previous release already exists')
    require(checksum(bundle) == digest, 'Package digest mismatch')
    with tarfile.open(bundle, 'r:gz') as archive:
        extract(archive, candidate)
    api, web = candidate/BACK.name, candidate/FRONT.name
    for folder in [api, web]:
        require((folder/'REVISION').read_text() == REV, 'Unexpected release')
    for file in [api/'index.js', api/'node_modules/@ensotek/shared-backend/modules/products/product-content.ts',
                 web/WEB/'server.js', web/WEB/'.next/BUILD_ID']:
        require(file.is_file(), 'Incomplete release')
    old_env = ROOT/FRONT/WEB/'.env.production'
    if old_env.exists():
        require(not old_env.is_symlink(), 'Unexpected config link')
        os.link(old_env, web/WEB/'.env.production')
    publish_static(web)
    seed_table(candidate/SEED)
    activate(ROOT, candidate, previous)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='operation', required=True)
    sub.add_parser('build').add_argument('work', type=Path)
    install_args = sub.add_parser('install')
    install_args.add_argument('bundle', type=Path)
    install_args.add_argument('sha256')
    for cmd in [install_args, sub.add_parser('rollback'), sub.add_parser('repair-static')]:
        cmd.add_argument('--approved', action='store_true', required=True)
    args = parser.parse_args()
    if args.operation == 'build':
        build(args.work.resolve())
        return
    require(socket.gethostname() == HOST and ROOT.resolve() == ROOT, 'Wrong server')
    with open('/run/lock/kompozit-gallery.lock', 'a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        for directory in [ROOT/BACK, ROOT/FRONT]:
            require(directory.is_dir() and directory.resolve() == directory, 'Unexpected live path')
        check_processes()
        health()
        if args.operation == 'repair-static':
            for target in [BACK, FRONT]:
                require((ROOT/target/'REVISION').read_text() == REV, 'Wrong active release')
            changed = publish_static(ROOT/FRONT, existing_only=True)
            print(f'Static permissions changed: {changed}')
            return
        previous = ROOT/'.g0005-previous'
        with tempfile.TemporaryDirectory(prefix='.g0005-stage-', dir=ROOT) as temp:
            if args.operation == 'install':
                install(args.bundle, args.sha256, Path(temp), previous)
            else:
                for target in [BACK, FRONT]:
                    require((ROOT/target/'REVISION').read_text() == REV, 'Wrong active release')
                    saved = previous/target.name
                    require(saved.is_dir() and saved.resolve() == saved, 'Unexpected rollback path')
                require({p.name for p in previous.iterdir()} == {BACK.name, FRONT.name}, 'Unexpected rollback content')
                activate(ROOT, previous, Path(temp)/'replaced')
                previous.rmdir()


if __name__ == '__main__':
    main()
