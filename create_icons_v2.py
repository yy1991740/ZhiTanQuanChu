"""
Generate Premium TabBar Icons (Filled Style)
"""
from PIL import Image, ImageDraw
import os

output_dir = r"f:\新建文件夹 (15)\images"
SIZE = 81

# Colors
GRAY = (153, 153, 153, 255)  # #999999
ACTIVE_COLOR = (29, 29, 31, 255) # #1D1D1F (Minimalist Black)
TRANSPARENT = (0, 0, 0, 0)

def draw_monitor(draw, color):
    # Gauge style
    center = SIZE // 2
    radius = 30
    draw.pieslice([center-radius, center-radius, center+radius, center+radius], 
                  start=180, end=0, fill=color)
    # Needle (white cutout)
    draw.polygon([center, center, center-4, center-10, center+4, center-10], fill=(255,255,255,0))

def draw_monitor_outline(draw, color):
    center = SIZE // 2
    radius = 30
    draw.arc([center-radius, center-radius, center+radius, center+radius], 
             start=180, end=0, fill=color, width=6)
    draw.line([center-radius, center, center+radius, center], fill=color, width=6)
    # Needle
    draw.line([center, center, center, center-20], fill=color, width=6)

def create_icon(name, draw_func, color):
    img = Image.new('RGBA', (SIZE, SIZE), TRANSPARENT)
    draw = ImageDraw.Draw(img)
    
    if name == 'monitor':
        # Dashboard icon
        center = SIZE // 2
        r = 32
        # Outer arc
        draw.arc([center-r, center-r, center+r, center+r], 180, 0, fill=color, width=6)
        # Base line
        draw.line([center-r, center, center+r, center], fill=color, width=6)
        # Needle
        draw.polygon([center, center-4, center+20, center-15, center+4, center], fill=color)
        
    elif name == 'science':
        # Book icon
        margin = 16
        draw.rectangle([margin, margin, SIZE-margin, SIZE-margin], outline=color, width=6)
        # Spine
        draw.line([margin+12, margin, margin+12, SIZE-margin], fill=color, width=6)
        # Lines
        for y in [30, 45, 60]:
            draw.line([margin+20, y, SIZE-margin-8, y], fill=color, width=4)
            
    elif name == 'profile':
        # User icon - filled style for active, outline for normal
        center = SIZE // 2
        # Head
        draw.ellipse([center-14, 10, center+14, 38], outline=color, width=6)
        # Body
        draw.arc([16, 42, SIZE-16, SIZE+20], 180, 0, fill=color, width=6)

    img.save(os.path.join(output_dir, f"tab-{name}.png"), 'PNG')

def create_active_icon(name, color):
    img = Image.new('RGBA', (SIZE, SIZE), TRANSPARENT)
    draw = ImageDraw.Draw(img)
    
    if name == 'monitor':
        center = SIZE // 2
        r = 32
        # Thick Arc (Gauge style) instead of solid pie
        # Draw thick arc
        draw.arc([center-r, center-r, center+r, center+r], 180, 0, fill=color, width=12)
        # Base line
        draw.line([center-r, center, center+r, center], fill=color, width=12)
        # Needle (Filled)
        draw.polygon([center, center, center+4, center-24, center-4, center-24], fill=color)
        
    elif name == 'science':
        margin = 16
        # Filled rect
        draw.rectangle([16, 16, 65, 65], fill=color)
        # Clear spine
        draw.line([28, 16, 28, 65], fill=(255,255,255,0), width=4)
        
    elif name == 'profile':
        center = SIZE // 2
        # Solid Head
        draw.ellipse([center-14, 10, center+14, 38], fill=color)
        # Solid Body
        draw.pieslice([16, 42, SIZE-16, SIZE+30], 180, 0, fill=color)

    img.save(os.path.join(output_dir, f"tab-{name}-active.png"), 'PNG')

# Generate All
icons = ['monitor', 'science', 'profile']
for icon in icons:
    create_icon(icon, None, GRAY)          # Normal state (Gray Outline)
    create_active_icon(icon, ACTIVE_COLOR) # Active state (Black Filled)
