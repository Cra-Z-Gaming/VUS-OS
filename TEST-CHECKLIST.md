# VUS-OS test checklist (Chromebook / Chrome)

Tick each line. Write down anything odd (what you clicked, what you expected, what happened). Push the new files to GitHub first, then reload the OS.

## 1. New in the 11.25.2026 4:46 PM update
- [ ] Open the App Store (Tools): Calculator and Clock are listed. Install both. Their icons show on the desktop / Start.
- [ ] Calculator: type `2+3*4` and press Enter (14). Try Scientific, `sin(30)` (0.5), the History button, Ctrl+C / Ctrl+V of a number.
- [ ] Clock: set a 10 second timer, switch to the Stopwatch tab, wait: the timer should still ring. Minimize the window first, it should still ring too.
- [ ] Clock: set an alarm for the next minute. It rings and a notification shows.
- [ ] Notes: make two notes, use tabs, close and reopen a tab, search the list, Ctrl+F find and replace.
- [ ] Notes: "Save to Files" makes a file on the Desktop. Change the file in Notepad: the note follows. Type in the note: the file changes.
- [ ] Notes: "Open from Files" opens a .txt or .js file from the Desktop.
- [ ] Gallery opens (it tries both repo paths now).

## 2. Always on Top and Cursor
- [ ] Pin window A, then B: B is on top. Click A: B stays on top. Unpin and pin A again: A jumps to the top.
- [ ] Settings > Cursor: Circle (change radius, color, opacity), Crosshair, a ready-made cursor, your own image. Does the drawn cursor feel laggy? The default should change nothing.
- [ ] The real cursor shows over window edges, text boxes and inside apps.
- [ ] Settings > Apps > App icons: set a custom icon on one app, then Reset.

## 3. Export and Import (Chromebook freeze check)
- [ ] Export all: the bar keeps moving, Cancel works, a file is saved.
- [ ] Import the big backup with Gentle mode ticked. The list of saved databases shows names and sizes. Untick the big ones. Does it get past 2/17 now? Use Pause / Skip / End once each.
- [ ] Run the import again: "restored earlier" shows on the finished databases.

## 4. Explorer, Terminal, languages
- [ ] Explorer: back / forward / up, type a path in the address bar (`C:\Users\Owner\Documents`), the left sidebar, New and Upload menus.
- [ ] `C:\System` opens the OS files read-only; saving one shows the "use the Virtual Machine" message.
- [ ] Terminal: `ls`, `cd Downloads`, `pwd`, right-click a .py or .js file > Run in Terminal, `execute file.js`.
- [ ] `install python` then `py -c "print(1+1)"`, a file with `input()`, Stop button on `while True: pass`, then `uninstall python`. Do `uninstall python` + `install python` once if `urllib` still says "unknown url type".
- [ ] `install javascript`, `js -c "console.log(2+2)"`, `await input("Name? ")`.
- [ ] `install git`, `git clone` of a small public repo, `git status`, `git log`.

## 5. Folder websites
- [ ] Put `index.html`, `style.css`, `script.js` in one folder. Right-click the folder > Run file contents: styles and script both work.
- [ ] Unzip a small open-source game into a folder and run it.

## 6. Virtual Machine (needs the new index.html pushed)
- [ ] Start the VM. A red "VM" badge shows in its taskbar.
- [ ] Inside the VM: `localStorage` and `indexedDB` are empty (DevTools console in the VM frame), your real saved files are not visible.
- [ ] Edit a file in `C:\System` inside the VM, Restart VM: the edit is still there. Reset to default clears it.
- [ ] Export OS, Reset, Import OS: the edits come back.

## 7. Reset and backup
- [ ] Settings > Delete all / factory reset: no errors, Downloads and Documents come back once (no duplicates).

## 8. New on 12.5.2026 (drag, .vexe, Terminal). Push index.html, upd.txt and apps/Terminal/terminal.js first
- [ ] Open a folder window and drag a file onto the Desktop: a copy of the icon follows the pointer the whole way, above every window. Drag several selected files: a number shows next to the pointer. Press Esc during a drag: nothing moves.
- [ ] Make a folder with an index.html (and a css and js next to it). Right-click it > Package as .vexe. Nothing is asked if the folder is fine. Add `<img src="nothere.png">` to the html and package again: you get a list and Package anyway / Cancel.
- [ ] Right-click the .vexe > Run in OS: it runs and NO new folder appears next to it. Close the window, run again: still no folder.
- [ ] Right-click the .vexe > Details shows start page, files, size, made time, "yes (signed)". Right-click > Unpack (to edit the files): a folder appears. Run file contents on that folder asks "Run this program safely?" (try Run in VM, then Run here, don't ask again).
- [ ] A .vexe made before this update (no signature) asks "Run this program safely?" once.
- [ ] Terminal: `package myfolder`, `details myfolder.vexe`, `unpack myfolder.vexe`, `run myfolder.vexe` (it asks where to run), Tab completes the names, `help` lists them.
- [ ] A folder with 100+ files: packaging and running show a progress panel in the corner, Cancel works. While a .vexe runs, searching in Explorer does not list its files.

## 9. New on 12.8.2026 (apps from apps.json come through jsDelivr). Push index.html and upd.txt first
- [ ] Open DevTools > Network and clear it. Open an App Store app that is not saved yet. Try one with a space in its link (Code Editor, File + Folder Viewer), one with no file ending (Timer, YouTube) and one from another person's repo (VusCut). Each shows a request to `cdn.jsdelivr.net/gh/...` and NO request to `raw.githubusercontent.com` for that app, and it opens normally.
- [ ] VUS Scratch (its branch is `develop`, so its link has `@develop`) opens too. If any app shows a failed jsDelivr request followed by a raw.githubusercontent.com request, the fallback worked but jsDelivr could not give that file. Tell Claude which app it was.
- [ ] DevTools > Network > right-click `cdn.jsdelivr.net` > Block request domain. Open an app that is not saved yet: it still opens (after the jsDelivr request fails, the file comes from raw.githubusercontent.com). If jsDelivr is silent instead of refusing, the app opens after about 10 seconds.
- [ ] Open Updates and check for updates: no errors. Installed apps, pins, icon spots and custom icons are all still there.
- [ ] Google Meet and Zoom still open in a new tab. Notes, Terminal, Gallery, Calculator and Clock still load from raw.githubusercontent.com (not jsDelivr).
- [ ] Put `"cdn": false` on one app's entry in apps.json: that app is then fetched only from raw.githubusercontent.com.

## 10. New on 12.8.2026 9:42 PM (GitHub or jsDelivr, whichever answers). Push index.html, upd.txt, apps/Terminal/terminal.js and languages/git.js first
- [ ] Update the OS, update the Terminal app, then in Terminal run `uninstall git` and `install git`.
- [ ] DevTools > Network > block `raw.githubusercontent.com`, reload. The App Store lists apps, an app that is not saved yet opens, What's new loads, `C:\System` lists files. The requests go to `cdn.jsdelivr.net`.
- [ ] Still blocked: `install javascript`, `fetch` a raw.githubusercontent.com link, `git clone` a small public repo.
- [ ] Still blocked: start the Virtual Machine, edit an app file in `C:\System` there, Restart VM, open that app: your edit shows.
- [ ] Unblock GitHub, block `cdn.jsdelivr.net`, close the tab and open the OS again: App Store apps that are not saved yet still open.
- [ ] Block both: opening an app that is not saved shows an error and Network does not keep retrying. Unblock, wait 10 seconds: it works.
- [ ] "Copy diagnostic info" has a "Download host" line.
