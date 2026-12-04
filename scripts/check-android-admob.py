"""Inspect built Debug APK and processed Release resources without serving real ads."""
from pathlib import Path
from zipfile import ZipFile
import json
import os
import re
import subprocess
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
app = root / 'apps/mobile/android/app'
apk = app / 'build/outputs/apk/debug/app-debug.apk'
aapt = Path(os.environ['ANDROID_HOME']) / 'build-tools/36.0.0/aapt.exe'
def dump(*args):
    return subprocess.check_output([str(aapt), *map(str, args)]).decode('utf-8')

resources = dump('dump', '--values', 'resources', apk)
expected = {
    'admob_app_id': 'ca-app-pub-3940256099942544~3347511713',
    'admob_banner_id': 'ca-app-pub-3940256099942544/6300978111',
    'admob_interstitial_id': 'ca-app-pub-3940256099942544/1033173712',
}
for name, value in expected.items():
    assert re.search(r'resource (0x[0-9a-f]+) .*:string/' + name + r':[^\n]*\n\s*\(string8\) "' + re.escape(value) + '"', resources), name
assert '8070497340255865' not in resources
app_id_resource = re.search(r'resource (0x[0-9a-f]+) .*:string/admob_app_id:', resources).group(1)
manifest = dump('dump', 'xmltree', apk, 'AndroidManifest.xml')
entry = manifest[manifest.index('com.google.android.gms.ads.APPLICATION_ID'):]
assert '@' + app_id_resource in entry.split('E: ', 1)[0]
assert 'com.google.android.gms.permission.AD_ID' in manifest
release = ET.parse(app / 'build/intermediates/incremental/release/mergeReleaseResources/merged.dir/values/values.xml').getroot()
values = {node.get('name'): node.text for node in release.findall('string')}
production = {
    'admob_app_id': 'ca-app-pub-8070497340255865~8760873879',
    'admob_banner_id': 'ca-app-pub-8070497340255865/5787438209',
    'admob_interstitial_id': 'ca-app-pub-8070497340255865/6908948189',
}
assert all(values[name] == value for name, value in production.items())
release_manifest = (app / 'build/intermediates/merged_manifest/release/processReleaseMainManifest/AndroidManifest.xml').read_text()
assert 'com.google.android.gms.ads.APPLICATION_ID' in release_manifest and '@string/admob_app_id' in release_manifest
assert 'android:debuggable="true"' not in release_manifest
with ZipFile(apk) as archive:
    plugins = json.loads(archive.read('assets/capacitor.plugins.json'))
    assert any(p['pkg'] == '@capacitor-community/admob' for p in plugins)
    scripts = '\n'.join(archive.read(n).decode() for n in archive.namelist() if n.startswith('assets/public/') and n.endswith('.js'))
    assert '8070497340255865' not in scripts
    assert 'requestConsentInfo' in scripts and 'showPrivacyOptionsForm' in scripts

log = (root / 'tmp/admob-build.log').read_text(encoding='utf-16')
assert 'BUILD SUCCESSFUL' in log
assert 'com.google.android.gms:play-services-ads:25.4.+ -> 25.4.0' in log
assert 'com.google.android.ump:user-messaging-platform:4.0.0' in log
report = {'debugIds': expected, 'releaseMergedIds': production, 'releaseApkBuilt': False,
          'plugin': '8.5.1', 'googleMobileAds': '25.4.0', 'ump': '4.0.0',
          'testAdsActuallyDisplayed': False, 'physicalTestDeviceRegistered': False,
          'releaseManifestChecked': True, 'debugManifestAppIdChecked': True}
(root / 'tmp/admob-baseline/admob-check.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
print(json.dumps(report, indent=2))
