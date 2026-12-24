"""Reads the text inside pictures, PDF pages, Office files and videos, then applies the attribution rules.

Uses the text recognizer built into Windows, so nothing leaves this computer.

    npm run check:pictures                            public/ and docs/ of this repository
    npm run check:pictures -- <folder> [<folder> ..]  other repositories or folders
"""
import html
import io
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import pymupdf
from PIL import Image, ImageSequence

from check_content import ROOT, picture_violations

PICTURES = {".png", ".jpg", ".jpeg", ".webp"}
OFFICE = {".docx", ".pptx", ".xlsx", ".pbix"}
VIDEO = {".mp4", ".webm"}
READ = PICTURES | OFFICE | VIDEO | {".gif", ".pdf"}
READER = r"""
param([string]$List, [string]$Out)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.StorageFile,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Await($op, $type) { $t = $asTask.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(-1) | Out-Null; $t.Result }
$engines = @([Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages | ForEach-Object { [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($_) })
if (-not $engines.Count) { throw 'Windows has no text recognition language installed.' }
$w = New-Object System.IO.StreamWriter($Out, $false, (New-Object System.Text.UTF8Encoding($false)))
foreach ($p in [System.IO.File]::ReadAllLines($List)) {
  $f = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($p)) ([Windows.Storage.StorageFile])
  $s = Await ($f.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  $d = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($s)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $b = Await ($d.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
  foreach ($e in $engines) {
    $w.WriteLine("$p`t$($e.RecognizerLanguage.LanguageTag)`t")
    foreach ($l in (Await ($e.RecognizeAsync($b)) ([Windows.Media.Ocr.OcrResult])).Lines) { $w.WriteLine("$p`t$($e.RecognizerLanguage.LanguageTag)`t$($l.Text)") }
  }
  $s.Dispose()
}
$w.Close()
"""


def lines_of(xml):
    xml = re.sub(r"</(?:w|a):p>|</si>|<(?:w|a):br/>", "\n", xml)
    return html.unescape(re.sub(r"<[^>]+>", " ", xml)).splitlines()


def extract(job):
    """Returns the pictures and the text lines of one file. Pictures are saved as PNG for the reader."""
    number, path, folder = job
    path, folder = Path(path), Path(folder)
    pictures, texts = [], []

    def keep(image, part=""):
        if max(image.size) < 24:
            return
        image = image.convert("RGBA")
        clear = image.getextrema()[3][0] < 250
        for ground in ("white", "black") if clear else ("white",):  # light text needs a dark ground
            flat = Image.new("RGB", image.size, ground)
            flat.paste(image, mask=image.getchannel("A"))
            longest = max(flat.size)
            scale = min(2.0, 4200 / longest) if longest < 2600 else min(1.0, 5000 / longest)
            size = tuple(max(40, round(side * scale)) for side in flat.size)
            target = folder / f"{number}-{len(pictures)}.png"
            flat.resize(size, Image.LANCZOS).save(target, compress_level=1)
            pictures.append((str(target), f"{path} {part}".strip()))

    try:
        kind = path.suffix.lower()
        if kind in PICTURES:
            keep(Image.open(path))
        elif kind == ".gif":
            frames = [frame.copy() for frame in ImageSequence.Iterator(Image.open(path))]
            for index in sorted({round(step * (len(frames) - 1) / 7) for step in range(8)}):
                keep(frames[index], f"(frame {index + 1})")
        elif kind == ".pdf":
            with pymupdf.open(path) as pdf:
                for index, page in enumerate(pdf, 1):
                    texts.append((f"{path} (page {index})", page.get_text().splitlines()))
                    pixels = page.get_pixmap(dpi=170)
                    keep(Image.frombytes("RGB", (pixels.width, pixels.height), pixels.samples), f"(page {index}, as a picture)")
        elif kind in OFFICE:
            with zipfile.ZipFile(path) as package:
                for name in package.namelist():
                    if Path(name).suffix.lower() in PICTURES:
                        keep(Image.open(io.BytesIO(package.read(name))), f"({name})")
                    elif name.endswith((".xml", ".json")):
                        texts.append((f"{path} ({name})", lines_of(package.read(name).decode("utf-8", "ignore"))))
                    elif name.endswith("Report/Layout"):
                        texts.append((f"{path} ({name})", [package.read(name).decode("utf-16-le", "ignore")]))
        else:
            subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vf", "fps=1", str(folder / f"{number}-%04d.jpg")], check=True)
            for second, frame in enumerate(sorted(folder.glob(f"{number}-*.jpg"))):
                keep(Image.open(frame), f"(second {second})")
    except Exception as error:  # a file that cannot be read has not been checked
        return pictures, texts, f"{path}: {type(error).__name__}: {error}"
    return pictures, texts, None


def files(folder):
    if (folder / ".git").exists():
        listed = subprocess.run(["git", "-C", str(folder), "ls-files", "-z"], capture_output=True, check=True)
        found = [folder / name for name in listed.stdout.decode().split("\0") if name]
    else:
        found = [path for path in folder.rglob("*") if path.is_file()]
    chosen = {path for path in found if path.suffix.lower() in READ}
    # The small copy of a picture shows the same text as the full one.
    return sorted(path for path in chosen if not (path.name.endswith("-720.webp") and path.with_name(path.name.replace("-720.webp", ".webp")) in chosen))


def main():
    if os.name != "nt":
        sys.exit("check:pictures needs Windows, because it uses the text recognizer built into it.")
    folders = [Path(name).resolve() for name in sys.argv[1:]] or [ROOT / "public", ROOT / "docs"]
    missing = [str(folder) for folder in folders if not folder.is_dir()]
    if missing:
        sys.exit(f"Folder not found: {', '.join(missing)}")
    paths = [path for folder in folders for path in files(folder)]
    work = Path(tempfile.mkdtemp(prefix="pictures-")).resolve()
    try:
        with ProcessPoolExecutor(min(6, os.cpu_count() or 1)) as pool:
            results = list(pool.map(extract, [(number, str(path), str(work)) for number, path in enumerate(paths)]))
        labels = dict(picture for pictures, _, _ in results for picture in pictures)
        errors = [error for _, _, error in results if error]
        hits = [f"{label}: {phrase!r}" for _, texts, _ in results for label, lines in texts for phrase in picture_violations(lines)]
        (work / "read.ps1").write_text(READER, encoding="ascii")
        names, readers = list(labels), []
        for part in range(min(4, len(names))):
            (work / f"list{part}.txt").write_text("\n".join(names[part::4]), encoding="utf-8")
            readers.append(subprocess.Popen(["powershell.exe", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(work / "read.ps1"),
                                             "-List", str(work / f"list{part}.txt"), "-Out", str(work / f"out{part}.tsv")]))
        if any([reader.wait() for reader in readers]):
            errors.append("The Windows text reader stopped with an error.")
        read = {}
        for part in work.glob("out*.tsv"):
            for line in part.read_text(encoding="utf-8").splitlines():
                name, language, text = (line.split("\t", 2) + ["", ""])[:3]
                read.setdefault((name, language), []).append(text)
        errors += [f"{labels[name]}: not read" for name in labels.keys() - {name for name, _ in read}]
        hits += [f"{labels[name]}: {phrase!r}" for (name, _), lines in read.items() for phrase in picture_violations(lines)]
    finally:
        shutil.rmtree(work, ignore_errors=True)
    if hits or errors:
        print("Picture check failed.", *sorted(set(hits)), *errors, sep="\n", file=sys.stderr)
        return 1
    print(f"Picture check passed: {len(labels)} pictures, pages and video frames from {len(paths)} files.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
