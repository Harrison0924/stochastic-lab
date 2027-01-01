"""Offline fixtures only. Run with python scripts/test_release.py."""
import io
import os
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from contextlib import closing
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError

import release


class DeploymentChecks(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()
        (self.root/'assets').mkdir()
        (self.root/'index.html').write_bytes(b'<script src="/assets/main.js"></script>')
        (self.root/'assets/main.js').write_bytes(b'new')
        subprocess.run([sys.executable, release.__file__, 'version', self.root,
                        'abc1234', 'stamp', '5.4-preview'], check=True)

    def test_database(self):
        src, dst = self.root/'source', self.root/'copy'
        with closing(sqlite3.connect(src)) as db:
            db.execute('pragma journal_mode=wal')
            db.execute('create table progress (n)')
            db.execute('insert into progress values (7)')
            db.commit()
            release.snapshot(src,dst)
            db.execute('update progress set n=8')
            db.commit()
            with self.assertRaises(ValueError):
                release.snapshot(src,dst)
            self.assertEqual(db.execute('select n from progress').fetchone(),(8,))
        with closing(sqlite3.connect(dst)) as db:
            self.assertEqual(db.execute('select n from progress').fetchone(),(7,))
            self.assertEqual(db.execute('pragma integrity_check').fetchone(),('ok',))

    def test_environment(self):
        exe = self.root/'python'
        exe.touch()
        release.runtime(exe,os.fsencode(exe)+b'\0-w\0')
        with self.assertRaises(SystemExit):
            release.runtime(exe,b'/usr/bin/python\0')
        with self.assertRaises(SystemExit):
            release.runtime(exe,b'python\0')

    def test_serve(self):
        fingerprint = release.fingerprint(self.root)
        version = (self.root/'assets/version.json').read_bytes()
        self.assertEqual(release.json.loads(version)['version'],'5.4-preview')
        served = {'/api/v1/health':b'{"pid":34}', '/assets/version.json':version,
                  '/':(self.root/'index.html').read_bytes(), '/assets/main.js':b'new'}

        def request(req,timeout):
            if not req.has_header('X-lab-token'):
                raise HTTPError('',403,'restricted',{},None)
            return io.BytesIO(served[req.selector])

        with patch.dict(os.environ,LAB_PROXY_TOKEN='fixture',LAB_OWNER='fixture'), \
             patch.object(release,'build_opener') as client, patch.object(release.time,'sleep'):
            client.return_value.open.side_effect=request
            release.verify(self.root)
            served['/assets/main.js']=b'old'
            with self.assertRaises(SystemExit):
                release.verify(self.root)
            served['/assets/main.js']=b'new'
            served['/assets/version.json']=b'{}'
            with self.assertRaises(SystemExit):
                release.verify(self.root)
        (self.root/'assets/main.js').write_bytes(b'other')
        self.assertNotEqual(fingerprint,release.fingerprint(self.root))
        (self.root/'assets/main.js').write_bytes(b'')
        with self.assertRaises(ValueError):
            release.bundle(self.root)


if __name__ == '__main__':
    unittest.main()
