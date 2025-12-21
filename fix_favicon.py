from PIL import Image
import os

try:
    img_path = "images/favicon.png"
    if not os.path.exists(img_path):
        print(f"Error: {img_path} not found.")
        exit(1)

    img = Image.open(img_path).convert("RGBA")
    
    # Create a white background image
    background = Image.new("RGBA", img.size, (255, 255, 255, 255))
    
    # Composite the image onto the background
    # paste(im, box, mask) - using img as mask to respect transparency
    background.paste(img, (0, 0), img)
    
    # Save the result, we can keep it as PNG
    background.save(img_path, "PNG")
    print(f"Successfully added white background to {img_path}")

except Exception as e:
    print(f"An error occurred: {e}")
