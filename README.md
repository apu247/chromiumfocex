# ChromiumFoceX

**A digital detox extension for Chromium-based browsers, primarily designed for Linux.**

ChromiumForceX helps you stay away from distracting websites by setting daily usage limits. Add websites, assign time limits, and once the allocated time runs out, access is blocked.

### PIN Protection

- A PIN is required to change website time limits.
- Set the PIN once and forget it, or let someone you trust set and keep it for you.
- Includes **10 minutes of emergency access per day** for situations when you genuinely need temporary access.

The goal is simple: make it harder to bypass your own restrictions when you feel tempted to keep browsing.

---

## Screenshots

<img width="1272" height="607" alt="image" src="https://github.com/user-attachments/assets/ebb45388-cd7c-4b30-860c-6e6e67a8297c" />
<img width="424" height="239" alt="image" src="https://github.com/user-attachments/assets/91dd1724-1098-4e90-9f9c-9227f7cdc173" />
<img width="398" height="409" alt="image" src="https://github.com/user-attachments/assets/dc351aa0-b17c-4f69-ab3f-c1386cda01e8" />



## Installation

### 1. Standard Installation

1. Extract the downloaded ZIP file.
2. Open `chrome://extensions` in your Chromium-based browser.
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the `focus-lock` folder.
5. Click the Focus Lock extension icon and add the websites you want to restrict.
6. Ask a trusted person to enter and set the PIN.
7. Reload any website tabs that were already open.

### 2. Linux Installation (Recommended)

For stronger protection against casually removing the extension, use the Linux policy-based installation.

1. First, remove the manually installed **Load unpacked** version from your browser's extensions page.
2. Open a terminal inside the extracted project folder.
3. Run:

```bash
sudo bash install.sh
```

4. Restart your Chromium-based browser.
5. Open `chrome://policy` and check that the extension policy has been loaded.
6. Check the extensions page to confirm that the extension is installed.
7. Add your websites and set the PIN.

**Important:** For the intended restriction to work, make sure you do not have administrator (`sudo`) access to the Linux system. See the separate setup instructions for details.

---

## Administrator Unlock

If you need to remove the managed installation:

1. Locate the browser's managed policies directory.
2. Delete `focus-lock.json` from that directory.
3. Restart the browser.

This removes the managed policy configuration.

---

**ChromiumForceX — Take control of your browsing time.**
