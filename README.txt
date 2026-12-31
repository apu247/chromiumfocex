INSTALL (for testing)
1. Unzip. Open chrome://extensions and turn on Developer mode.
2. Click "Load unpacked" and choose the focus-lock folder.
3. Click the Focus Lock icon, add your sites, and ask a friend to type the PIN.
4. Reload any tabs that are already open.

LOCK IT ON LINUX (free)
1. Remove the "Load unpacked" copy from the extensions page.
2. In a terminal, inside this folder: sudo bash install.sh
3. Restart the browser. Open chrome://policy and the extensions page to check.
4. Add your sites and set the PIN.

Then make sure you do not have sudo (see the chat instructions).

UNLOCK (administrator): delete focus-lock.json from the browser's
policies/managed folder and restart the browser.
