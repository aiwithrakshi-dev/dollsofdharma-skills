"""dod: one command for every stage of a day's three reels.

  dod doctor                      can this machine run the pipeline?
  dod selftest [--no-render]      build and render a 10 s piece of Day 1 with silent audio (no credits)
  dod tonight                     the due day, what to build tonight, hours left
  dod status                      which days are done
  dod info N                      calendar rows and Drive folders of day N
  dod new N                       create days/dayNNN (films.py skeleton, stories/) and the build area
  dod lint N [code]               static checks on films.py, captions and stories before spending render time
  dod audio N code [take]         split the narration, place it, mix it with the series theme
  dod pauses N code [take]        where the voice pauses inside each line, as fractions: the u0/u1 of split captions
  dod project N code [--audio]    build the HyperFrames project of one reel
  dod stage N code                pose the story every half second without a browser: crashes, leaking state, staging notes
  dod cast N code                 character sheet: every character alone, four views and the face (before narration and render)
  dod visuals N code              visual sheet: the sets, props and divine light forms with the dolls hidden (before narration)
  dod storyboard N code           storyboard: two labelled frames per spoken line
  dod sheets N code [t1,t2,...]   contact sheet of the project at the given seconds (default: every caption)
  dod render N code [--segs "20 30"] [--force]   render in 10 s pieces, join, add the mix
  dod verify N [code]             quick format check of finished reels
  dod pack N [--video-copy] [--redo] [--code C]  Drive pages, Drive video copies, upload plan
  dod folder N code ID            record a Drive day folder id after creating it
  dod audit N [--drive file.json] [--no-ssim]    full audit and report
  dod mark N done|partial [--doc URL] [--note TEXT]   record the outcome in state/progress.json
  dod mark N reel --code CODE [--note TEXT]          one reel made and in Drive outside the night run
  dod learn "title" "text"        add a dated entry to learnings/LEARNINGS.md
  dod readme                      refresh the progress section of README.md
codes: mb (Mahabharata), rm (Ramayana), hs (Secret / hidden story)
"""
import argparse
import sys

from . import audio, audit, core, hf, pack, plan, project, tools


def main(argv=None):
    ap = argparse.ArgumentParser(prog="dod", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("doctor")
    p = sub.add_parser("selftest"); p.add_argument("--no-render", action="store_true")
    sub.add_parser("tonight")
    sub.add_parser("status")
    sub.add_parser("readme")
    for name in ("info", "new"):
        p = sub.add_parser(name)
        p.add_argument("n", type=int)
    p = sub.add_parser("lint"); p.add_argument("n", type=int); p.add_argument("code", nargs="?", choices=core.CODES)
    p = sub.add_parser("audio"); p.add_argument("n", type=int); p.add_argument("code", choices=core.CODES); p.add_argument("take", nargs="?", type=int)
    p = sub.add_parser("pauses"); p.add_argument("n", type=int); p.add_argument("code", choices=core.CODES); p.add_argument("take", nargs="?", type=int)
    p = sub.add_parser("project"); p.add_argument("n", type=int); p.add_argument("code", choices=core.CODES); p.add_argument("--audio", action="store_true")
    p = sub.add_parser("stage"); p.add_argument("n", type=int); p.add_argument("code", choices=core.CODES)
    p = sub.add_parser("sheets"); p.add_argument("n", type=int); p.add_argument("code", choices=core.CODES); p.add_argument("times", nargs="?")
    p.add_argument("--cols", type=int, default=5); p.add_argument("--width", type=int, default=360); p.add_argument("--out")
    p = sub.add_parser("cast"); p.add_argument("n", type=int); p.add_argument("code", choices=core.CODES)
    p = sub.add_parser("visuals"); p.add_argument("n", type=int); p.add_argument("code", choices=core.CODES)
    p = sub.add_parser("storyboard"); p.add_argument("n", type=int); p.add_argument("code", choices=core.CODES)
    p = sub.add_parser("render"); p.add_argument("n", type=int); p.add_argument("code", choices=core.CODES); p.add_argument("--segs"); p.add_argument("--force", action="store_true")
    p = sub.add_parser("verify"); p.add_argument("n", type=int); p.add_argument("code", nargs="?", choices=core.CODES)
    p = sub.add_parser("pack"); p.add_argument("n", type=int); p.add_argument("--video-copy", action="store_true"); p.add_argument("--redo", action="store_true"); p.add_argument("--code", choices=("mb", "rm", "hs"))
    p = sub.add_parser("folder"); p.add_argument("n", type=int); p.add_argument("code", choices=core.CODES); p.add_argument("folder_id")
    p = sub.add_parser("audit"); p.add_argument("n", type=int); p.add_argument("--drive"); p.add_argument("--no-ssim", action="store_true")
    p = sub.add_parser("mark"); p.add_argument("n", type=int); p.add_argument("status", choices=("done", "partial", "reel")); p.add_argument("--doc"); p.add_argument("--note"); p.add_argument("--code", choices=("mb", "rm", "hs"))
    p = sub.add_parser("learn"); p.add_argument("title"); p.add_argument("text")
    a = ap.parse_args(argv)

    if a.cmd == "doctor":
        return 0 if tools.doctor() else 1
    if a.cmd == "selftest":
        return 0 if tools.selftest(render=not a.no_render) else 1
    if a.cmd == "tonight":
        plan.tonight()
    elif a.cmd == "status":
        tools.status()
    elif a.cmd == "readme":
        tools.readme()
    elif a.cmd == "info":
        plan.info(a.n)
    elif a.cmd == "new":
        plan.new_day(a.n)
    elif a.cmd == "lint":
        return 0 if tools.lint(a.n, a.code) else 1
    elif a.cmd == "audio":
        audio.run(a.n, a.code, a.take)
    elif a.cmd == "pauses":
        audio.pauses(a.n, a.code, a.take)
    elif a.cmd == "project":
        project.run(a.n, a.code, audio=a.audio)
    elif a.cmd == "stage":
        return 0 if hf.stage(a.n, a.code) else 1
    elif a.cmd == "sheets":
        hf.sheets(a.n, a.code, [float(t) for t in a.times.split(",")] if a.times else None, a.cols, a.width, a.out)
    elif a.cmd == "cast":
        hf.cast(a.n, a.code)
    elif a.cmd == "visuals":
        hf.visuals(a.n, a.code)
    elif a.cmd == "storyboard":
        hf.storyboard(a.n, a.code)
    elif a.cmd == "render":
        return 0 if hf.render(a.n, a.code, a.segs.split() if a.segs else None, a.force) else 1
    elif a.cmd == "verify":
        ok = all([hf.verify(a.n, c) for c in ([a.code] if a.code else core.CODES)])
        return 0 if ok else 1
    elif a.cmd == "pack":
        pack.run(a.n, a.video_copy, a.redo, [a.code] if a.code else None)
    elif a.cmd == "folder":
        pack.set_day_folder(a.n, a.code, a.folder_id)
    elif a.cmd == "audit":
        audit.run(a.n, a.drive, ssim=not a.no_ssim)
    elif a.cmd == "mark":
        if a.status == "reel":
            audit.mark_reel(a.n, a.code, a.note)
        else:
            audit.mark(a.n, a.status, a.doc, a.note)
    elif a.cmd == "learn":
        tools.learn(a.title, a.text)
    return 0


if __name__ == "__main__":
    sys.exit(main())
