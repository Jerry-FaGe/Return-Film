---
name: sound
description: Find sound effects on Freesound and download HQ MP3 previews for videos, using download counts, ratings, descriptions, and licenses to select clips.
---
Use Freesound for sound-effect searches and downloads. You can't hear these clips, so lean on what people who did hear them left behind: download counts, ratings, and the uploader's description.

Run from the project root in PowerShell; replace the query, folder, and ID placeholders:

```powershell
$sfx = ".agents/skills/sound/scripts/sfx.py"
python $sfx freesound "<English query>"     # ↓downloads ★rating(votes) license description page URL
python $sfx freesound "<English query>" --license cc0
python $sfx get "<output-dir>" "fs:<id>"    # append more searched keys for parallel downloads
```
Search results always include the sound's Freesound page link. After choosing a sound, open that page in a browser and sign in to download the original file; its format and quality depend on the uploader's source.
`--urls` on a search additionally shows MP3 preview links for the user to audition.
`get` downloads Freesound's HQ MP3 previews, not the original uploaded files. It returns a nonzero exit code if any requested clip fails, while preserving successful downloads.

Reading the signals:
- Prefer the most-downloaded clip that fits the cue, and quote the numbers when proposing it. A high rating count beats a high average: `★4.4(380)` is stronger evidence than `★4.9(6)`.
- The Freesound description is the closest thing to listening: `"built-in mic"` or `"made with my mouth"` means lo-fi; a named recorder (Zoom, Sound Devices) and a clear source (`"cork from a wine bottle"`) mean you know what you'll get. Reject clips whose description shows a different source than the cue, however popular.
- Freesound licenses: `CC0` is free; `BY` needs a credit (`get` prints it); avoid `BY-NC` for anything commercial (`--license cc0` or `--license by` filters to CC0 / CC0+BY).
- Popularity says nothing about fit: a widely downloaded `"thud"` can be a 3 s cinematic rumble. Check the duration, and if `ffmpeg` / `ffprobe` is available, measure tail length and energy before trusting a top hit:
  - Exact duration: `ffprobe -v error -show_entries format=duration -of csv=p=0 <file>`
  - Loudness & tail silence: `ffmpeg -i <file> -af "volumedetect,silencedetect=n=-40dB:d=0.2" -f null -`
- Use `--urls` when the user wants to audition candidates before downloading.
- Freesound caps ~80 KB/s per connection: pass all `fs:<id>` keys in one `get` call.
- If Freesound times out, check your terminal `HTTP_PROXY` / `HTTPS_PROXY` environment variables.
