"""Import metadata and audit ALL existing local MP3s; never generate/copy audio or deploy."""
import argparse, collections, hashlib, json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--source', type=Path, required=True)
parser.add_argument('--check', action='store_true')
parser.add_argument('--decode', action='store_true', help='Audit every existing local MP3 with installed soundfile/numpy')
args = parser.parse_args()
source = args.source
raw = (source / 'content/word-audio/full-manifest.json').read_bytes()
manifest = json.loads(raw)
generation = json.loads((source / 'content/word-audio/full-generation-report.json').read_text(encoding='utf-8'))
assert generation['completed'] == 3839 and not generation['failures']
assert generation['config']['sampleRate'] == 24000 and generation['config']['pauseMs'] == 500
words = json.loads((root / 'data/english/words.json').read_text(encoding='utf-8'))
by_word = {e['word'].upper(): e for e in manifest.values()}
assert len(words) == len(manifest) == len(by_word) == 3839
entries = {}
total = 0
decoded_count = 0
for word in words:
    e = by_word[word['word'].upper()]
    assert e['word'] == word['word'] and e['example'] == word['example'], word['id']
    path = source / 'artifacts/toss-word-audio-full/public/word-audio' / e['file']
    data = path.read_bytes()
    assert hashlib.sha256(data).hexdigest() == e['sha256']
    assert len(data) == e['bytes'] and e['file'] == f"{e['id']}-{e['sha256'][:16]}.mp3"
    assert e['pauseMs'] == 500 and 0 < e['pauseStartSample'] / 24000 < e['seconds'] - .5
    assert e['pauseCentralPeak'] < .001 and not e['missingPhonemeTokens']
    if args.decode:
        import numpy as np
        import soundfile as sf
        pcm, rate = sf.read(path)
        assert rate == 24000 and pcm.ndim == 1
        center = round((e['pauseStartSample'] / rate + .25) * rate)
        left, right = center, center
        while left > center - round(.4 * rate) and abs(pcm[left - 1]) <= .00001:
            left -= 1
        while right < min(len(pcm), center + round(.4 * rate)) and abs(pcm[right]) <= .00001:
            right += 1
        assert (right - left) / rate >= .25, f"unsafe split: {word['id']}"
        assert np.max(np.abs(pcm[:left])) > .001 and np.max(np.abs(pcm[right:])) > .001
        decoded_count += 1
    entries[word['id']] = {k: e[k] for k in ['word', 'example', 'file', 'sha256', 'pauseStartSample']}
    entries[word['id']].update(sourceId=e['id'], sampleRate=24000, pauseMs=500, bytes=e['bytes'])
    total += len(data)
result = {'schemaVersion': 1, 'baseUrl': 'https://crossword-word-audio.minotree0902.workers.dev/word-audio/',
          'sourceManifestSha256': hashlib.sha256(raw).hexdigest(), 'entries': entries}
target = root / 'packages/shared/src/english-audio.json'
text = json.dumps(result, ensure_ascii=False, separators=(',', ':')) + '\n'
if args.check:
    assert target.read_text(encoding='utf-8') == text, 'metadata differs'
else:
    target.write_text(text, encoding='utf-8')
duplicates = collections.Counter(w['example'] for w in words)
print(json.dumps({'mapped': len(entries), 'missing': 0, 'hashMismatches': 0, 'mp3Bytes': total,
                  'duplicateExampleGroups': sum(n > 1 for n in duplicates.values()),
                  'metadataBytes': len(text.encode()), 'decoded': decoded_count, 'mode': 'check' if args.check else 'import'}))
