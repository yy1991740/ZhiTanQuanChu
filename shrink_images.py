from PIL import Image, ImageDraw, ImageFont
import os

output_dir = r"f:\新建文件夹 (15)\images"
images_to_shrink = [
    ("product-detector.png", (255, 230, 230), "Detector"),
    ("product-purifier.png", (230, 255, 230), "Purifier"),
    ("product-carbon.png", (230, 230, 255), "Carbon")
]

size = (300, 300)

for filename, color, text in images_to_shrink:
    img = Image.new('RGB', size, color)
    draw = ImageDraw.Draw(img)
    # Draw a simple box border
    draw.rectangle([10, 10, 290, 290], outline=(100,100,100), width=5)
    # Since we might not have a font, just draw a simple shape
    # Draw a circle in the middle
    cx, cy = 150, 150
    draw.ellipse([cx-50, cy-50, cx+50, cy+50], fill=(200, 200, 200))
    
    path = os.path.join(output_dir, filename)
    img.save(path, "PNG", optimize=True)
    print(f"Generated {filename}")
