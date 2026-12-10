"""Cut the 14 Kling clips to the narration beats of Day 9 Mahabharata and join them into a 60 s 1080x1920 30 fps plate.
Each entry: clip, source start, source length used, the cut time on the reel where the shot ends.
A shot shorter than its slot is slowed (setpts) to fill it; never sped up past 1x."""
import subprocess, json, sys
C = "/home/claude/real9/clips/"
# reel cut points from the narration beats (see work/day009/audio/mb_mixinfo.json)
cuts = [0, 6.55, 12.16, 14.40, 17.51, 20.90, 24.35, 30.33, 33.06, 37.37, 42.15, 44.93, 49.67, 55.17, 60.0]
plan = [("v01", 0.0, 5.0), ("v02", 0.0, 5.0), ("v03", 0.6, 2.24), ("v04", 0.9, 3.11), ("v05", 0.0, 3.39),
        ("v06", 0.0, 3.45), ("v07", 0.0, 5.0), ("v08", 0.0, 2.73), ("v09", 0.0, 4.31), ("v10", 0.0, 4.78),
        ("v11", 0.0, 2.78), ("v12", 0.0, 4.74), ("v13", 0.0, 5.0), ("v14", 0.0, 4.83)]
parts = []
for k, (name, ss, used) in enumerate(plan):
    slot = round(cuts[k + 1] - cuts[k], 3)
    stretch = max(1.0, slot / used)
    out = f"/home/claude/real9/edit/p{k:02d}.mp4"
    vf = (f"trim=start={ss}:duration={used},setpts=(PTS-STARTPTS)*{stretch:.4f},"
          f"scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,"
          f"trim=duration={slot},setpts=PTS-STARTPTS,format=yuv420p")
    if k == 0:
        vf += ",fade=t=in:st=0:d=0.15"
    if k == len(plan) - 1:
        vf += f",fade=t=out:st={slot - 0.35}:d=0.35"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", C + name + ".mp4", "-vf", vf, "-an", "-c:v", "libx264",
                    "-preset", "veryfast", "-crf", "14", out], check=True)
    parts.append(out)
    print(name, f"slot {slot:.2f}s, used {used}s, slowed x{stretch:.2f}")
with open("/home/claude/real9/edit/list.txt", "w") as f:
    f.writelines(f"file '{p}'\n" for p in parts)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "/home/claude/real9/edit/list.txt",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-pix_fmt", "yuv420p", "-t", "60",
                "/home/claude/real9/edit/plate.mp4"], check=True)
print("plate written")
