# Preparing Dekara changes for GitHub

The admin panel's **Prepare changes for GitHub** button copies browser-stored settings and uploaded files into a local Dekara project. It does not create a Git commit or push to GitHub.

## Run preparation

1. Open the site in Chrome or Edge, then open the admin panel.
2. Select **Prepare changes for GitHub**.
3. In the folder picker, select either the portfolio repository root or the `dekara_designs` folder. If the repository root is selected, the publisher detects and enters `dekara_designs`.
4. Wait for the completion message. Check the changed files, then commit and push them from the terminal.

## Prevent local-preview reloads

Live Server must not reload the page while files are being copied. The portfolio workspace setting at `../.vscode/settings.json` ignores Dekara's publish targets (`data/site.json`, `models/`, `swatches/`, and `media/`). The Dekara-only workspace also has matching ignore rules in `.vscode/settings.json` and `Studio.code-workspace`.

If a local preview still reloads during preparation:

- Confirm that Live Server is running from the workspace whose settings contain the ignore rules.
- Restart Live Server after changing workspace settings.
- If using a different preview server, configure it to ignore those same paths or run preparation from the hosted site.
- Refresh the preview manually after preparation completes.

## Stale filesystem state error

If the publisher reports that filesystem state changed since it was read, it retries `InvalidStateError` writes twice using fresh file handles. The error includes the path if retries fail.

To recover:

1. Stop other publish attempts and avoid editing/syncing the selected project during preparation.
2. Reload the admin page and select the project folder again to obtain fresh filesystem handles.
3. Retry preparation. If the error names `data/site.json`, check that file for concurrent edits; the publisher compares it with the original copy and stops rather than overwriting a change made during preparation.
4. Since uploaded files are copied before `data/site.json` is written, a failed run may have left some assets in place. Check `git status --short` and inspect the named files before retrying; do not discard changes blindly.

## Verify before pushing

From the portfolio repository root, review the changed files and validate the site data:

```powershell
git status --short
git diff --check
Get-Content .\dekara_designs\data\site.json -Raw | ConvertFrom-Json | Out-Null
```

If you change the publisher source in `dekara_designs\src\admin.js`, rebuild the site bundle before committing:

```powershell
Set-Location .\dekara_designs
npm run build
```
