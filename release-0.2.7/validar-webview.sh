#!/usr/bin/env bash
set -euo pipefail
adb shell wm size 1080x2424
adb shell wm density 420
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
mkdir -p android-webview
url=https://github.com/flinttgaverdale/cinematico/releases/download
curl -fL --retry 3 "$url/beta-0.2.6/Cinematico-Android-Beta-0.2.6.apk" -o beta6.apk
curl -fL --retry 3 "$url/beta-0.2.7/Cinematico-Android-Beta-0.2.7.apk" -o beta7.apk
echo 'c8fed6d257a5e7d62084da31ee2c06ead31a1fc4244389115d5f15bef024cc49  beta7.apk' | sha256sum --check --strict
adb install beta6.apk
adb shell dumpsys package "$PACKAGE" > beta6-package.txt
grep -F 'versionCode=6 ' beta6-package.txt
adb install -r beta7.apk
adb shell dumpsys package "$PACKAGE" > beta7-package.txt
grep -F 'versionCode=7 ' beta7-package.txt
adb shell svc wifi disable
adb shell svc data disable
adb shell am start -W -n "$PACKAGE/io.github.flinttgaverdale.cinematico.MainActivity"
python - <<'PY'
import re, subprocess, time
from pathlib import Path
from xml.etree import ElementTree

folder = Path('android-webview')

def adb(*command):
    return subprocess.check_output(['adb', *command], timeout=25)

def wait_for(text):
    for _ in range(10):
        try:
            adb('shell','uiautomator','dump','/sdcard/cine-v91.xml')
            xml = adb('shell','cat','/sdcard/cine-v91.xml').decode()
            if text in xml:
                return xml
        except (subprocess.CalledProcessError, subprocess.TimeoutExpired, UnicodeError):
            pass
        time.sleep(2)
    raise AssertionError(f'Android WebView did not expose {text!r}')

def tap(xml, label, field=False):
    nodes = list(ElementTree.fromstring(xml).iter('node'))
    if field:
        node = next(node for node in nodes if node.get('class') == 'android.widget.EditText')
    else:
        node = next(node for node in nodes if any(value.strip().startswith(label)
                    for value in (node.get('text',''),node.get('content-desc',''))))
    left, top, right, bottom = map(int,re.findall(r'\d+',node.attrib['bounds']))
    adb('shell','input','tap',str((left+right)//2),str((top+bottom)//2))

def capture(name):
    pixels = adb('exec-out','screencap','-p')
    assert pixels.startswith(b'\x89PNG')
    (folder/f'{name}.png').write_bytes(pixels)

initial = wait_for('Ver propuestas')
capture('01-crear')
tap(initial,'Tu progresión',field=True)
adb('shell','input','text','Am%sF%sC%sG')
adb('shell','input','keyevent','KEYCODE_ENTER')
result = wait_for('Ideas para continuar')
capture('02-propuestas')
tap(result,'Inspiración')
wheel = wait_for('Círculo de quintas')
assert 'Seleccionar C' in wheel
capture('03-inspiracion')
print('Verified the signed beta.6 to beta.7 upgrade and rendered the offline creation and wheel in Android WebView.')
PY
