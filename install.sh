#!/bin/bash
# Locks Focus Lock into the browser. Run: sudo bash install.sh
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Run with sudo."; exit 1; }
SRC="$(cd "$(dirname "$0")" && pwd)"

if command -v google-chrome >/dev/null; then
  BIN=google-chrome; POL=/etc/opt/chrome/policies/managed
elif command -v brave-browser >/dev/null; then
  BIN=brave-browser; POL=/etc/brave/policies/managed
elif command -v chromium >/dev/null; then
  BIN=chromium; POL=/etc/chromium/policies/managed
elif command -v chromium-browser >/dev/null; then
  BIN=chromium-browser; POL=/etc/chromium-browser/policies/managed
else
  echo "No Chrome, Brave or Chromium found."; exit 1
fi
if readlink -f "$(command -v $BIN)" | grep -q snap || grep -qs '/snap/bin' "$(command -v $BIN)"; then
  echo "Snap browsers cannot read the locked files. Install Google Chrome (.deb) instead."; exit 1
fi

DIR=/opt/focus-lock
mkdir -p "$DIR/src" "$POL"
cp "$SRC"/{manifest.json,background.js,content.js,popup.html,popup.js} "$DIR/src/"
KEY=()
if [ -f "$DIR/key.pem" ]; then KEY=(--pack-extension-key="$DIR/key.pem"); fi
rm -f "$DIR/src.crx"
"$BIN" --no-sandbox --pack-extension="$DIR/src" "${KEY[@]}" --no-message-box >/dev/null 2>&1 || true
[ -f "$DIR/src.crx" ] || { echo "Packing failed. Close the browser and try again."; exit 1; }
[ -f "$DIR/src.pem" ] && mv "$DIR/src.pem" "$DIR/key.pem"

ID=$(openssl rsa -in "$DIR/key.pem" -pubout -outform DER 2>/dev/null | sha256sum | head -c32 | tr '0-9a-f' 'a-p')
VER=$(grep -oP '"version":\s*"\K[^"]+' "$DIR/src/manifest.json")

cat > "$DIR/updates.xml" <<XML
<?xml version="1.0" encoding="UTF-8"?>
<gupdate xmlns="http://www.google.com/update2/response" protocol="2.0">
  <app appid="$ID">
    <updatecheck codebase="file://$DIR/src.crx" version="$VER"/>
  </app>
</gupdate>
XML

cat > "$POL/focus-lock.json" <<JSON
{
  "ExtensionInstallForcelist": ["$ID;file://$DIR/updates.xml"],
  "IncognitoModeAvailability": 1,
  "BrowserGuestModeEnabled": false,
  "BrowserAddPersonEnabled": false
}
JSON

chmod 755 /etc "$POL" "$DIR"
chmod 644 "$POL/focus-lock.json" "$DIR/updates.xml" "$DIR/src.crx"
chmod 600 "$DIR/key.pem"
echo "Done. Close $BIN completely, open it again and check the extensions page."
