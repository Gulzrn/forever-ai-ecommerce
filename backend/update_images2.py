import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal
from models.product import Product

db = SessionLocal()

image_map = {
    # Accessories
    "Aviator Sunglasses": "https://images.pexels.com/photos/36824973/pexels-photo-36824973.jpeg?w=400",
    "Canvas Backpack": "https://images.pexels.com/photos/2422476/pexels-photo-2422476.png?w=400",
    "Leather Bifold Wallet": "https://images.pexels.com/photos/28027963/pexels-photo-28027963.jpeg?w=400",
    "Minimalist Watch": "https://images.pexels.com/photos/5058216/pexels-photo-5058216.jpeg?w=400",
    # Beauty
    "Hair Care Kit": "https://images.pexels.com/photos/3997373/pexels-photo-3997373.jpeg?w=400",
    "Matte Lipstick Set": "https://images.pexels.com/photos/2533266/pexels-photo-2533266.jpeg?w=400",
    "Perfume Gift Set": "https://images.pexels.com/photos/1961792/pexels-photo-1961792.jpeg?w=400",
    "Vitamin C Face Serum": "https://images.pexels.com/photos/3785147/pexels-photo-3785147.jpeg?w=400",
    # Clothing
    "Levi's 501 Original Jeans": "https://images.pexels.com/photos/6571922/pexels-photo-6571922.jpeg?w=400",
    "Linen Summer Shirt": "https://images.pexels.com/photos/22441297/pexels-photo-22441297.jpeg?w=400",
    "Oversized Graphic Hoodie": "https://images.pexels.com/photos/16982942/pexels-photo-16982942.jpeg?w=400",
    "Track Pants": "https://images.pexels.com/photos/33604172/pexels-photo-33604172.jpeg?w=400",
    # Electronics
    "Apple AirPods Pro": "https://images.pexels.com/photos/13034999/pexels-photo-13034999.jpeg?w=400",
    "Mechanical Keyboard": "https://images.pexels.com/photos/5152261/pexels-photo-5152261.jpeg?w=400",
    'Samsung 4K Smart TV 55"': "https://images.pexels.com/photos/28884413/pexels-photo-28884413.jpeg?w=400",
    "Wireless Charging Pad": "https://images.pexels.com/photos/5961044/pexels-photo-5961044.jpeg?w=400",
    # Kids
    "Kids' Denim Overalls": "https://images.pexels.com/photos/7850519/pexels-photo-7850519.jpeg?w=400",
    "Kids' Dinosaur T-Shirt": "https://images.pexels.com/photos/5560501/pexels-photo-5560501.jpeg?w=400",
    "Kids' Jogger Set": "https://images.pexels.com/photos/3662667/pexels-photo-3662667.jpeg?w=400",
    "Kids' Rainbow Hoodie": "https://images.pexels.com/photos/31637477/pexels-photo-31637477.jpeg?w=400",
    # Men — Casual Polo fixed with correct ID
    "Men's Casual Polo": "https://images.pexels.com/photos/17089178/pexels-photo-17089178.jpeg?w=400",
    "Men's Classic Oxford Shirt": "https://images.pexels.com/photos/10513822/pexels-photo-10513822.jpeg?w=400",
    "Men's Leather Jacket": "https://images.pexels.com/photos/31832834/pexels-photo-31832834.jpeg?w=400",
    "Men's Slim Fit Chinos": "https://images.pexels.com/photos/20559703/pexels-photo-20559703.jpeg?w=400",
    # Shoes
    "Adidas Ultraboost 22": "https://images.pexels.com/photos/34386769/pexels-photo-34386769.jpeg?w=400",
    "Chelsea Ankle Boots": "https://images.pexels.com/photos/38277608/pexels-photo-38277608.jpeg?w=400",
    "Classic White Sneakers": "https://images.pexels.com/photos/27204251/pexels-photo-27204251.jpeg?w=400",
    "Nike Air Max 270": "https://images.pexels.com/photos/4252970/pexels-photo-4252970.jpeg?w=400",
    # Sports
    "Dumbbells Set": "https://images.pexels.com/photos/29224210/pexels-photo-29224210.jpeg?w=400",
    "Resistance Bands Set": "https://images.pexels.com/photos/7479769/pexels-photo-7479769.jpeg?w=400",
    "Running Water Bottle": "https://images.pexels.com/photos/5274533/pexels-photo-5274533.jpeg?w=400",
    "Yoga Mat": "https://images.pexels.com/photos/6303447/pexels-photo-6303447.jpeg?w=400",
    # Women
    "Women's Floral Dress": "https://images.pexels.com/photos/17988625/pexels-photo-17988625.jpeg?w=400",
    "Women's Blazer": "https://images.pexels.com/photos/19289551/pexels-photo-19289551.jpeg?w=400",
    "Women's High Waist Jeans": "https://images.pexels.com/photos/35272820/pexels-photo-35272820.jpeg?w=400",
    "Women's Knit Sweater": "https://images.pexels.com/photos/6549196/pexels-photo-6549196.jpeg?w=400",
}

products = db.query(Product).filter(Product.is_active == True).all()
updated = 0
not_found = []

for p in products:
    if p.name in image_map:
        p.image_url = image_map[p.name]
        updated += 1
    else:
        not_found.append(p.name)

db.commit()
db.close()
print(f"Done! Updated {updated} products.")
if not_found:
    print(f"Not found: {not_found}")
