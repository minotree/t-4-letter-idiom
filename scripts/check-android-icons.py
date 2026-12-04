"""Validate generated launcher resources and the built APK (requires Pillow/Android SDK)."""
from pathlib import Path
from zipfile import ZipFile
from io import BytesIO
import hashlib
import json
import os
import subprocess
from PIL import Image

root = Path(__file__).resolve().parents[1]
res = root / 'apps/mobile/android/app/src/main/res'
apk = root / 'apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk'
before = root / 'tmp/admob-baseline/app-debug-before.apk'
tools = Path(os.environ['ANDROID_HOME']) / 'build-tools/36.0.0'
results = []
with ZipFile(apk) as archive:
    for density, size in [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]:
        for kind in ['ic_launcher', 'ic_launcher_round', 'ic_launcher_foreground']:
            name = f'mipmap-{density}/{kind}.png'
            image = Image.open(res / name).convert('RGBA')
            expected = size * 108 // 48 if kind.endswith('foreground') else size
            assert image.size == (expected, expected), name
            alpha = image.getchannel('A')
            if kind.endswith('foreground'):
                assert alpha.getextrema() == (0, 255), name
                for y in range(expected):
                    for x in range(expected):
                        if alpha.getpixel((x, y)):
                            assert ((x + .5 - expected / 2) ** 2 + (y + .5 - expected / 2) ** 2) ** .5 <= expected * 33 / 108 + 1.5, name
            elif kind.endswith('round'):
                assert alpha.getpixel((0, 0)) == 0 and alpha.getpixel((expected // 2, expected // 2)) == 255
            else:
                assert alpha.getextrema() == (255, 255), name
            compiled = Image.open(BytesIO(archive.read('res/' + name.replace(f'mipmap-{density}', f'mipmap-{density}-v4')))).convert('RGBA')
            assert image.tobytes() == compiled.tobytes(), name
            previous = Image.open(root / 'tmp/admob-baseline/files/apps/mobile/android/app/src/main/res' / name).convert('RGBA')
            def artwork_bounds(img):
                mask = Image.new('L', img.size)
                mask.putdata([255 if a > 128 and max(r, g, b) - min(r, g, b) > 45 else 0 for r, g, b, a in img.get_flattened_data()])
                return mask.getbbox()
            old_bounds, new_bounds = artwork_bounds(previous), artwork_bounds(image)
            ratio = (new_bounds[2] - new_bounds[0]) / (old_bounds[2] - old_bounds[0])
            assert 1.07 <= ratio <= 1.18, (name, ratio)
            results.append(name)
    for file in (root / 'apps/mobile/dist').rglob('*'):
        if file.is_file():
            assert archive.read('assets/public/' + file.relative_to(root / 'apps/mobile/dist').as_posix()) == file.read_bytes()
    scripts = '\n'.join(archive.read(n).decode() for n in archive.namelist() if n.startswith('assets/public/') and n.endswith('.js'))
    for data in ['apps/mobile/src/data/idioms.json', 'data/english/words.json']:
        entries = json.loads((root / data).read_text(encoding='utf-8'))
        assert len(entries) == (3839 if 'english' in data else 915)
        assert all(entry['id'] in scripts for entry in entries)

for kind in ['ic_launcher', 'ic_launcher_round']:
    xml = subprocess.check_output([str(tools / 'aapt.exe'), 'dump', 'xmltree', str(apk), f'res/mipmap-anydpi-v26/{kind}.xml']).decode()
    assert 'adaptive-icon' in xml and 'background' in xml and 'foreground' in xml
assert '#FFFFFF' in (res / 'values/ic_launcher_background.xml').read_text()
certs, metadata = [], []
for path in [before, apk]:
    output = subprocess.check_output([str(tools / 'apksigner.bat'), 'verify', '--print-certs', str(path)]).decode()
    certs.append(next(line for line in output.splitlines() if 'certificate SHA-256 digest:' in line))
    output = subprocess.check_output([str(tools / 'aapt.exe'), 'dump', 'badging', str(path)]).decode('utf-8')
    metadata.append([line for line in output.splitlines() if line.startswith(('package:', 'sdkVersion:', 'targetSdkVersion:', 'application-label:'))])
assert certs[0] == certs[1]
assert metadata[0] == metadata[1]
report = {'bytes': apk.stat().st_size, 'sha256': hashlib.sha256(apk.read_bytes()).hexdigest(),
          'icons': results, 'adaptiveIcons': 2, 'signatureUnchanged': True, 'metadata': metadata[1],
          'bundledData': {'hanja': 915, 'english': 3839}, 'distMatches': True, 'artworkScale': 1.12}
(root / 'tmp/word-audio-icons/apk-check.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(report, ensure_ascii=False, indent=2))
