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

## 11. New on 12.8.2026 10:07 PM (GitHub token in Settings). Push index.html and upd.txt first
- [ ] Settings > System > GitHub token: paste a real token, Save, then Test. It says the token works and shows 5000 an hour. Save a wrong token and Test: "wrong or has expired".
- [ ] Terminal (git installed): `git config --list` shows `token=(saved)`; `git clone` of a private repo and `git push` use it without asking for a token.
- [ ] Terminal: `git config --global --unset token`, then open Settings > System: it says "No token is saved". Save one in Settings, then `git config --list` shows it saved.
- [ ] Settings > Storage & backup > Export: the Passwords and logins text mentions your GitHub token. Turn it on, set a passphrase, export. Remove the token in Settings, Import the file, Merge, Restore them, enter the passphrase: the token is back.
- [ ] Export again with Passwords and logins OFF and open the .zip's files in a text editor: the token is not in any of them.
- [ ] Settings > Delete all: the token is gone afterwards.

## 12. New on 12.8.2026 11:02 PM (token everywhere, languages in backups, VM warning bar). Push index.html and upd.txt first
- [ ] Settings > System > GitHub token: Save a real token, reload the page, open Explorer > C:\System. DevTools > Network: the request to `api.github.com/repos/Cra-Z-Gaming/VUS-OS/git/trees/...` has an Authorization header. Requests to `raw.githubusercontent.com`, `cdn.jsdelivr.net` and `data.jsdelivr.com` never have one. If that api.github.com request fails with a CORS error and a second one without the header works, tell Claude: the OS still works, but GitHub refused the header from a web page.
- [ ] Save a deliberately wrong token, reload, open C:\System again: the list still loads (the second request has no header). Settings > System > About > Copy diagnostic info has a line saying the saved token didn't work.
- [ ] Terminal: `fetch https://api.github.com/rate_limit` shows a limit of 5000 with a real token saved and 60 without one.
- [ ] Settings > Storage & backup > Export: a ticked "Languages and Git settings" switch lists your installed languages and says the token is never saved there. Export with it on and Passwords and logins off, then open manifest.json from the .zip in a text editor: `langs` and `langcfg` are there and the token is not in any file.
- [ ] In a browser where you ran `uninstall python` and `uninstall git` (or a fresh profile): Import that file, Merge. The Terminal's `languages` command shows Python, JavaScript and Git as installed, your git name and email are back (`git config --list`), the token is not (unless you also restored Passwords and logins). A note says Python downloads its runtime the first time you use it; run `py -c "print(2 + 2)"` to check.
- [ ] Import the same file while offline: the git name and email come back and a note says which languages to `install` later.
- [ ] Virtual Machine app: Start. A red bar "Virtual Machine: never type your real password here" sits above the VM screen and stays in Full screen; Stop hides it. Right-click a .vexe > Run in VM: the same bar is above that window.
- [ ] Virtual Machine > Import OS (pick an OS file): the confirmation text mentions a fake login screen.

## 13. New on 12.9.2026 9:50 PM (MZK downloaded songs in backups). Push index.html and upd.txt first
- [ ] In MZK, download 3 or 4 songs (not a whole album). Settings > Storage & backup > Export: a "MZK downloaded songs (N)" switch is on and shows a size. "Also copy the songs into the backup" under it is OFF. Untick the first switch: the second one greys out and unticks.
- [ ] Export with only the songs switch on (list only). The .zip is small. manifest.json has a `cache` entry with the links, and the zip has no `cache/` folder.
- [ ] In MZK clear the downloads (or use another browser or profile), then Import that file, Merge. The progress panel has a "Downloaded songs" bar and the songs come back. Reload MZK: they show as downloaded and still play with DevTools > Network > Offline switched on.
- [ ] DevTools > Network during that import: the only song requests go to `raw.githubusercontent.com/Cra-Z-Gaming/mzk/...`. Block `raw.githubusercontent.com` and import again after clearing: the same songs come through `cdn.jsdelivr.net/gh/Cra-Z-Gaming/mzk@...`.
- [ ] Import the same file again: no song requests at all (everything is already there).
- [ ] Export again with "Also copy the songs into the backup" ON: the .zip is about as big as your downloads and has `cache/0/...` files. Clear the downloads, switch DevTools to Offline, Import: the songs come back with no requests and play.
- [ ] Offline with a list-only backup: the import gives up after a few songs and ends with a note that GitHub and jsDelivr didn't answer. Go online and Import (Merge) again: it finishes the rest.
- [ ] During a long song import press Pause (nothing moves), Resume, then End import: it stops, the note says you stopped it, and a second import finishes the rest.
- [ ] The sign-in after an import (reported Dec 9, not fixed yet): export with "Save most apps data" ON, import into the other browser or address, open MZK. If you are not signed in, press F12, copy the red errors from the Console and tell Claude (the new web address may need adding under Authorized domains in Firebase).

## 14. New on 12.10.2026 9:09 PM (choose whether a backup holds your VUSL games). Push index.html and upd.txt first
- [ ] Open VUSL and play two or three games so they are downloaded. Settings > Storage & backup > Export: under "Save most apps data" there is a ticked "VUSL games (N)" switch. Untick "Save most apps data": the games switch greys out. Tick it again.
- [ ] Untick "VUSL games" and Export. The .zip is much smaller than before (the games were 1.5 GB of your Nov 15 backup). The "Backup saved" note says "Left out: N VUSL games".
- [ ] Open Export again: "VUSL games" is still unticked (your choice is remembered). Cancel.
- [ ] In another browser or profile (or after Settings > Delete all), Import that small file, Merge. In the "Saved data from other pages" list, VUSL_V17_DB says the downloaded VUSL games were left out when the backup was made. After the import, open VUSL and a game you had played: it downloads again (you need a connection) and then runs.
- [ ] Make a backup WITH the games (tick "VUSL games" again). Import it, Merge: VUSL_V17_DB has a ticked "Include the downloaded VUSL games (N)". Untick it and start: the note at the end says "Left out N downloaded VUSL games". Import the same file again with the tick on: the games come back.
- [ ] If you ever upload a game into VUSL yourself: export with "VUSL games" unticked, import elsewhere, and check that your uploaded game is still there.
- [ ] An older backup, like your original Nov 15 .zip if you still have it: Import, Merge. After VUSL_V17_DB's name appears in the list, it gets the "Include the downloaded VUSL games" tick (no number, because that backup didn't record one). Untick it: the import skips the games and finishes faster.

## 15. New on 12.11.2026 7:37 AM (real click and key sounds). Push the assets folder (assets/sounds/mouseclick.wav and keyclick.wav), index.html and upd.txt first
- [ ] Reload the OS once it is pushed. Click on the Desktop: you hear a real mouse click instead of a beep. Type in Notes: each key press makes a keyboard-like sound (holding a key down plays it once).
- [ ] Settings > Cursor > Sounds: both Test buttons play the new sounds; the volume sliders and on/off switches work.
- [ ] Turn the Wi-Fi off and reload: the sounds still play (the OS keeps its own copy).

## 16. New on 12.11.2026 7:41 PM (apps saved inside a backup). Push index.html and upd.txt first
1. Install two apps from the app list. Open one of them, leave the other never opened. Open Export. Under "Downloaded apps" there is a switch "Also copy each app's code (2)", ticked.
2. Export. When it is done, the message says nothing about missing apps. (Turn your internet off and export again: apps you never opened are listed as "not copied".)
3. Untick "Downloaded apps": the code switch goes grey. Untick the code switch, close and open Export again: it stays unticked.
4. In a clean browser (or after removing the apps and clearing their saved code), Import the backup with Merge. A question appears: "This backup holds saved copies of ...". Choose "Restore the apps". The apps are on the desktop.
5. Turn your internet off, reload the page and open each restored app. They open from the saved copies.
6. Import the same backup again: no question appears, and a note says the apps already have a saved copy here. Nothing is replaced.
7. Import again in a clean browser and choose "Skip the app copies": the apps are listed but no code is restored.
8. When an app in apps.json has changed (new code or a new link) after your backup, import the backup: a message "Newer app versions" names that app, and clicking it opens Updates, where it says "Update available".
9. Take an app out of apps.json (in a test copy of the app list), then import a backup that has it: the app stays on the desktop and opens.

## 17. New on 12.12.2026 10:19 AM (padlocks in Export, sign-ins under the passphrase). Push index.html and upd.txt first
1. Open Export. A small padlock sits next to Downloaded apps, Desktop positions, Start menu and Settings (and Languages when you have some). Click the one next to Settings: it lights up and says "locked", "Passwords and logins" turns on and the passphrase boxes appear. Click it again: it goes back. Turn "Passwords and logins" off: every padlock turns off.
2. Lock Settings and Desktop positions, type a passphrase (8+ characters) twice, Export. The "Backup saved" message says what was locked. Open Export again: the same padlocks are still on.
3. In a clean browser, Import that backup with Merge. The list says "locked parts, restored only with the passphrase". Press "Restore them", type a wrong passphrase (it is refused), then the right one: your settings and icon positions come back.
4. Import it again in a clean browser and press "Skip them": the apps and everything not locked come back, settings and positions do not, and the notice says the locked parts were not restored.
5. Sign in to MZK, then Export with "Passwords and logins" OFF. Import that in a clean browser: MZK is NOT signed in (the sign-in database is left out). Export again with "Passwords and logins" ON and a passphrase, import with "Restore them" and the passphrase: MZK is signed in.
6. In the Import list of saved databases, firebaseLocalStorageDb only shows up when the passphrase was given.

## 18. New on 12.12.2026 2:16 PM (Export and Import look). Push index.html and upd.txt first
1. Export a backup: the window has a header and sections. Every checkbox and padlock still works as before (lock Settings, turn on "Passwords and logins", and so on).
2. Import a backup: the first window lists what is inside with icons and counts. Check the numbers match what you exported. Locked and encrypted parts show a badge.
3. Press Merge: the follow-up windows (restore the encrypted parts, restore the saved apps, saved databases) all look the same style. Press Esc on each: it still acts like Cancel / Skip.
4. Try the Replace choice on a test browser: it still asks the same way and does the same as before.
5. Look at all of it in both the dark and the light theme.

## 19. New on 12.13.2026 3:42 PM (home folders, old VUSL copy, padlocks per settings group, .vexe loader, new prompts). Push index.html and upd.txt first
1. Home folders: make your own folder on the Desktop and call it "Downloads". Export a backup, then Import it with Merge, and Merge again. Open This PC: Downloads and Documents (the real ones) show once each, and your own "Downloads" folder holds only what you put in it.
2. Old VUSL copy: Settings > Storage > Measure saved data from other pages. If you have both VUSL_V16_DB and VUSL_V17_DB (or any lower and higher number), only the older one has a "Remove old copy" button. Press it: it asks, names the newer one, mentions uploaded games and Export. Press Cancel. (Press "Remove it" only when you really don't need that copy: it can't be undone.) With VUSL open, removing it says to close VUSL first.
3. Icon positions: delete a file or app that sits on the Desktop, then Export with "Desktop positions" ticked. The "Backup saved" message ends with "Left out N icon positions of files and apps that no longer exist". Your Desktop icons did not move.
4. Padlocks per settings group: open Export. Next to Appearance, Cursor, Clock, Windows and Updates, storage and Recycle Bin there is a padlock. Lock only Cursor, type a passphrase twice, Export. Import into a clean browser and press "Skip them": your other settings come back, the cursor settings do not. Import again with "Restore them" and the passphrase: the cursor settings come back too. Click the padlock next to Settings: the small ones show as locked and can't be clicked until you unlock Settings.
5. Big .vexe (more than 30 files or 20 MB): the loading box has Pause, Skip this file and Cancel. Pause holds it until Resume. Cancel while paused still stops it. (Skip is for a file that hangs; a message lists what was skipped.)
6. Settings > System > Programs (.vexe) > Load speed: Auto, Gentle, Fast. Gentle waits a little after every file. Export and Import into a clean browser: the choice is still there.
7. New look: when Import asks for the backup's passphrase it is a card with a key icon. Type a wrong one: the message is red and readable, and the box gets a coloured frame while you type. Other places that ask for your password (for example changing it in Settings) show a card with a lock icon. The progress box during Export and Import has an icon in its title. "Replace your data?", "Last check", "Import finished" and "Not a backup" (import a text file) all share the same style. Look at them in the dark and the light theme. The lock screen itself looks as before.
8. In Export, turn every box off and press Export: a card says "Nothing was selected" and no "Exporting backup" box stays on the screen.
