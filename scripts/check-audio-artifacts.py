"""Inspect already-built bundles/APK and compare the preserved debug signature."""
from pathlib import Path
from zipfile import ZipFile
import hashlib, json, os, subprocess

root = Path(__file__).resolve().parents[1]
words = json.loads((root / 'data/english/words.json').read_text(encoding='utf-8'))
results = {}
for platform, artifact, prefix in [
    ('toss', 'apps/toss/modu-ieum.ait', 'sources/'),
    ('mobile', 'apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk', 'assets/public/'),
]:
    path = root / artifact
    with ZipFile(path) as z:
        names = z.namelist()
        assert not any(n.lower().endswith(('.mp3', '.wav', '.ogg', '.m4a')) for n in names)
        scripts = '\n'.join(z.read(n).decode('utf-8') for n in names if n.startswith(prefix) and n.endswith('.js'))
        assert 'speechSynthesis' not in scripts and 'SpeechSynthesisUtterance' not in scripts
        assert all(w['id'] in scripts for w in words)
        assert 'crossword-word-audio.minotree0902.workers.dev' in scripts
        files = [p for p in (root / f'apps/{platform}/dist').rglob('*') if p.is_file()]
        for file in files:
            name = prefix + file.relative_to(root / f'apps/{platform}/dist').as_posix()
            assert z.read(name) == file.read_bytes(), name
        results[platform] = {'bytes': path.stat().st_size, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
                             'matchedDistFiles': len(files), 'mappedIds': len(words), 'embeddedAudioFiles': 0}

tools = Path(os.environ['ANDROID_HOME']) / 'build-tools/36.0.0'
old = root / 'tmp/apk-backups/2026-12-02-english-mp3/app-debug-before-mp3.apk'
new = root / 'apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk'
certs, metadata = [], []
for path in [old, new]:
    output = subprocess.check_output([str(tools / 'apksigner.bat'), 'verify', '--print-certs', str(path)]).decode('utf-8')
    certs.append(next(line for line in output.splitlines() if 'certificate SHA-256 digest:' in line))
    output = subprocess.check_output([str(tools / 'aapt.exe'), 'dump', 'badging', str(path)]).decode('utf-8')
    metadata.append([line for line in output.splitlines() if line.startswith(('package:', 'sdkVersion:', 'targetSdkVersion:', 'application-label:'))])
assert certs[0] == certs[1]
assert metadata[0] == metadata[1]
results['androidSignatureUnchanged'] = True
results['androidMetadata'] = metadata[1]
out = root / 'tmp/audio-checks/artifacts.json'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(results, ensure_ascii=False))
