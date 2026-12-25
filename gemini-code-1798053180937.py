import os
from pathlib import Path
from PIL import Image

# تنظیمات
INPUT_DIR = "assets"       # نام پوشه تصاویر شما
OUTPUT_DIR = "assets_webp" # پوشه خروجی (ساختار زیرپوشه‌ها حفظ می‌شود)
QUALITY = 80               # کیفیت WebP (بین 0 تا 100؛ عدد 75 تا 85 برای وب بهینه است)
MAX_WIDTH = 1600           # حداکثر عرض تصویر به پیکسل (برای غیرفعال کردن، None بگذارید)

VALID_EXTENSIONS = {".png", ".jpg", ".jpeg", ".bmp", ".tiff"}

def convert_images():
    input_path = Path(INPUT_DIR)
    output_path = Path(OUTPUT_DIR)

    if not input_path.exists():
        print(f"خطا: پوشه '{INPUT_DIR}' پیدا نشد.")
        return

    total_old_size = 0
    total_new_size = 0
    count = 0

    for file_path in input_path.rglob("*"):
        if file_path.is_file() and file_path.suffix.lower() in VALID_EXTENSIONS:
            # حفظ ساختار زیرپوشه‌ها در خروجی
            relative_path = file_path.relative_to(input_path)
            target_file = (output_path / relative_path).with_suffix(".webp")
            target_file.parent.mkdir(parents=True, exist_ok=True)

            try:
                with Image.open(file_path) as img:
                    # تغییر اندازه در صورت بزرگتر بودن از حداکثر عرض
                    if MAX_WIDTH and img.width > MAX_WIDTH:
                        ratio = MAX_WIDTH / img.width
                        new_height = int(img.height * ratio)
                        img = img.resize((MAX_WIDTH, new_height), Image.Resampling.LANCZOS)

                    # حفظ شفافیت برای تصاویر PNG/RGBA
                    if img.mode in ("RGBA", "LA", "P"):
                        img = img.convert("RGBA")
                    else:
                        img = img.convert("RGB")

                    img.save(target_file, "WEBP", quality=QUALITY, method=6)

                old_size = file_path.stat().st_size
                new_size = target_file.stat().st_size
                total_old_size += old_size
                total_new_size += new_size
                count += 1

                reduction = (1 - (new_size / old_size)) * 100 if old_size > 0 else 0
                print(f"تبدیل شد: {relative_path} -> {target_file.name} ({reduction:.1f}% کاهش حجم)")

            except Exception as e:
                print(f"خطا در پردازش {file_path}: {e}")

    if count > 0:
        old_mb = total_old_size / (1024 * 1024)
        new_mb = total_new_size / (1024 * 1024)
        total_reduction = (1 - (new_mb / old_mb)) * 100 if old_mb > 0 else 0
        print("\n--- نتیجه نهایی ---")
        print(f"تعداد تصاویر پردازش‌شده: {count}")
        print(f"حجم قبلی: {old_mb:.2f} MB")
        print(f"حجم جدید: {new_mb:.2f} MB")
        print(f"میزان کاهش حجم کل: {total_reduction:.1f}%")
    else:
        print("هیچ تصویر معتبری پیدا نشد.")

if __name__ == "__main__":
    convert_images()