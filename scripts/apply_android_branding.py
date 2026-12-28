import os
from PIL import Image

src = Image.open("resources/icon.png").convert("RGBA")
sizes = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}
res_dir = "android/app/src/main/res"
for folder, px in sizes.items():
    d = os.path.join(res_dir, folder)
    os.makedirs(d, exist_ok=True)
    im = src.resize((px, px), Image.Resampling.LANCZOS)
    im.save(os.path.join(d, "ic_launcher.png"), "PNG")
    im.save(os.path.join(d, "ic_launcher_round.png"), "PNG")
    fg = Image.new("RGBA", (px, px), (14, 17, 21, 255))
    inner = src.resize((int(px * 0.72), int(px * 0.72)), Image.Resampling.LANCZOS)
    off = (px - inner.width) // 2
    fg.paste(inner, (off, off), inner)
    fg.save(os.path.join(d, "ic_launcher_foreground.png"), "PNG")

manifest = "android/app/src/main/AndroidManifest.xml"
if os.path.exists(manifest):
    txt = open(manifest, "r", encoding="utf-8").read()
    if "android:screenOrientation" not in txt:
        txt = txt.replace(
            'android:launchMode="singleTask"',
            'android:launchMode="singleTask"\n            android:screenOrientation="fullUser"'
        )
    open(manifest, "w", encoding="utf-8").write(txt)
print("Android icons & orientation applied successfully.")
