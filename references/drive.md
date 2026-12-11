# Google Drive: layout, naming, upload

```
400 Days Sanatan Stories/
  Mahabharata/
    01 December 2026 (Days 001-028)/
      Day 001 - 04 Dec 2026/
        Day 001 Script - <title>                 Google Doc
        Day 001 Instagram caption - <title>      Google Doc
        Day 001 Video - <title>.mp4
      Day 002 - 05 Dec 2026/ ...
    02 January 2027 (Days 029-059)/ ... 14 January 2028 (Days 394-400)/
  Ramayana/        (same months)
  Secret Stories/  (same months)
  Daily audit reports/
    Day 001 audit - 04 Dec 2026                  Google Doc
  400-Day Sanatan Stories Calendar.xlsx
```

Month folders follow the posting date, so December 2026 holds days 1 to 28 (Day 1 is 4 December). All ids are in
`state/drive_folders.json`. The 42 month folders exist; day folders are created on the night.

## Saving a day

```
./dod pack N --video-copy
```

prints, per series, the month folder id, the day folder name and the files of the folder (three for Days 1-8; five for Days 9-10; from Day 11 six: script, caption, video, character sheet, visual sheet, storyboard) with their `sha256:...:path` references.

1. In each series' month folder create the day folder: `create_file` with `title` = `Day NNN - DD Mon YYYY`,
   `contentMimeType` = `application/vnd.google-apps.folder`, `parentId` = the month folder id.
   Record it: `./dod folder N <code> <new folder id>`.
2. Upload into it with `create_file`, `parentId` = the day folder id, `base64Content` = the printed reference:
   - script: `contentMimeType` `text/html` (becomes a Google Doc)
   - caption: `contentMimeType` `text/html`
   - video: `contentMimeType` `video/mp4`, `disableConversionToGoogleType` true
3. Never create a second folder or file with the same name: list the parent first if a run was interrupted.
4. Never trash anything in Drive without the owner asking.

## The size limit

A Drive connector call carries about 7.5 MB of file (7.27 MB was accepted, 9.3 MB refused, 3 Dec 2026). The masters are
48 to 63 MB. So the video in Drive is a copy: 1080 x 1920 H.264, two-pass, preset slower, tune animation, 840 kbps video
+ 112 kbps audio, about 7.2 MB, SSIM 0.988 to 0.993 against the master on Day 1. `dod pack` steps the bitrate down if a
copy comes out over the limit. The full-size masters are sent to the owner in chat every night. Do not try other upload
routes (the Chrome extension carries 3.8 MB per call). If the owner provides a route for full-size files, use it and
update this page and `data/config.json`.

## Checking

After uploading, list each day folder (`search_files` with `parentId = '<day folder id>'`, follow `nextPageToken` until
there is none, drop repeats) and give the listing to `./dod audit N --drive <file>`: it must show exactly the script, the
caption and the video, and the video's size must equal the local copy's.
