# Changelog

Changes made in this fork ([lord3nd3r/voidstruck](https://github.com/lord3nd3r/voidstruck)) on top of upstream Voidstruck 1.8 (`vitaminclaude/voidstruck` @ `9a1803b`). All changes are in the single-file game at `play/index.html`.

## Unreleased

### Save export & import (backup / restore)

**What changed**
- The title screen and the pause menu (Esc) now have a **BACKUP** row with two buttons:
  - **Export save**: downloads `voidstruck-backup-YYYY-MM-DD.json`. It holds the raw `voidstruck.play.save.v1` journey and the `voidstruck.play.settings.v1` settings. From the pause menu, the current journey and settings are written to storage first, so the backup is up to date.
  - **Import save**: pick a backup `.json` file to restore it. On success the game shows "Backup restored. Reloading…" and reloads with the restored journey.
- The save store (`Ph`) has two new methods, `exportBackup()` and `importBackup(text)`.

**Safety**
- The journey is checked with the game's own save validator (`Rh`), the same one used on every load. A journey that fails the check is rejected, and nothing is written.
- Settings go through the existing field-by-field settings validator (`loadSettings`), so out-of-range or unknown values are clamped or dropped exactly as they are on load.
- Invalid JSON, files that are not Voidstruck backups, empty backups and files over 4 MB are refused with a clear message, and the current save is left untouched.
- A backup that holds only settings, or only a journey, restores just that part.
- After a successful import, saving is locked until the page reloads. This stops the `pagehide`/`visibilitychange` autosave from overwriting the restored journey with the one in memory.

**Why**
Progress lived only in browser `localStorage`. Clearing site data, switching browsers or moving to another computer used to wipe the whole journey.
