import io
import json
import os
import re
import time
import urllib.parse
from concurrent.futures import ThreadPoolExecutor, as_completed
import requests
from PIL import Image, ImageOps

CATALOG_PATH = "src/data/factory/toolsCatalog.json"
OUT_DIR = "public/assets/tools"

SEARCH_OVERRIDES = {
    "sock_4": "4mm chrome metric socket tool white background",
    "sock_5": "5mm chrome metric socket tool white background",
    "sock_5_5": "5.5mm chrome metric socket tool white background",
    "sock_6": "6mm chrome metric socket tool white background",
    "sock_7": "7mm chrome metric socket tool white background",
    "sock_8": "8mm chrome metric socket tool white background",
    "sock_9": "9mm chrome metric socket tool white background",
    "sock_10": "10mm chrome metric socket tool white background",
    "sock_11": "11mm chrome metric socket tool white background",
    "sock_12": "12mm chrome metric socket tool white background",
    "sock_13": "13mm chrome metric socket tool white background",
    "sock_14": "14mm chrome metric socket tool white background",
    "sock_15": "15mm chrome metric socket tool white background",
    "sock_16": "16mm chrome metric socket tool white background",
    "sock_17": "17mm chrome metric socket tool white background",
    "sock_18": "18mm chrome metric socket tool white background",
    "sock_19": "19mm chrome metric socket tool white background",
    "sock_20": "20mm chrome metric socket tool white background",
    "sock_21": "21mm chrome metric socket tool white background",
    "sock_22": "22mm chrome metric socket tool white background",
    "sock_23": "23mm chrome metric socket tool white background",
    "sock_24": "24mm chrome metric socket tool white background",
    "sock_25": "25mm chrome metric socket tool white background",
    "sock_26": "26mm chrome metric socket tool white background",
    "sock_27": "27mm chrome metric socket tool white background",
    "sock_28": "28mm chrome metric socket tool white background",
    "sock_30": "30mm chrome metric socket tool white background",
    "sock_32": "32mm chrome metric socket tool white background",
    "sock_34": "34mm chrome metric socket tool white background",
    "sock_36": "36mm chrome metric socket tool white background",
    "sock_54_hub": "54mm hub nut socket toyota land cruiser white background",
    "sock_etorx_set": "e-torx female star socket set rail white background",
    "ratchet_flex_38": "3/8 inch flex head ratchet wrench white background",
    "ratchet_stubby_38": "3/8 inch stubby ratchet wrench white background",
    "speed_handle_38": "3/8 drive speeder crank handle wrench white background",
    "breaker_12": "1/2 inch breaker bar socket tool white background",
    "torque_14": "1/4 inch click torque wrench tool white background",
    "torque_38": "3/8 inch click torque wrench tool white background",
    "torque_12": "1/2 inch click torque wrench tool white background",
    "wrench_ratchet_set": "metric ratcheting combination wrench set white background",
    "pliers_wp": "knipex cobra water pump pliers tool white background",
    "pliers_needle": "long needle nose pliers tool white background",
    "pliers_bent_nose": "45 degree bent nose pliers tool white background",
    "pliers_comb": "combination lineman pliers tool white background",
    "pliers_cutter": "diagonal side cutting pliers wire cutter white background",
    "pliers_heavy_cut": "heavy duty cable cutter pliers tool white background",
    "pliers_lock": "vise grip locking pliers curved jaw white background",
    "pliers_hose_cable": "flexible cable hose clamp pliers automotive white background",
    "pliers_hose_pinch": "hose pinch off pliers set nylon automotive white background",
    "pliers_spark_boot": "spark plug boot removal pliers automotive white background",
    "pliers_snap": "snap ring circlip pliers tool white background",
    "pliers_wire_twist": "safety wire twisting pliers tool white background",
    "drv_impact": "manual impact driver screwdriver set metal case white background",
    "bits_sec_torx": "tamper proof security torx bit set white background",
    "bolt_extractor": "spiral screw bolt extractor set case white background",
    "elec_solder_seal": "solder seal heat shrink wire connectors kit white background",
    "elec_relay_kit": "12v automotive relay socket harness kit 40a white background",
    "elec_fuse_box6": "6 way automotive blade fuse block cover white background",
    "elec_dt_kit": "deutsch dt waterproof automotive connector kit white background",
    "elec_depin_kit": "terminal pin removal depinning tool kit automotive white background",
    "smd_hotair": "hot air rework soldering station 858d white background",
    "smd_iron": "digital soldering iron station tool white background",
    "smd_mat": "blue silicone soldering repair work mat white background",
    "smd_fume": "benchtop solder fume extractor fan filter white background",
    "smd_scope": "digital usb microscope stand soldering white background",
    "diag_dmm": "digital multimeter automotive tool white background",
    "diag_clamp": "digital dc clamp meter tool white background",
    "diag_obd_bt": "elm327 bluetooth obd2 scanner adapter white background",
    "diag_obd_usb": "mini vci toyota techstream obd2 cable white background",
    "diag_ac_manifold": "r134a ac manifold gauge set hoses automotive white background",
    "diag_relay_test": "12v automotive relay tester tool white background",
    "safe_jack": "3 ton low profile hydraulic floor jack white background",
    "safe_stands": "3 ton automotive jack stands pair white background",
    "safe_creeper": "rolling plastic mechanic creeper garage white background",
    "safe_fender_cover": "magnetic fender cover mat automotive white background",
    "cons_pen": "wd 40 penetrating oil spray can white background",
    "cons_maf": "crc mass air flow sensor cleaner spray can white background",
    "cons_tb": "throttle body intake cleaner spray can white background",
    "cons_rtv": "permatex rtv silicone gasket maker tube white background",
    "spec_belt_tool": "serpentine belt tensioner tool bar automotive white background",
    "spec_balljoint": "ball joint tie rod separator puller tool white background",
    "spec_caliper_meas": "digital vernier caliper stainless steel 150mm white background",
}

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
}


def fetch_bing_image_urls(query: str, max_results: int = 6):
    encoded = urllib.parse.quote(query)
    url = f"https://www.bing.com/images/search?q={encoded}&form=HDRSC2&first=1"
    try:
        resp = requests.get(url, headers=HEADERS, timeout=15)
        if resp.status_code != 200:
            return []
        matches = re.findall(r'murl&quot;:&quot;(https?://[^&]+?)&quot;', resp.text)
        return matches[:max_results]
    except Exception:
        return []


def download_and_convert_to_webp(url: str, out_path: str, size: int = 480) -> bool:
    try:
        resp = requests.get(url, headers=HEADERS, timeout=15, stream=True)
        if resp.status_code != 200:
            return False
        content_type = resp.headers.get("Content-Type", "")
        if "image" not in content_type and not url.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
            return False

        img = Image.open(io.BytesIO(resp.content))
        if img.mode in ("RGBA", "LA", "P"):
            bg = Image.new("RGB", img.size, (255, 255, 255))
            if img.mode == "P":
                img = img.convert("RGBA")
            bg.paste(img, mask=img.split()[-1] if "A" in img.mode else None)
            img = bg
        else:
            img = img.convert("RGB")

        img = ImageOps.contain(img, (size, size), method=Image.Resampling.LANCZOS)
        canvas = Image.new("RGB", (size, size), (255, 255, 255))
        offset = ((size - img.width) // 2, (size - img.height) // 2)
        canvas.paste(img, offset)

        canvas.save(out_path, format="WEBP", quality=82, method=6)
        return True
    except Exception:
        return False


def process_item(item):
    tool_id = item["id"]
    out_path = os.path.join(OUT_DIR, f"{tool_id}.webp")

    if os.path.exists(out_path) and os.path.getsize(out_path) > 1500:
        return ("skip", tool_id, "")

    query = SEARCH_OVERRIDES.get(
        tool_id, f"{item['name_en']} {item.get('spec', '')} tool product white background"
    )
    urls = fetch_bing_image_urls(query, max_results=6)
    for img_url in urls:
        if download_and_convert_to_webp(img_url, out_path):
            return ("ok", tool_id, img_url)

    return ("fail", tool_id, query)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(CATALOG_PATH, "r", encoding="utf-8") as f:
        catalog = json.load(f)

    ok_count = 0
    skip_count = 0
    fail_count = 0

    with ThreadPoolExecutor(max_workers=6) as executor:
        futures = [executor.submit(process_item, item) for item in catalog]
        for fut in as_completed(futures):
            status, tool_id, info = fut.result()
            if status == "ok":
                print(f"[OK] {tool_id} <- {info}")
                ok_count += 1
            elif status == "skip":
                skip_count += 1
            else:
                print(f"[MISS] {tool_id} ({info})")
                fail_count += 1
            time.sleep(0.05)

    print(f"Done: saved={ok_count}, skipped={skip_count}, failed={fail_count}, total={len(catalog)}")


if __name__ == "__main__":
    main()
