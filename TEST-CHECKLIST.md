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
- [ ] Google Meet and Zoom still open in a new tab. Notes, Terminal, Gallery, Calculator, Clock and Calendar still load from raw.githubusercontent.com (not jsDelivr).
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

## 20. New on 12.15.2026 4:57 PM (save a copy before Replace, last backup and reminder, VMs forget, program saves in a VM). Push index.html and upd.txt first
1. Save a copy first: Settings > Storage & backup > Import..., pick a backup file, press Replace. The "Replace your data?" card has "Save a copy first" (the keyboard focus starts there), a red "Continue" and "Cancel". Press "Save a copy first": the Export list opens. Press Export: a backup file downloads and the card comes back saying "Your copy was saved", with a "Save another copy" button. Do it again but close the Export list with Cancel: the card comes back and nothing was saved. "Continue", then "Last check", replaces as before; "Cancel" leaves everything alone.
2. Last backup: Settings > Storage & backup shows "Last backup: ..." under Export and Import. In a browser that never made a backup it says "No backup has been made from this browser yet." After an Export it shows the date, the time and "(today)". The copy made from the Replace card counts too; an Export you cancel does not.
3. Reminder: next to it, "Remind me to back up" offers Never, Every week, Every 2 weeks, Every month (default) and Every 2 months. The count starts at your last backup, or at the first start of this version if that is later, so a real test takes a week. To see the notice now: choose Every week, press F12, open the Console and run `save("bkSince", Date.now() - 864e6); save("lastBackup", Date.now() - 864e6); save("bkNag", 0)` (this only pretends that the last backup and the first start were 10 days ago), then restart the OS (or reload the page). A few seconds after the start a "Time for a backup?" notice appears (never over the lock screen: if it is up, the notice waits until you sign in). Click it: Settings opens on Storage & backup. It comes back at most every 3 days (run `save("bkNag", 0)` to see it again), and "Never" turns it off. Export and Import into a clean browser: the choice is still there.
4. A VM forgets: open Virtual Machine and press Start. Inside the VM open File Explorer > C: > System, open a file such as apps/notes.js, change a letter and press Save. The status line says "Running · 1 edited file (forgotten when you stop; Export OS keeps them)" and the window title starts with *. Restart keeps the edit. Press Stop: it asks "Stop the VM? It forgets its 1 edited file..." (the focus is on Cancel); Cancel keeps it, "Stop and forget" ends the VM, and after Start the edit is gone. Closing the window with the X asks the same way. With no edits, Stop and X do not ask. Export OS saves the edits to a file; Import OS loads a file into the window (not into your browser's storage).
5. Old VM edits: only if an older version of the OS had saved VM edits in this browser, the Virtual Machine window asks "Old VM edits found" when it opens. "Save to a file" downloads them (then asks if the old copy may go), "Remove them" asks once more before it deletes, "Not now" (or Esc) leaves them. A browser that never edited a VM does not see this.
6. Programs in a VM: right-click a .vexe, or a folder with a page that uses localStorage (for example a game that keeps a score), and choose Run in VM. The program now runs and keeps its data in memory (before, it stopped with a security error); a second page of the program sees the same data. In the VM window press Export saves: "<name> saves <date>.json" downloads (a program that saved nothing says so). Close the VM window and run the program in a VM again: the data is gone. Press Import saves, pick the file and "Import and restart": the program finds its data when it starts. A file from another program shows a warning first; a file that is not a saves file is refused with a short message.
7. Look at all of these in the dark and the light theme: the Replace card, "Old VM edits found", "Import saves?", the Stop question, and the Backup lines in Settings.

## 21. New on 12.15.2026 10:29 PM (the browser is asked to keep your data). Push index.html and upd.txt first
1. Settings > Storage & backup: under the storage numbers there is a line that starts with "Protected." or "Not protected." (a browser that cannot say shows nothing there). Chrome decides this by itself, so what you see depends on your Chrome, not on VUS-OS.
2. If it says "Not protected.": press "Ask the browser to protect it". Either the line turns into "Protected." or it stays and says "The browser said no for now". Chrome answers silently, usually yes for a page that is bookmarked (Ctrl+D) or installed as an app from the Chrome menu, and used often. After bookmarking, press the button again, or restart VUS-OS: it asks by itself a few seconds after every start while the data is not protected.
3. Switch to another Settings page and back, or open Settings again: nothing asks the browser again by itself (only a start and the button do).
4. Guest mode: the line is not shown and nothing is asked.
5. Look at the line in the dark and the light theme.

## 22. New on 12.16.2026 2:12 PM (storage sizes). Already pushed
1. Settings > Storage & backup: the first block lists "Whole site", then "Your files", "Recycle Bin", "Saved apps", "Everything else (games, other pages)" and "Small saved settings, counted separately". The parts add up to the Whole site number (that number is Chrome's own estimate, so a few KB off is normal). Delete a file so it goes to the Recycle Bin and open the page again: only the Recycle Bin line grows.
2. Settings > Storage & backup > Export...: under the tick boxes a line says "Rough size: ... of files and app copies" and that Recycle Bin items are not included. Tick and untick Files and Apps: the number changes. Saves from games and other pages, and downloaded songs, are not in it (the line says so).

## 23. New on 12.16.2026 3:01 PM (Settings search). Already pushed
1. Open Settings: a search box sits above the page list. Type "sound": the results show lines with the page name under each. Click one: that page opens, scrolls to the setting and outlines it for about 2 seconds.
2. Type "backup export": press Enter: the first result opens. Type "zzz": it says "No settings match."
3. Press Esc in the box: the search clears and the page you were on shows. Clicking a page in the list clears the box too.
4. Look at the box and the results in the dark and the light theme.

## 24. New on 12.16.2026 3:01 PM (reopen windows) and 3:20 PM (Restart). Already pushed
1. Settings > System > Multitasking: "Reopen windows after a reload" is on. Open File Explorer, Settings and Notes, move and resize one, minimize one, maximize one. Press F5: the same windows come back in the same places, sizes and states.
2. Close the tab and open VUS-OS again: the windows come back too.
3. The case only real Chrome can show: open chrome://discards in a second tab, press Urgent Discard next to the VUS-OS tab, then click the VUS-OS tab. The page reloads and the windows come back.
4. Turn the switch off and press F5: no windows. Turn it on again: they are saved at once.
5. Text you had not saved (for example in Notes) is not kept. That is expected.
6. Guest mode: the switch is not in Settings and no windows come back.
7. Restart VUS-OS from the Start menu: the windows come back after the boot screen. After an OS update the windows still come back too.

## 25. Calendar (3:20 PM) and the fixes of 12.16.2026 9:24 PM. Push index.html, apps/calendar.js and upd.txt first (the Calendar was rebuilt on 12.18.2026 5:06 PM: items 1, 3 and 8 describe the old simple month grid and item 5 changed, use section 27 for the new one)
1. App Store > Tools: Calendar is listed. Install it: the icon shows on the desktop. Open it: a month grid with today marked, and the buttons previous, Today and next.
2. Click Dec 25 (or Jan 1): the line under the date says Merry Christmas! (Happy New Year!). Set your birthday in Settings > User: that day says "Happy birthday!" and its number is coloured like a holiday.
3. Type an event, pick a time (or none), press Add: it shows in the list for that day and the date gets a dot. Delete removes it.
4. Add an event two minutes from now, close the Calendar window and wait: a notice "Reminder: ..." shows within 30 seconds of that time. Click it: the Calendar opens. It does not show again.
5. New: add an event for a time more than 30 minutes ago: no notice. Add one with no time: one notice, any time after 9:00. (Changed on 12.18.2026 5:06 PM: an event saved after its notification time no longer rings for that time. See section 27, item 7.)
6. Backup: Export with "Save most apps data" ticked, delete the event, Import and choose Merge: the event is back.
7. New: click inside a text box (for example the Settings search box), then drag another window by its title bar: it moves on the first press (before, the first press did nothing).
8. Look at the Calendar in the dark and the light theme.

## 26. New on 12.17.2026 2:11 PM (Accessibility). Push index.html and upd.txt first
1. Settings has a new page, Accessibility (after Time & language). Type "contrast", "motion" or "text size" in the Settings search box: each finds it.
2. Text size: choose "Larger (130%)". The taskbar, the Start menu, Settings and open apps get bigger at once. Open Calculator, Notes, Clock and Calendar: their text is big too. Choose "Normal": everything is exactly the old size again. Switch between sizes a few times: it never drifts. Press F5: the size you chose is still on. At "Largest (150%)" the taskbar clock still shows both lines. Games and programs inside a frame keep their own text size (that is expected).
3. Animations: choose "Reduce them": opening, closing and minimizing windows, the Start menu and notices appear without sliding or fading. "Match my device" follows the reduce-motion setting of your computer (Windows: Settings > Accessibility > Visual effects > Animation effects off; ChromeOS: Settings > Accessibility > Reduce animations; reload after changing it). "Keep them" ignores that setting.
4. High contrast, dark theme: the desktop is plain black; windows, the taskbar, the Start menu, dialogs and notices have thin white borders; text is white and the highlight colour is yellow. Look at Start, Settings, File Explorer, a dialog, a notice, a right-click menu and some apps: write down anything grey on grey or text that disappears. Switch to the light theme: black on white. Turn it off: the wallpaper and the normal look come back.
5. Keyboard: click the empty desktop, then press Tab many times. The focus visits the Start button, the search box, pinned apps, open apps, the network and battery icons, the clock, the bell and Show desktop, each with a thick outline. Enter or Space uses it: the clock opens the calendar, the bell opens the notices, an app button minimizes or brings back its window, a pin opens the app. Shift+Tab goes back.
6. Click a button with the mouse: no thick outline shows (only keyboard use shows it). Turn "Clear outline..." off: Tab shows no thick outline.
7. The outline colour is easy to see in the dark and the light theme.
8. Backup: change the four options, Export (settings ticked), put them back to normal, Import and choose Replace: the four options come back.

## 27. New on 12.18.2026 5:06 PM (bigger Calendar). Push index.html, apps/calendar.js and upd.txt together (the new Calendar needs the new index.html)
1. Open the Calendar. The window is bigger. Buttons: previous, Today, next, the month name, Month / Week / Day / Year / Agenda, a search box, a gear, "+ New event". Click Week, Day, Year, Agenda: each draws. In the Week and Day views the hours run down the side and a red line marks now.
2. Click the month name: a small box with Month and Year. Type 12345 and press Enter: "June 12345"-style month shows (any year from 1 to 270000 works; 0 or 270001 is refused). Click Today to come back.
3. Click "+ New event". Type a title and notes (try a very long text), pick a date, untick All day and pick a start and end time. Save: the event shows on its day with its time. Click it: the editor opens with everything filled in. Change something, Save.
4. In the editor try: Duplicate; Delete (an Undo bar shows for a few seconds, Undo brings it back); Ends on another day (a 3-day event shows on all 3 days).
5. Repeats: choose Every weekday, then delete one of the days: "Only this day" leaves out just that day, "Every repeat" removes the entry. Try Custom (every 2 weeks, Mon and Wed, after 3 times).
6. Notify me: add 3 notifications (0 minutes, 10 minutes, 1 day) to an event two minutes from now; the 10-minute one rings at once. Close the Calendar window. At the start time the "at the start" notice shows. Click a notice: the Calendar opens on that day. Untick Notify me on another event: it never rings. An all-day event rings at 9:00.
7. An event you save after its reminder time does not ring for that time (for example one added for 5 minutes ago). One added for 10 minutes from now with "0 minutes" does ring at its time. (This replaces the "it still rings once" part of section 25, item 5.)
8. Type in the quick-add box next to the day: "Lunch 12:30pm" (time 12:30), "Call at 9am", "Buy milk" (all day). Press Enter each time.
9. Drag a one-day event from one day to another in the month view.
10. Search: type part of a title or of the notes: events from every year are listed; click one to open it. Esc clears the search.
11. Gear: "Week starts on Monday", "Show week numbers", "Show holidays". Close and reopen the Calendar: the settings and the last view are still there.
12. Keyboard: click a day, then the arrow keys move the day, PageUp and PageDown change the month, T = today, N = new event, Enter = new event on that day, Esc closes the editor.
13. Backup: Export (apps data ticked), delete an event, Import (Replace): the events, repeats and notifications are back. Events made with the old Calendar still show and keep their notification.
14. Look at the Calendar in the dark and light theme, with High contrast, and with the text size at 130% or 150%. Make the window narrow: the day panel moves below the grid.

## 28. New on 12.18.2026 10:08 PM (apps update on the loading screen, Download source). Push index.html and upd.txt first
1. Loading screen with an update: push a new version of one saved app, then open the console of the VUS-OS tab and run `localStorage.removeItem("vos2_lastAppCheck")` (Guest mode uses `vosg_` instead of `vos2_`) and reload through the launcher. The lines under the logo say "Checking N apps" and "<name>: updated". The desktop opens with NO "Updating apps" box. Open that app: it is the new version.
2. Same command and reload with nothing changed: the last boot line is "Apps are up to date" and the desktop opens as normal.
3. Slow connection: DevTools > Network > Slow 3G, then item 1 again. The desktop opens after about 6 seconds even if the check is not done; when the check finishes with an update, a notice offers a restart.
4. Settings > Apps: turn "Update apps automatically" off, then item 1: the boot log has no "Checking" line.
5. Restart VUS-OS (Start menu): the boot screen shows, the desktop comes back, and no "Updating apps" box shows.
6. Settings > Apps > Download source has three choices: Automatic (the default on a fresh profile), GitHub only, jsDelivr only, with a short note under it.
7. GitHub only: after VUS-OS has loaded, DevTools > Network > Network request blocking, add `*raw.githubusercontent.com*`. Install an app or run `sys-upd`: it fails, ONE notice says GitHub isn't answering (clicking it opens Settings > Apps), and the Network tab shows NO request to cdn.jsdelivr.net. Remove the block and wait 10 seconds: downloads work again.
8. jsDelivr only: block `*cdn.jsdelivr.net*` instead: the same, with the notice naming jsDelivr and no request to raw.githubusercontent.com. Unblock: downloads (also apps.json) now come from cdn.jsdelivr.net (Network tab). This is the one check Claude could not do: jsDelivr is blocked in its sandbox.
9. Automatic with `*raw.githubusercontent.com*` blocked: downloads still work through jsDelivr and no notice shows (the old behaviour).
10. Change the setting back and forth: the new choice is used at once, with no reload.
11. Set the desktop picture to a link of an image on raw.githubusercontent.com and Download source to jsDelivr only: the picture comes from cdn.jsdelivr.net (Network tab). The same for a tab icon link.
12. Terminal: use the fetch command with a github.com link that has /blob/ in it (a file's page on GitHub): it gives the file's text, not a web page.
13. Copy diagnostic info: the text says which Download source is set.
14. In a fresh browser profile (or Guest mode) the click and key sounds are off; Settings > Cursor > Sounds can turn them on.

## 29. New on 12.19.2026 11:30 PM (Calendar: repeats on a weekday, Done box, dragging, colour filter, countdowns, time zones, sounds, links and files, birthdays, .ics / .vcf, clock panel and lock screen). Push index.html, apps/calendar.js and upd.txt together (the new Calendar needs the new index.html)
Claude tested all of this in headless Chromium with the network faked (244 checks in 5 new suites, plus every older suite). Things only a real Chrome can show are marked REAL.
1. Open the Calendar. Make an event on a Tuesday, Repeat: the list says "Every month on the 2nd Tuesday" (or 1st / 3rd / 4th / last when that is what the date is). Save, go to next month: it sits on the right Tuesday.
2. Make one on Thanksgiving (4th Thursday of November), "Every year on the 4th Thursday of November": next year's one is on the 4th Thursday, not the same date.
3. Tick the Done box next to an event in the day list: it is crossed out in the month. A repeating event is only ticked on that day. Gear > "Hide events that are done" hides them.
4. Done events give no notification (make one that starts in 2 minutes with a 1 minute notification, tick it, wait).
5. REAL: Week view, press on a timed event and drag it down 1 hour: it moves (snaps to 15 minutes), a message with Undo shows, and the editor does NOT open. Drag it to another day's column. Drag the strip at its bottom edge to change the end. Also try with a Chromebook touchpad (tap-drag).
6. Dragging a repeating event to another day asks "Only this day"; dragging it up or down asks "Every repeat" or "Only this day".
7. Colours button: untick a colour: those events vanish from every view; notifications for that colour still ring; search still finds them. "Show all colours" brings them back. The choice is remembered after closing the Calendar.
8. Turn on "Show a countdown" in an event: the strip under the buttons says "12 days left". Click it: the Calendar goes to that day. A birthday with a birth year shows "Ann · turns 30".
9. REAL: time zone. New event 9:00 AM, Time zone = Asia/Kolkata. The editor says what that is in your time. The month shows it at your time (and on your day). The day list shows both ("10:30 PM (9:00 AM Kolkata)"). Do this for a day before and after your daylight saving change: the Kolkata event shifts by an hour in your time, the Kolkata time stays 9:00. Notifications ring at YOUR time.
10. REAL: gear > Reminder sound: pick Bell and Test: you hear it. Make an event 1 minute away with a notification at 0, close the Calendar window: the notification shows and the sound plays. Do not disturb on: the notification shows, no sound. An event with "No sound" is silent.
11. Add a link (example.com becomes https://example.com) and a mailto: link to an event: they show in the day list and Agenda, open in a new tab, and clicking one does not open the editor. A javascript: link is refused.
12. Attach a file from VUS-OS (File Explorer must have one): click it in the day list: the file opens. Delete the file, click again: "not in VUS-OS any more". Export a backup: it stays small (only the link is stored).
13. Birthday: tick Birthday, give the birth year: it repeats every year, all day, shows "turns N".
14. REAL: gear > "Export all events (.ics)": the browser downloads VUS-OS-Calendar-<date>.ics. Open it in Notepad: BEGIN:VCALENDAR... Import it into Google Calendar or Outlook: events, repeats and notifications arrive.
15. REAL: export a real calendar from Google Calendar (Settings > Import & export > Export) and from Outlook / Apple Calendar, then gear > Import: the events arrive at the right times (your own time zone), repeats work, a message tells you how many were added and how many repeats were too fancy. Import the same file again: "Nothing new to import". Undo removes the whole import.
16. REAL: export contacts as .vcf from Google Contacts (or Apple / Outlook), then gear > Import: every contact with a birthday becomes a yearly birthday ("Name's birthday"). Contacts without a year show no age.
17. Click the taskbar clock: under the month, today's events and countdowns are listed (nothing extra when there are none). Click one: the Calendar opens on that day.
18. Settings > Widgets: "Calendar events" and "Calendar countdowns" are in the list and OFF. Turn them on for the desktop: they show on the desktop. On the lock screen (a password and a layout with widgets are needed) they only show when you turn them on there.
19. Look at the Calendar in the dark and the light theme, at 150% text size, and with the window made narrow (the toolbar wraps, nothing is cut off).

## 30. New on 12.22.2026 6:12 AM (File history, icons and windows when the browser window is small). Push `index.html` and `upd.txt` (no other file changed)
Claude tested the File history, icon and window parts in headless Chromium with the network faked (78 checks in 3 new suites, plus every older suite). Things only a real Chrome can show are marked REAL.
1. Make a text file on the desktop (right-click > New > Text document), open it, type "one", Save. Type "two", Save again. Right-click the file > Previous versions...: it lists one version that reads "one" (the empty file it started as is never kept).
2. Type "AAA", Save. Wait 6 minutes (or change the PC clock forward). Type "BBB", Save. Right-click > Previous versions...: one version shows "AAA". Save "CCC" right away: no new version (at most one every 5 minutes). After another 6 minutes, save "DDD": a version "CCC" appears above "AAA".
3. In the Previous versions window click a version: its text shows below. Press "Restore this version" and confirm: the file holds that text (close and open it again in Notepad to see it). Open the window again: the text the file had before the restore is the newest version, so a restore can be undone.
4. "Save as a new file": a new file named like "name (2026-12-22 06.10).txt" appears next to the original. "Delete this version" and "Delete all versions of this file" ask first; the file itself never changes.
5. Notepad: File > Previous versions... opens the same window for the open file (a file that was never saved says to save it first).
6. A picture, a PDF and a file over 256 KB have no "Previous versions..." in their right-click menu (or keep nothing). Notes with a linked file: type for a few minutes; the file's versions grow no faster than one per 5 minutes.
7. Settings > Storage & backup > "File history": the number you pick is the most versions kept per file (Off keeps none; lowering it trims the list at the next save). The text under it shows the space used, and the storage bar at the top grows by that much. "Delete all file history" asks first.
8. Delete a text file that has versions: Recycle Bin > Restore: the versions are still there. Empty the Recycle Bin: Storage shows the history size drop (the versions of that file are gone).
9. Export a backup of Files, then Import it in another profile: the files arrive, the versions do not (by design: history is a safety net, not a backup).
10. REAL: with the browser window big, arrange the desktop icons in several columns. Drag the browser window to a small size (or press F11 / Chrome's full screen key to leave full screen): the icons squeeze into the free spots you can see; make the window big again or go full screen: every icon is back exactly where you put it. Reload while the window is small and go full screen: same result.
11. REAL: in a brand new profile (or Guest), open the OS with a very small browser window, make a few files on the desktop, then go full screen: the icons are spread down the screen in columns, not stuck in one corner. In a profile that was already squeezed before this update, right-click the desktop > Sort by > Name spreads them out.
12. REAL: open File Explorer, make it big and put it where you like. Make the browser window small: the window shrinks and moves inside the screen, its title bar is never out of reach. Make the browser window big again: the window is back at your size and place. Do the same with a window you moved to the right edge, a maximized window (restore it after growing) and a window snapped to the left or right half (it takes its half again after every size change).
13. REAL: with Explorer big, make the browser window small, press F5 (reload), then go full screen: the window comes back at your size and place, not at the small size. Close a window while the browser window is small, go full screen and open the app again: it opens at the size you had before.
14. Zoom the page (Ctrl + plus / minus) and move the taskbar (Settings > Personalization): windows stay inside the screen and return to your size and place when you go back.

## 31. New on 12.22.2026 9:28 PM (Python offline fix; the build is now 12.23.2026 2:27 PM, see section 32). Push `languages/python.js`, `index.html` and `upd.txt` together (no other file changed)
Claude tested this in headless Chromium with the network faked (16 checks: install online, close the browser, open it again with the network off, run Python and JavaScript; then Export / Import of the language list). The same test fails on the old `python.js` ("py" stays on "Starting Python..."). Only a real Chrome can show the REAL items.
1. Online: open the Terminal, run `install python` (about 12 MB) and `py -c "print(2 + 2)"`: it prints 4. Run `js -c "console.log(6 * 7)"` after `install javascript`: 42.
2. REAL: close the whole browser, turn off the internet (or use Chrome DevTools > Network > Offline), open the OS again and the Terminal: `py -c "print(2 + 2)"` prints 4 within a few seconds, `py -c "import math; print(math.sqrt(144))"` prints 12.0, `js -c "console.log(6 * 7)"` prints 42. (`languages` says "Couldn't load the language list (offline?)" because it reads the list from GitHub; that is expected.)
3. Offline, `py -c "import numpy"` fails with a "Failed to fetch" error (extra Python packages come from the internet). Online, `import numpy` works once; after that it should also work offline (Python saves each file it downloads from its own address; Claude could not test this one with a real numpy file).
4. A computer that already had Python before this build: run `install python` once more (online). It prints "Python is installed and up to date." and does NOT download 12 MB again. Then step 2 works.
5. Settings > Storage & backup > Export (tick "Languages and Git settings") then Import into a fresh profile (online): the Terminal's `languages` lists Python, JavaScript and Git as installed. With the internet off, `py -c "print(2 + 2)"` says "Python's files are not saved on this device yet ... Connect to the internet and run: install python". Online, the first `py` run downloads the runtime; after that Python works offline.
6. Chrome clears all of this with "Clear browsing data > Cookies and other site data", in a private (incognito) window and in a Chromebook guest session. Settings > Storage shows whether the browser has promised to keep the OS's data.

## 32. New on 12.23.2026 2:27 PM (SVG icons in Settings and on shortcut icons). Same push as section 31 (`index.html` and `upd.txt` again; nothing else changed)
Claude tested this in headless Chromium (19 checks, `t-svg1.js`, plus screenshots of both themes). Only a real Chrome can show the REAL items.
1. Settings: the left list shows 12 drawn icons (house, person, padlock, palette, tiles, arrow cursor, taskbar, app tiles with a plus, clock, accessibility figure, database, monitor), no emoji. The page you are on has its icon in your accent colour, the others are white (dark theme) or black (light theme). Settings home: 11 tiles with the same icons in the accent colour.
2. REAL: change the accent colour (Settings > Personalization): the tile icons and the open page's icon follow it. Switch dark / light: the list icons follow the text colour. Turn on High contrast (Accessibility): the icons stay readable.
3. REAL: on a Chromebook, the icons look the same as on Windows (the old emoji came from each device's own emoji font).
4. Settings search still finds things (type "taskbar"); a very narrow Settings window still shows the list without sideways scrolling.
5. Make a shortcut on the desktop (a `.vsh` or `.vexe` file): its icon has a small white box with a blue arrow at the bottom left, sharp and centered. In File Explorer's list view (Details) the same box is smaller (9 px) and still shows the arrow. Other files have no box.
6. The tab icon was NOT changed (the OS already sets an SVG one from script; Settings > Personalization > Tab icon can replace it).

## 33. New on 12.25.2026 3:04 AM (Voice Memos, languages that update with the OS and travel in backups, more SVG icons, built-in wallpapers). NOT pushed yet. Push `index.html`, `upd.txt`, `languages/python.js`, `languages/list.json`, `apps/voicememos.js` (new), `apps/Terminal/terminal.js`, `apps/calendar.js`, `apps/gallery.js`, `apps/calculator.js`, `apps/clock.js`, `apps/notes.js`, `TEST-CHECKLIST.md` and `CLAUDE.md` together
Claude tested this in headless Chromium with the network faked and a fake microphone (Voice Memos 61 checks in `t-voice.js`, languages 69 + 16 checks, SVG sweep 32 checks, plus every older suite). Only a real Chrome / real microphone can show the REAL items.
1. REAL: open Voice Memos from Start (or Store > Voice Memos if it is not on Start). Chrome asks to use the microphone: Allow. Press Record, say a few words, press Stop. A recording named "Voice memo <date> <time>" shows in the list, with its length. The level bar moves while you talk, the timer counts up.
2. Press Play: you hear yourself. Drag the slider: it jumps. Double-click another recording: it plays. The length shows right even though the browser's file has none (it is saved with the recording).
3. Pause then Resume while recording: the timer stops and goes on; the recording has no gap. Discard throws the recording away (nothing is saved).
4. Rename (Enter saves, Esc cancels, the .weba / .ogg / .m4a ending stays), Download (the file plays in a normal player, e.g. VLC or Chrome), Delete (two clicks; the file is in the Recycle Bin and Restore brings it back into the Voice Memos folder).
5. Open File Explorer: there is a "Voice Memos" folder; the recordings are in it and double-click opens them in the viewer (with the music icon). The Gallery (Music) also plays them. Move a recording out of the folder in Explorer: it leaves the Voice Memos list within a few seconds.
6. Close the Voice Memos window while recording: the recording is saved and the browser's microphone dot (in the tab) goes away. After a normal Stop the microphone dot also goes away.
7. REAL: say NO to the microphone (or block it in the address bar's site settings): Voice Memos says the microphone is blocked and how to allow it. With no microphone plugged in (a desktop PC) it says none was found.
8. REAL (Chromebook): record with the built-in microphone, then Export (Files ticked) and Import in a fresh profile: the Voice Memos folder and its recordings come back and play.
9. Languages: with internet, run `install python`, `install javascript`, `install git`. Run Terminal `languages`: each says "installed, works offline". Export (Languages ticked, "Also copy each language's code" ticked) and Import into a new profile OFFLINE: ONE question "Restore N saved languages?" > Restore them. Then `py -c "print(2 + 2)"` works offline. Choose "Skip the language copies" instead: the languages are listed but need `install`.
10. REAL: Update VUS-OS (Updates app) with Python installed and internet on: after it reloads, wait about 10 seconds, then `languages` shows python version 3 and "installed, works offline" (it was updated by itself). A computer that has Python from before: run `install python` once more online (it keeps the 12 MB; it does not download them again).
11. Locked Export: lock the Languages part with a passphrase when exporting; Import asks "Restore the encrypted parts?" then the passphrase; the language copies come back.
12. Guest mode: Import of a backup with language copies skips them ("Saved language code was skipped in Guest mode."); languages never update by themselves in Guest mode.
13. SVG icons: File Explorer (back / forward / up arrows, File menu arrow, Preview, Icons / Details, tree arrows, sort arrows), the viewer (Fullscreen / Open in new tab / Download / Edit and the big music / .exe icons), Notepad's menu check mark, Store "Installed" tick, the window title pin (right-click title > Always on top), the default profile picture (Settings > User, Start rail), Calendar (bell, repeat, hourglass, paperclip, arrows, gear), Gallery (play / skip / arrows, play and note marks on tiles), Calculator (backspace), Clock and Notes (close buttons). They are sharp, follow the theme and accent colour, and every button still works.
14. Settings > Personalization > Background > "Built-in wallpaper": pick each of the five (Mountains, Waves, Dots, Shapes, Dunes). Change the accent colour and the dark / light theme: the wallpaper follows. Export (Appearance) and Import: the choice comes back. Make the browser window very big (4K) or tiny: it stays sharp.
15. REAL: Calendar's reminder-sound choice now reads "The Calendar's sound (see the gear button)".
