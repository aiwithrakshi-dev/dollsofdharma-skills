"""audio: split a narration take into its lines, place them across 60 s, and mix them with the series theme.

Input   <work>/dayNNN/audio/<code>_take<k>.mp3   one take = the whole narration, each line its own paragraph
        <work>/dayNNN/audio/<code>_score_raw.mp3 the series theme (copied by `dod new`)
Output  <code>_mix.wav (about -14.5 LUFS), <code>_narration.wav, <code>_score.wav, <code>_mixinfo.json
        mixinfo: {"take", "placed": [[start, end], ...], "points": [[t, music level], ...]}
"""
import itertools
import json
import os
import re
from pathlib import Path
import subprocess

from . import core

SR = 48000
N = 60 * SR


def _dec(src, dst, ch):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-ac", str(ch), "-ar", str(SR), "-f", "f32le", str(dst)], check=True)


def syllables(line):
    return sum(max(1, len(re.findall(r"[aeiouy]+", w.lower()))) for w in re.findall(r"[A-Za-z']+", line))


def line_words(path, nlines):
    """Word timings of a take, grouped by spoken line, from <take>_words.json (an ElevenLabs Scribe alignment of the
    take, saved beside the mp3). Audio tags are dropped, except a sound tag that takes real time ([gasps], [sighs],
    [chuckles]), which opens its line. Returns [[(word, start, end), ...] per line] or None if there is no file or the
    words do not split into nlines paragraphs. The voice text is one paragraph per line, so a line ends where the next
    paragraph's first token begins: the split comes from the text, not from guessing pauses."""
    import json as _json
    f = Path(str(path)[:-4] + "_words.json")
    if not f.exists():
        return None
    W = _json.loads(f.read_text(encoding="utf-8"))
    W = W.get("words", W) if isinstance(W, dict) else W
    return W


def _group(W, vlines):
    """Split the aligned tokens into the voice lines by counting tokens (tags included) per line."""
    out, i = [], 0
    toks = [w for w in W if w.get("type", "word") == "word"]
    for v in vlines:
        n = len(v.split())
        grp = toks[i:i + n]
        i += n
        words, lead = [], None
        intag = False
        for w in grp:
            t = w["text"]
            if t.startswith("["):
                intag = not t.endswith("]")
                if lead is None and not words and w["end"] - w["start"] > 0.2:
                    lead = w["start"]  # a gasp or a sigh is part of the line
                continue
            if intag:
                intag = not t.endswith("]")
                if lead is None and not words and w["end"] - w["start"] > 0.2:
                    lead = w["start"]
                continue
            words.append((t, w["start"], w["end"]))
        out.append((lead, words))
    return out if i == len(toks) else None


def aligned(n, code, take=1):
    """[(lead_start, [(word, s, e)...]) per line] in take time, or None."""
    _, films = core.load_films(n)
    F = films[code]
    vl = F.get("voice") or F["lines"]
    W = line_words(core.build(n) / "audio" / f"{code}_take{take}.mp3", len(vl))
    return _group(W, vl) if W else None


def split_take(np, path, syl, groups=None):
    """Find the K silences that separate the K+1 spoken lines: the choice that makes seconds-per-syllable most even.
    With an alignment (groups from aligned()), each line runs from its first word (or its opening gasp) to its last."""
    K = len(syl) - 1
    if groups:
        raw = str(path)[:-4] + ".f32"
        _dec(path, raw, 1)
        x = np.fromfile(raw, dtype=np.float32)
        os.remove(raw)
        dur = len(x) / SR
        segs = []
        for k, (lead, ws) in enumerate(groups):
            a = (lead if lead is not None else ws[0][1]) - 0.04
            b = ws[-1][2] + 0.08
            if k + 1 < len(groups):
                nxt = groups[k + 1]
                b = min(b, (nxt[0] if nxt[0] is not None else nxt[1][0][1]) - 0.02)
            segs.append((max(0.0, a), min(dur, b)))
        # where two lines touch, cut at the quietest 20 ms near the join, so no word tail is clipped
        hop = int(SR * 0.01)
        for k in range(len(segs) - 1):
            b, a = segs[k][1], segs[k + 1][0]
            if a - b < 0.15:
                lo, hi = int(max(0, min(a, b) - 0.25) * SR), int(min(dur, max(a, b) + 0.25) * SR)
                fr = x[lo:hi]
                m = len(fr) // hop
                if m > 2:
                    e = np.sqrt(np.convolve(fr[:m * hop].reshape(m, hop).astype(np.float64) ** 2 @ np.ones(hop) / hop, np.ones(2) / 2, mode="same"))
                    cut = (lo + int(np.argmin(e)) * hop) / SR
                    segs[k] = (segs[k][0], cut - 0.01)
                    segs[k + 1] = (cut + 0.01, segs[k + 1][1])
        return x, segs, 0.0, dur
    raw = str(path)[:-4] + ".f32"
    _dec(path, raw, 1)
    x = np.fromfile(raw, dtype=np.float32)
    hop, fr = 480, 960
    n = (len(x) - fr) // hop
    rms = np.sqrt(np.mean(np.lib.stride_tricks.sliding_window_view(x, fr)[::hop][:n] ** 2, axis=1))
    db = 20 * np.log10(rms + 1e-9)
    sil = db < db.max() - 38
    runs, i = [], 0
    while i < n:
        if sil[i]:
            j = i
            while j < n and sil[j]:
                j += 1
            runs.append((i * hop / SR, (j * hop + fr - hop) / SR))
            i = j
        else:
            i += 1
    dur = len(x) / SR
    inner = [r for r in runs if r[0] > 0.05 and r[1] < dur - 0.05 and r[1] - r[0] >= 0.15]
    lead = [r for r in runs if r[0] <= 0.05]
    tail = [r for r in runs if r[1] >= dur - 0.05]
    start = lead[0][1] if lead else 0.0
    end = tail[0][0] if tail else dur
    cand = sorted(sorted(inner, key=lambda r: r[0] - r[1])[:17])
    if len(cand) < K:
        raise SystemExit(f"{path}: found {len(cand)} pauses but the script has {K + 1} lines. Give each line its own paragraph and generate again.")
    best = None
    for combo in itertools.combinations(range(len(cand)), K):
        edges = [start] + [v for c in combo for v in cand[c]] + [end]
        rates = [(edges[2 * k + 1] - edges[2 * k]) / syl[k] for k in range(K + 1)]
        cost = float(np.std(rates) / np.mean(rates))
        if best is None or cost < best[0]:
            best = (cost, edges)
    cost, edges = best
    segs = [(edges[2 * k], edges[2 * k + 1]) for k in range(K + 1)]
    os.remove(raw)
    return x, segs, cost, dur


def run(n, code, take=None):
    import numpy as np

    _, films = core.load_films(n)
    F = films[code]
    lines = F["lines"]
    cfg = core.config()["audio"]
    A = core.build(n) / "audio"
    W = str(A / f"{code}_")
    syl = [syllables(l) for l in lines]
    K = len(lines) - 1
    found = sorted(int(m.group(1)) for p in A.glob(f"{code}_take*.mp3") if (m := re.search(r"_take(\d+)\.mp3$", p.name)))
    if not found:
        raise SystemExit(f"no narration take in {A} (expected {code}_take1.mp3)")
    takes = {t: split_take(np, A / f"{code}_take{t}.mp3", syl, aligned(n, code, t)) for t in found}
    for t, (x, segs, cost, dur) in takes.items():
        print(f"take {t}: {dur:.2f}s  spread {cost:.3f}  speech {sum(e - s for s, e in segs):.2f}s  gaps "
              + " ".join("%.2f" % (segs[k + 1][0] - segs[k][1]) for k in range(K)))
    pick = int(take) if take else min(takes, key=lambda t: takes[t][2])
    x, segs, cost, dur = takes[pick]
    print("using take", pick)
    for k, (s, e) in enumerate(segs):
        print("  L%-2d %5.2fs %.3f s/syl  %s" % (k + 1, e - s, (e - s) / syl[k], lines[k][:46]))
    # place the lines: first at voice_start, last ends at voice_end; shorter rests early, longer late
    D = [e - s for s, e in segs]
    T0, TEND = cfg["voice_start"], cfg["voice_end"]
    gap = (TEND - T0 - sum(D)) / K
    if gap <= 0.3:
        raise SystemExit(f"the narration is {sum(D):.1f} s of speech: too long for 60 s (rest between lines would be {gap:.2f} s). Cut words.")
    wts = np.linspace(0.65, 1.2, K)
    wts = wts / wts.mean()
    starts, t = [], T0
    for k_, d in enumerate(D):
        starts.append(round(t, 2))
        t += d + (gap * wts[k_] if k_ < K else 0)
    PRE, POST = 0.04, 0.12
    vo = np.zeros(N, dtype=np.float32)
    placed = []
    for (s, e), t0 in zip(segs, starts):
        a = max(0, int((s - PRE) * SR))
        b = min(len(x), int((e + POST) * SR))
        clip = x[a:b].copy()
        f = int(0.015 * SR)
        clip[:f] *= np.linspace(0, 1, f)
        g = int(0.06 * SR)
        clip[-g:] *= np.linspace(1, 0, g)
        i = int((t0 - PRE) * SR)
        clip = clip[:max(0, N - i)]
        vo[i:i + len(clip)] += clip
        placed.append((t0, round(t0 + (e - s), 2)))
    print("rest between lines %.2fs; last line ends %.2f" % (gap, placed[-1][1]))
    vo.tofile(W + "vo_raw.f32")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", W + "vo_raw.f32", "-af",
                    "highpass=f=70,acompressor=threshold=-27dB:ratio=3.5:attack=6:release=140:knee=5:makeup=1,alimiter=limit=0.5:attack=3:release=60:level=false",
                    "-f", "f32le", W + "vo_proc.f32"], check=True)
    vo = np.fromfile(W + "vo_proc.f32", dtype=np.float32)[:N]
    vo = np.pad(vo, (0, N - len(vo)))
    # the theme: lift any stretch quieter than -27 dB so there is always a bed, fade the last 0.35 s
    if not os.path.exists(W + "score_raw.mp3"):
        raise SystemExit(f"{W}score_raw.mp3 is missing: run `dod new {n}` after putting the theme in engine/themes/{code}.mp3")
    _dec(W + "score_raw.mp3", W + "score_raw.f32", 2)
    raw = np.fromfile(W + "score_raw.f32", dtype=np.float32).reshape(-1, 2)
    score = np.zeros((N, 2), dtype=np.float32)
    score[:min(N, len(raw))] = raw[:N]
    hop = int(0.05 * SR)
    win = int(0.4 * SR)
    mono = score.mean(axis=1)
    nfr = N // hop
    rms = np.array([np.sqrt(np.mean(mono[max(0, i * hop - win // 2):i * hop + win // 2] ** 2) + 1e-12) for i in range(nfr)])
    db = 20 * np.log10(rms)
    lift = np.clip(-27.0 - db, 0, 18.0)
    k = int(1.0 / 0.05)
    lift = np.convolve(np.pad(lift, (k, k), mode="edge"), np.ones(k) / k, mode="same")[k:-k]
    tt = np.arange(N) / SR
    score *= (10 ** (np.interp(tt, np.arange(nfr) * hop / SR, lift) / 20)).astype(np.float32)[:, None]
    score *= np.clip((60.0 - tt) / 0.35, 0, 1).astype(np.float32)[:, None]
    print("theme dB RMS by 6 s: " + " ".join("%.0f" % (20 * np.log10(np.sqrt(np.mean(score[int(a * SR):int((a + 6) * SR)] ** 2)) + 1e-9)) for a in range(0, 60, 6)),
          "| max lift %.1f dB" % lift.max())
    # music level: down under each line, up in the rests
    LOW, HIGH = cfg["music_low"], cfg["music_high"]
    pts = [(0.0, LOW)]
    cur = LOW
    for kk, (a, b) in enumerate(placed):
        if cur > LOW:
            t0 = max(pts[-1][0], a - 0.55)
            pts.append((t0, cur))
            pts.append((max(t0 + 0.05, a - 0.2), LOW))
            cur = LOW
        nxt = placed[kk + 1][0] if kk + 1 < len(placed) else 60.0
        g_ = nxt - b
        lvl = LOW + (HIGH - LOW) * min(1.0, max(0.0, (g_ - 0.7) / 1.3))
        if lvl > LOW + 0.02 and b + 0.6 < 60:
            pts += [(b + 0.2, LOW), (b + 0.6, lvl)]
            cur = lvl
    pts.append((60.0, pts[-1][1]))
    for i in range(1, len(pts)):
        assert pts[i][0] >= pts[i - 1][0], (pts[i - 1], pts[i])
    env = np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]).astype(np.float32)

    def lufs(arr):
        arr.astype(np.float32).tofile(W + "tmp.f32")
        ch = arr.shape[1] if arr.ndim > 1 else 1
        out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", str(ch), "-i", W + "tmp.f32",
                              "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
        j = json.loads(out[out.rindex("{"):out.rindex("}") + 1])
        return float(j["input_i"]), float(j["input_tp"])

    def limit(arr, lim):
        arr.astype(np.float32).tofile(W + "tmp.f32")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", W + "tmp.f32", "-af",
                        "alimiter=limit=%.3f:attack=2:release=50:level=false" % lim, "-f", "f32le", W + "lim.f32"], check=True)
        return np.fromfile(W + "lim.f32", dtype=np.float32).reshape(-1, 2)[:N]

    vo_l, _ = lufs(vo)
    s_l, _ = lufs(score)
    score *= 10 ** ((-17.0 - s_l) / 20)          # theme to a known level before ducking
    gv = 10 ** ((-16.0 - vo_l) / 20)
    vo2 = np.stack([vo * gv, vo * gv], axis=1)
    m_l, _ = lufs(vo2 + score * env[:, None])
    g = 10 ** ((cfg["mix_lufs"] - m_l) / 20)
    vo2 = limit(vo2 * g, 0.8)
    mus = score * env[:, None] * g
    mix = limit(vo2 + mus, 0.89)
    f_l, f_tp = lufs(mix)
    print("theme %.1f LUFS raw | final mix %.1f LUFS, true peak %.1f dBTP" % (s_l, f_l, f_tp))
    for i, (a, b) in enumerate(placed):
        m = slice(int(a * SR), int(b * SR))
        rv = 20 * np.log10(np.sqrt(np.mean(vo2[m] ** 2)) + 1e-9)
        rm = 20 * np.log10(np.sqrt(np.mean(mus[m] ** 2)) + 1e-9)
        print("  %5.2f-%5.2f voice over music +%.1f dB  %s" % (a, b, rv - rm, lines[i][:40]))

    def wav(name, arr):
        arr.astype(np.float32).tofile(W + "tmp.f32")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", W + "tmp.f32", "-c:a", "pcm_s16le", name], check=True)

    wav(W + "mix.wav", mix)
    wav(W + "narration.wav", vo2)
    wav(W + "score.wav", score)
    core.write_json(W + "mixinfo.json", {"take": pick, "placed": placed, "points": [[round(t, 3), round(float(v * g), 4)] for t, v in pts],
                                         "lufs": round(f_l, 2), "true_peak": round(f_tp, 2)})
    for f in ("tmp.f32", "lim.f32", "vo_raw.f32", "vo_proc.f32", "score_raw.f32"):
        if os.path.exists(W + f):
            os.remove(W + f)
    return dict(take=pick, placed=placed, lufs=f_l, true_peak=f_tp)


def pauses(n, code, take=None):
    """Where the pauses fall inside each spoken line, as fractions of that line.

    A caption that covers part of a line is written (line, u0, u1, rows, kind) in films.py. This prints, for every line,
    the pauses the voice makes inside it and where the text has a break (. : , ;) counted in syllables, so u0 and u1
    can be set on the pause that belongs to the break instead of being guessed."""
    import numpy as np

    _, films = core.load_films(n)
    lines = films[code]["lines"]
    A = core.build(n) / "audio"
    M = core.read_json(A / f"{code}_mixinfo.json") or {}
    t = int(take or M.get("take") or 1)
    x, segs, _, _ = split_take(np, A / f"{code}_take{t}.mp3", [syllables(l) for l in lines])
    hop, fr = 240, 480
    out = []
    for k, ((s, e), line) in enumerate(zip(segs, lines)):
        y = x[int(s * SR):int(e * SR)]
        nfr = (len(y) - fr) // hop
        rms = np.sqrt(np.mean(np.lib.stride_tricks.sliding_window_view(y, fr)[::hop][:nfr] ** 2, axis=1))
        sil = 20 * np.log10(rms + 1e-9) < 20 * np.log10(rms.max() + 1e-9) - 30
        runs, i = [], 0
        while i < nfr:
            if sil[i]:
                j = i
                while j < nfr and sil[j]:
                    j += 1
                if (j - i) * hop / SR >= 0.08 and i > 0 and j < nfr:
                    runs.append((i * hop / SR / (e - s), j * hop / SR / (e - s)))
                i = j
            else:
                i += 1
        parts = re.split(r"(?<=[.:,;!?])\s+", line)
        tot, cum, marks = sum(syllables(p) for p in parts), 0, []
        for part in parts[:-1]:
            cum += syllables(part)
            marks.append((cum / tot, part.split()[-1]))
        print(f"L{k} {e - s:.2f} s  {line}")
        print("    pauses:      " + ("  ".join(f"{a:.2f}-{b:.2f}" for a, b in runs) or "none"))
        print("    text breaks: " + ("  ".join(f"{u:.2f} after '{w}'" for u, w in marks) or "none"))
        out.append(dict(line=k, pauses=runs, breaks=marks))
    return out
