# Decision 17B — Native Windows Verification

## Result: **NOT VERIFIED — USER ACTION REQUIRED**

## 1. Environment actually detected
Linux (`Linux 6.18.44 x86_64`, bash) in a cloud container/VM — **not** native Windows, not WSL (no Microsoft kernel string). The project lives at `/home/user` inside this container; no computer of the user is attached (`list_computer_folders` returned no folders). Native Windows verification was therefore **not possible** and no Windows result is claimed.

## 2. Commands executed here
`uname -a`, shell/WSL/container checks, `git status --short`, `git log --oneline`, inspection of `package.json` scripts, `list_computer_folders`. No project command (install/test/build) was re-run; Linux results are in Decision 17A. Existing scripts (not invented): `dev`, `build`, `preview`, `typecheck`, `test`. Node 22.23.5 / npm 10.9.9 are the Linux values; Windows versions unknown.

## 3. Git state
Before: clean working tree, HEAD `a68c2fc` (baseline). No reset/rebase/amend, no remote, no push, no identity change, no commit. After: only this new untracked report file exists (not committed).

## 4. Windows verification procedure (run in PowerShell)
Prerequisite: Node.js ≥ 22.12 (project `engines`; 22.23.5 was used here) and Git for Windows.
```powershell
node -v; npm -v                      # expect node v22.12 or newer; any npm 10.x
git clone <path-or-copy-of-repo> hari; cd hari   # or open the existing project folder
git log --oneline -1                 # expect a68c2fc (or a later commit)
npm ci                               # expect: completes, no ERR!; creates node_modules
npm run typecheck                    # expect: no output after the script banner, exit code 0
npm test                             # expect: "Test Files 1 passed", "Tests 1 passed"
npm run build                        # expect: "built in ...ms", files in dist/, exit code 0
npm run dev                          # expect: "VITE v8.4.4 ready", Local: http://localhost:5173/
```
Check exit codes with `$LASTEXITCODE` after each command (must be `0`).
Browser: open the printed URL in Edge/Chrome. Expect the text "Hari ng Kapuluan — project scaffold". Open DevTools (F12): **Console** has no errors/warnings; **Network** shows no red/failed requests. Also try a narrow window (~390 px): no horizontal scrollbar. Stop the server with Ctrl+C.
Then `git status --short` (expect clean; `node_modules/` and `dist/` are git-ignored).
**Report back:** Windows version, `node -v`, `npm -v`, pass/fail for each step with the **exact error text** of any failure, and browser console/network findings. If something fails, do not edit files to work around it; send the output for diagnosis.
Things to watch (hypotheses, unverified): optional native binaries (TypeScript 7, rolldown, lightningcss) must install for win32 — the lockfile lists them; antivirus/long-path issues; CRLF line endings via Git `autocrlf` (should not affect these scripts).

## 5. Errors / unresolved issues
No Windows failure observed because no Windows run occurred. Windows compatibility remains **unverified**.

## 6. Files changed
Created: `docs/DECISION_17B_WINDOWS_VERIFICATION.md` (uncommitted). No other file touched; no packages or dependencies changed.

## 7. Boundary confirmation
No gameplay, UI, dependency, architecture or decision changes. Authorization C not begun.
