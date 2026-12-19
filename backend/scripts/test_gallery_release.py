"""Run with python3 -B backend/scripts/test_gallery_release.py in an external TMPDIR."""
import io
import os
from pathlib import Path
import tarfile
import tempfile
import unittest
from unittest.mock import patch

import gallery_release as release


class GalleryReleaseTest(unittest.TestCase):
    def setUp(self):
        tmp = Path(os.environ['TMPDIR']).resolve(strict=True)
        self.assertTrue(tmp.is_relative_to('/mnt/projeler/Calisma-Alani/orhan/tmp'))
        folder = tempfile.TemporaryDirectory(prefix='proje.', dir=tmp)
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.previous = self.root/'previous'
        self.candidate = self.root/'candidate'
        self.paths = (release.BACK, release.FRONT)
        for target in self.paths:
            for directory, value in [(self.root/target, 'live'), (self.candidate/target.name, 'new')]:
                directory.mkdir(parents=True)
                (directory/'version').write_text(value)

    def verify_pair(self, version):
        for target in self.paths:
            self.assertEqual((self.root/target/'version').read_text(), version)

    @patch.object(release, 'restart')
    def test_only_two_apps_switch_and_revert(self, restart):
        self.assertEqual(set(release.APPS), {'kompozit-backend', 'kompozit-frontend'})
        release.activate(self.root, self.candidate, self.previous)
        self.verify_pair('new')
        release.activate(self.root, self.previous, self.root/'replaced')
        self.verify_pair('live')
        self.assertEqual(restart.call_count, 2)

    @patch.object(release, 'restart', side_effect=[RuntimeError('health'), None])
    def test_health_failure_restores_both(self, restart):
        with self.assertRaisesRegex(RuntimeError, 'health'):
            release.activate(self.root, self.candidate, self.previous)
        self.verify_pair('live')
        self.assertFalse(self.previous.exists())
        self.assertEqual(restart.call_count, 2)

    @patch.object(release, 'restart')
    def test_partial_switch_restores_both(self, restart):
        (self.candidate/'standalone').rename(self.candidate/'missing')
        with self.assertRaises(FileNotFoundError):
            release.activate(self.root, self.candidate, self.previous)
        self.verify_pair('live')
        restart.assert_called_once()

    @patch.object(release, 'mysql')
    def test_only_the_pinned_create_runs_once(self, mysql):
        seed = Path(__file__).resolve().parents[1]/'src/db/seed/sql'/release.SEED
        columns = 'id,product_id,locale,image_url,image_asset_id,title,alt,caption,display_order,is_active,created_at,updated_at'
        mysql.side_effect = ['1', '0', '', columns, '1', '1', '1', columns, '1']
        release.seed_table(seed)
        release.seed_table(seed)
        writes = [c.args[0] for c in mysql.call_args_list if not c.args[0].startswith('SELECT')]
        self.assertEqual(writes, [seed.read_text()])

    @patch.object(release, 'mysql')
    def test_wrong_seed_or_schema_blocks(self, mysql):
        fake = self.root/release.SEED
        fake.write_text('SELECT 1;')
        with self.assertRaisesRegex(RuntimeError, 'Unexpected SQL'):
            release.seed_table(fake)
        mysql.assert_not_called()
        mysql.side_effect = ['1', '1', 'id']
        with self.assertRaisesRegex(RuntimeError, 'schema'):
            release.seed_table(Path(__file__).resolve().parents[1]/'src/db/seed/sql'/release.SEED)

    def test_private_files_and_links_are_rejected(self):
        for name, kind in [('.env.production', tarfile.REGTYPE), ('dist/dir', tarfile.SYMTYPE)]:
            data = io.BytesIO()
            with tarfile.open(fileobj=data, mode='w') as archive:
                item = tarfile.TarInfo(name)
                item.type = kind
                archive.addfile(item)
            data.seek(0)
            with tarfile.open(fileobj=data) as archive, self.assertRaises(RuntimeError):
                release.extract(archive, self.root)

    @patch.object(release, 'seed_table')
    @patch.object(release, 'restart')
    def test_install_scoped_bundle_and_restore(self, restart, seed):
        files = ['dist/index.js', 'dist/node_modules/@ensotek/shared-backend/modules/products/product-content.ts',
                 'standalone/kompozit/frontend/server.js', 'standalone/kompozit/frontend/.next/BUILD_ID',
                 'standalone/kompozit/frontend/.next/static/chunks/current.js', release.SEED]
        archive = self.root/'package.tar.gz'
        with tarfile.open(archive, 'w:gz') as package:
            for name in files + ['dist/REVISION', 'standalone/REVISION']:
                value = (release.REV if name.endswith('REVISION') else 'fixture').encode()
                item = tarfile.TarInfo(name)
                item.size = len(value)
                package.addfile(item, io.BytesIO(value))
        assets = self.root/'frontend/.next/static'
        assets.mkdir()
        (assets/'old.js').write_text('prior')
        unrelated = self.root/'admin_panel'
        unrelated.mkdir()
        stage = self.root/'stage'
        stage.mkdir()
        with patch.object(release, 'ROOT', self.root):
            release.install(archive, release.checksum(archive), stage, self.previous)
        seed.assert_called_once_with(stage/release.SEED)
        self.assertEqual((self.root/release.BACK/'REVISION').read_text(), release.REV)
        self.assertTrue((assets/'chunks/current.js').is_file())
        self.assertEqual((assets/'old.js').read_text(), 'prior')
        self.assertEqual(list(unrelated.iterdir()), [])
        release.activate(self.root, self.previous, self.root/'replaced')
        self.verify_pair('live')
        self.assertEqual(restart.call_count, 2)

    @patch.object(release, 'seed_table')
    def test_invalid_archive_never_touches_schema(self, seed):
        archive = self.root/'wrong'
        archive.write_text('untrusted')
        with self.assertRaisesRegex(RuntimeError, 'digest'):
            release.install(archive, 'wrong', self.candidate, self.previous)
        seed.assert_not_called()
        self.verify_pair('live')


if __name__ == '__main__':
    unittest.main()
