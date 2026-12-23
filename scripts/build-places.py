"""Build the offline place index. Run from repository root with the GeoNames downloads."""
from pathlib import Path
import sys
from zipfile import ZipFile

archive, regions = sys.argv[1:]
admin = {fields[0]: fields[2] for fields in (
    line.split('\t') for line in Path(regions).read_text(encoding='utf8').splitlines()
)}
with ZipFile(archive) as z:
    rows = (line.decode('utf8').split('\t') for line in z.open('cities15000.txt'))
    places = sorted((r for r in rows if r[17]), key=lambda r: -int(r[14] or 0))

with Path('public/places.tsv').open('w', encoding='utf8', newline='\n') as output:
    for r in places:
        region = admin.get(r[8] + '.' + r[10], '')
        output.write('\t'.join([r[2] or r[1], region, r[8], r[4], r[5], r[17]]) + '\n')
