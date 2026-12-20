"""Package public research and blank templates; no company records belong here."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import csv

ROOT = Path(__file__).resolve().parent.parent
KIT = ROOT / 'downloads' / 'estimator-kit'
NAMES = (
    'README.md', 'discovery-and-scope.md', 'worked-example.md',
    'bid-register.csv', 'evidence-ledger.csv', 'supplier-comparison.csv',
    'pilot-scorecard.csv', 'source-register.csv',
)
files = [(KIT / name, name) for name in NAMES]
files.append((ROOT / 'docs' / 'estimator-research.md', 'estimator-research.md'))
for source, _ in files:
    assert source.is_file(), source
    if source.suffix == '.csv':
        with source.open(encoding='utf-8', newline='') as handle:
            rows = list(csv.reader(handle))
        assert rows and len(set(rows[0])) == len(rows[0]), source
        assert all(len(row) == len(rows[0]) for row in rows), source
        if source.name != 'source-register.csv':
            assert len(rows) == 1, f'Only blank templates may be published: {source}'
archive_path = ROOT / 'downloads' / 'sspros-estimator-kit.zip'
with ZipFile(archive_path, 'w', ZIP_DEFLATED) as archive:
    for source, name in files:
        archive.write(source, name)
with ZipFile(archive_path) as archive:
    assert len(archive.namelist()) == len(files)
    assert archive.testzip() is None
    for source, name in files:
        assert archive.read(name) == source.read_bytes(), name
print(f'PASS: {len(files)} public files packaged; CSV structure and ZIP contents verified.')
