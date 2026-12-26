import re, subprocess

def probe_duration(ffmpeg_exe, path):
    r = subprocess.run([ffmpeg_exe, "-hide_banner", "-i", str(path)], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.?\d*)", r.stderr)
    return int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3]) if m else 0.0

def atempo_chain(speed):
    out, s = [], speed
    while s > 2: out.append("atempo=2.0"); s /= 2
    while s < 0.5: out.append("atempo=0.5"); s /= 0.5
    out.append(f"atempo={s:.4f}")
    return out

NAMED = {"grayscale": "hue=s=0", "sepia": "colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131",
         "blur": "boxblur=4", "vignette": "vignette", "negate": "negate",
         "vivid": "eq=saturation=1.5:contrast=1.1", "cool": "colorbalance=rs=-.15:bs=.2:rm=-.1:bm=.15",
         "warm": "colorbalance=rs=.2:bs=-.2:rm=.12:bm=-.12", "vintage": "curves=preset=vintage"}
CANVAS = {"9:16": (9, 16), "1:1": (1, 1), "4:5": (4, 5), "16:9": (16, 9)}

def _hex(c, default="ffffff"):
    c = (c or "").lstrip("#")
    return c if re.fullmatch(r"[0-9a-fA-F]{6}", c) else default

def _ev(x): return max(2, int(round(x / 2)) * 2)

def probe_fps(ffmpeg_exe, path):
    r = subprocess.run([ffmpeg_exe, "-hide_banner", "-i", str(path)], capture_output=True, text=True)
    m = re.search(r"([\d.]+)\s*fps", r.stderr)
    try: return min(60.0, max(10.0, float(m[1]))) if m else 30.0
    except Exception: return 30.0

def canvas_size(ratio, scale_height=0):
    a, b = CANVAS[ratio]
    H = int(scale_height) if scale_height else (1350 if (a, b) == (4, 5) else 1920 if b > a else 1080)
    return _ev(H * a / b), _ev(H)

def build_video_args(src, out, p, has_audio, duration=0.0, font_rel=None, textfile_rel=None, src_wh=None, fps=30.0):
    """Return ffmpeg args (without the ffmpeg exe). Run with cwd=WORK so font/text paths stay relative (no drive-letter colons)."""
    vf, af = [], []
    l, t, r, b = [max(0.0, min(0.9, float(x))) for x in p.get("crop", (0, 0, 0, 0))]
    if l + r > 0.9: r = 0.9 - l
    if t + b > 0.9: b = 0.9 - t
    if l or t or r or b:
        vf.append(f"crop=trunc(iw*{1-l-r:.4f}/2)*2:trunc(ih*{1-t-b:.4f}/2)*2:trunc(iw*{l:.4f}/2)*2:trunc(ih*{t:.4f}/2)*2")
    rot = int(p.get("rotate", 0)) % 360
    if rot == 90: vf.append("transpose=1")
    elif rot == 180: vf.append("hflip,vflip")
    elif rot == 270: vf.append("transpose=2")
    if p.get("flip_h"): vf.append("hflip")
    if p.get("flip_v"): vf.append("vflip")
    sh = int(p.get("scale_height") or 0)
    if sh: vf.append(f"scale=-2:{sh}")
    start, end = float(p.get("start", 0)), float(p.get("end", 0))
    speed = float(p.get("speed", 1)) or 1
    seg = (end - start) if end > start else max(duration - start, 0)
    out_dur = seg / speed if seg else 0
    reverse = bool(p.get("reverse"))
    if reverse: vf.append("reverse")
    br, co, sa = float(p.get("brightness", 0)), float(p.get("contrast", 1)), float(p.get("saturation", 1))
    if br or co != 1 or sa != 1: vf.append(f"eq=brightness={br}:contrast={co}:saturation={sa}")
    if p.get("filter") in NAMED: vf.append(NAMED[p["filter"]])
    wm, ti = max(-1.0, min(1.0, float(p.get("warmth", 0)))), max(-1.0, min(1.0, float(p.get("tint", 0))))
    if wm or ti:
        vf.append(f"colorbalance=rs={.25*wm:.3f}:bs={-.25*wm:.3f}:rm={.25*wm:.3f}:bm={-.25*wm:.3f}:rh={.15*wm:.3f}:bh={-.15*wm:.3f}"
                  f":gs={-.2*ti:.3f}:gm={-.2*ti:.3f}:gh={-.1*ti:.3f}")
    sharp = max(0.0, min(3.0, float(p.get("sharpen", 0))))
    if sharp: vf.append(f"unsharp=5:5:{sharp:.2f}:5:5:0")
    dn = max(0.0, min(1.0, float(p.get("denoise", 0))))
    if dn: vf.append(f"hqdn3d={4*dn:.2f}:{3*dn:.2f}:{6*dn:.2f}:{4.5*dn:.2f}")
    zoom = p.get("zoom") if p.get("zoom") in ("in", "out") else ""
    if zoom and src_wh:
        w, h = src_wh
        w, h = w * (1 - l - r), h * (1 - t - b)
        if rot in (90, 270): w, h = h, w
        if sh: w, h = w * sh / h, sh
        n = max(1, int(seg * fps)); inc = 0.35 / n
        z = f"min(1+{inc:.7f}*on,1.35)" if zoom == "in" else f"max(1.35-{inc:.7f}*on,1)"
        vf.append(f"zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={_ev(w)}x{_ev(h)}:fps={fps:.3f}")
    cv = p.get("canvas") if p.get("canvas") in CANVAS else ""
    if cv:
        cw, ch = canvas_size(cv, sh)
        vf.append(f"split[cva][cvb];[cva]scale={cw}:{ch}:force_original_aspect_ratio=increase,crop={cw}:{ch},boxblur=24:2[cvbg];"
                  f"[cvb]scale={cw}:{ch}:force_original_aspect_ratio=decrease[cvfg];[cvbg][cvfg]overlay=(W-w)/2:(H-h)/2")
    if textfile_rel:
        ff = f"fontfile={font_rel}:" if font_rel else ""
        ts = max(0.02, min(0.2, float(p.get("tsize", 7)) / 100))
        y = {"top": "40", "middle": "(h-text_h)/2"}.get(p.get("tpos"), "h-text_h-40")
        box = ":box=1:boxcolor=black@0.55:boxborderw=14" if p.get("tbox") else ""
        vf.append(f"drawtext={ff}textfile={textfile_rel}:fontcolor=0x{_hex(p.get('tcol'))}:fontsize=h*{ts:.4f}:borderw=3:x=(w-text_w)/2:y={y}{box}")
    if speed != 1: vf.append(f"setpts=PTS/{speed}")
    if p.get("fade"):
        vf.append("fade=t=in:st=0:d=0.8")
        if out_dur > 2.5: vf.append(f"fade=t=out:st={out_dur-0.8:.2f}:d=0.8")
    vf.append("scale=trunc(iw/2)*2:trunc(ih/2)*2")
    a = []
    if start: a += ["-ss", str(start)]
    if end > start: a += ["-t", str(end - start)]
    a += ["-i", str(src), "-vf", ",".join(vf)]
    if p.get("mute") or not has_audio: a += ["-an"]
    else:
        if reverse: af.append("areverse")
        if speed != 1: af += atempo_chain(speed)
        vol = float(p.get("volume", 1))
        if vol != 1: af.append(f"volume={vol}")
        if p.get("denoise_audio"): af.append("afftdn=nf=-25")
        bass = max(0.0, min(15.0, float(p.get("bass", 0))))
        if bass: af.append(f"bass=g={bass:.1f}")
        if p.get("normalize"): af.append("loudnorm=I=-16:TP=-1.5:LRA=11")
        if p.get("fade"):
            af.append("afade=t=in:st=0:d=0.8")
            if out_dur > 2.5: af.append(f"afade=t=out:st={out_dur-0.8:.2f}:d=0.8")
        if af: a += ["-af", ",".join(af)]
    a += ["-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p"]
    if not p.get("mute") and has_audio: a += ["-c:a", "aac"]
    a += ["-movflags", "+faststart", str(out)]
    return a


def build_overlay_args(main, ov, out, W, H, dur, p, main_audio, ov_audio):
    """Drop a second video on top of `main` (picture-in-picture). Both sounds are mixed unless one is switched off."""
    l, t, r, b = [max(0.0, min(0.85, float(x))) for x in p.get("crop", (0, 0, 0, 0))]
    if l + r > 0.9: r = 0.9 - l
    if t + b > 0.9: b = 0.9 - t
    ow = max(0.08, min(1.0, float(p.get("w", 0.4)))); OW = max(16, int(W * ow) // 2 * 2)
    x = max(0.0, min(1.0, float(p.get("x", 0.55)))); y = max(0.0, min(1.0, float(p.get("y", 0.05))))
    start = max(0.0, float(p.get("start", 0)))
    ch = []
    if l or t or r or b:
        ch.append(f"crop=trunc(iw*{1-l-r:.4f}/2)*2:trunc(ih*{1-t-b:.4f}/2)*2:trunc(iw*{l:.4f}/2)*2:trunc(ih*{t:.4f}/2)*2")
    ch.append(f"scale={OW}:-2")
    if p.get("border"): ch.append("pad=iw+8:ih+8:4:4:color=white")
    ch.append(f"setpts=PTS-STARTPTS+{start:.3f}/TB")
    fc = (f"[1:v]{','.join(ch)}[ovv];[0:v][ovv]overlay=x=min(main_w*{x:.4f}\\,main_w-overlay_w):"
          f"y=min(main_h*{y:.4f}\\,main_h-overlay_h):eof_action=pass:format=auto[v]")
    use_ov = bool(ov_audio) and not p.get("mute")
    parts, amap = [], None
    if main_audio: parts.append("[0:a]aresample=44100,aformat=channel_layouts=stereo[a0]")
    if use_ov:
        d = int(start * 1000)
        parts.append(f"[1:a]aresample=44100,aformat=channel_layouts=stereo,volume={float(p.get('vol', 1))}"
                     + (f",adelay={d}|{d}" if d else "") + ",apad[a1]")
    if main_audio and use_ov:
        parts.append("[a0][a1]amix=inputs=2:duration=first:dropout_transition=0,volume=2,alimiter=limit=0.95[a]"); amap = "[a]"
    elif main_audio: amap = "[a0]"
    elif use_ov: amap = "[a1]"
    if parts: fc += ";" + ";".join(parts)
    a = ["-i", str(main)]
    if p.get("loop"): a += ["-stream_loop", "-1"]
    a += ["-i", str(ov), "-filter_complex", fc, "-map", "[v]"]
    a += ["-map", amap] if amap else ["-an"]
    a += ["-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p"]
    if amap: a += ["-c:a", "aac"]
    a += ["-t", f"{dur:.3f}", "-movflags", "+faststart", str(out)]
    return a


def build_segments_args(src, out, segs, has_audio, fps=30.0):
    """Cut list: each part of the source (own speed / mute / reverse / filter) joined in order. Deleted parts are simply not listed."""
    a_in, fc, labels = [], [], ""
    for i, s in enumerate(segs):
        a, b = float(s["a"]), float(s["b"])
        sp = max(0.25, min(4.0, float(s.get("speed", 1)) or 1))
        a_in += ["-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", str(src)]
        vc = (["reverse"] if s.get("rev") else []) + [f"setpts=(PTS-STARTPTS)/{sp}"]
        if s.get("filter") in NAMED: vc.append(NAMED[s["filter"]])
        vc += [f"fps={fps:.3f}", "setsar=1", "format=yuv420p"]
        fc.append(f"[{i}:v]{','.join(vc)}[v{i}]")
        if has_audio:
            ac = (["areverse"] if s.get("rev") else []) + ["asetpts=PTS-STARTPTS"] + (atempo_chain(sp) if sp != 1 else [])
            if s.get("mute"): ac.append("volume=0")
            ac += ["aresample=44100", "aformat=channel_layouts=stereo"]
            fc.append(f"[{i}:a]{','.join(ac)}[a{i}]")
            labels += f"[v{i}][a{i}]"
        else:
            labels += f"[v{i}]"
    n = len(segs)
    fc.append(f"{labels}concat=n={n}:v=1:a={1 if has_audio else 0}[v]" + ("[a]" if has_audio else ""))
    a = [*a_in, "-filter_complex", ";".join(fc), "-map", "[v]"]
    if has_audio: a += ["-map", "[a]"]
    a += ["-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p"]
    if has_audio: a += ["-c:a", "aac"]
    a += ["-movflags", "+faststart", str(out)]
    return a


def build_loop_args(src, out, times):
    return ["-stream_loop", str(max(0, int(times) - 1)), "-i", str(src), "-c", "copy", "-movflags", "+faststart", str(out)]


def probe_size(ffmpeg_exe, path):
    r = subprocess.run([ffmpeg_exe, "-hide_banner", "-i", str(path)], capture_output=True, text=True)
    for line in r.stderr.splitlines():
        if "Video:" in line:
            m = re.search(r"[ ,](\d{2,5})x(\d{2,5})[ ,\[]", line)
            if m: return int(m[1]), int(m[2])
    return 1280, 720


def build_chroma_args(src, out, w, h, key="#00ff00", similarity=0.2, blend=0.1, bg_color="#0a1170", bg_image=None, has_audio=True):
    w -= w % 2; h -= h % 2
    k = "0x" + key.lstrip("#")[:6]
    sim = max(0.01, min(0.6, float(similarity))); bl = max(0.0, min(0.5, float(blend)))
    a = ["-i", str(src)]
    if bg_image:
        a += ["-loop", "1", "-framerate", "30", "-i", str(bg_image)]
        bgf = f"[1:v]scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},setsar=1[bg];"
    else:
        a += ["-f", "lavfi", "-i", f"color=c=0x{bg_color.lstrip('#')[:6]}:s={w}x{h}:r=30"]
        bgf = "[1:v]setsar=1[bg];"
    fc = f"[0:v]chromakey={k}:{sim}:{bl},scale={w}:{h}[fg];{bgf}[bg][fg]overlay=shortest=1:format=auto,format=yuv420p[v]"
    a += ["-filter_complex", fc, "-map", "[v]"]
    if has_audio: a += ["-map", "0:a", "-c:a", "aac"]
    a += ["-c:v", "libx264", "-preset", "veryfast", "-shortest", "-movflags", "+faststart", str(out)]
    return a
