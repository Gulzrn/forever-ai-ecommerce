import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal
from models.product import Product
import uuid
from datetime import datetime

db = SessionLocal()

products = [
    # ── Men ──────────────────────────────────────────────
    {
        "name": "Men's Classic Oxford Shirt",
        "description": "Premium cotton formal shirt for men",
        "price": 49.99,
        "stock": 50,
        "category": "men",
        "image_url": "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500",
    },
    {
        "name": "Men's Slim Fit Chinos",
        "description": "Comfortable slim fit chino trousers",
        "price": 59.99,
        "stock": 40,
        "category": "men",
        "image_url": "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500",
    },
    {
        "name": "Men's Leather Jacket",
        "description": "Genuine leather biker jacket",
        "price": 199.99,
        "stock": 20,
        "category": "men",
        "image_url": "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500",
    },
    # ── Women ─────────────────────────────────────────────
    {
        "name": "Women's Floral Dress",
        "description": "Elegant floral summer dress",
        "price": 69.99,
        "stock": 35,
        "category": "women",
        "image_url": "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500",
    },
    {
        "name": "Women's Blazer",
        "description": "Professional slim fit women's blazer",
        "price": 89.99,
        "stock": 25,
        "category": "women",
        "image_url": "https://images.unsplash.com/photo-1594938298603-c8148c4b5696?w=500",
    },
    {
        "name": "Women's High Waist Jeans",
        "description": "Trendy high waist skinny jeans",
        "price": 64.99,
        "stock": 45,
        "category": "women",
        "image_url": "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500",
    },
    {
        "name": "Women's Knit Sweater",
        "description": "Soft cozy knit pullover sweater",
        "price": 54.99,
        "stock": 30,
        "category": "women",
        "image_url": "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500",
    },
    # ── Kids ──────────────────────────────────────────────
    {
        "name": "Kids' Dinosaur T-Shirt",
        "description": "Fun dinosaur print cotton tee for kids",
        "price": 19.99,
        "stock": 70,
        "category": "kids",
        "image_url": "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=500",
    },
    {
        "name": "Kids' Denim Overalls",
        "description": "Cute and durable denim overalls",
        "price": 34.99,
        "stock": 50,
        "category": "kids",
        "image_url": "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=500",
    },
    {
        "name": "Kids' Rainbow Hoodie",
        "description": "Colorful zip-up hoodie for kids",
        "price": 29.99,
        "stock": 55,
        "category": "kids",
        "image_url": "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=500",
    },
    {
        "name": "Kids' Jogger Set",
        "description": "Comfortable 2-piece jogger tracksuit",
        "price": 39.99,
        "stock": 40,
        "category": "kids",
        "image_url": "https://images.unsplash.com/photo-1471286174890-9c112ac6823b?w=500",
    },
    # ── Shoes ─────────────────────────────────────────────
    {
        "name": "Nike Air Max 270",
        "description": "Lightweight running shoes with Air cushioning",
        "price": 129.99,
        "stock": 30,
        "category": "shoes",
        "image_url": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500",
    },
    {
        "name": "Adidas Ultraboost 22",
        "description": "Premium running shoes with Boost technology",
        "price": 149.99,
        "stock": 25,
        "category": "shoes",
        "image_url": "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500",
    },
    {
        "name": "Classic White Sneakers",
        "description": "Clean minimalist white leather sneakers",
        "price": 79.99,
        "stock": 45,
        "category": "shoes",
        "image_url": "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=500",
    },
    {
        "name": "Chelsea Ankle Boots",
        "description": "Stylish genuine leather Chelsea boots",
        "price": 119.99,
        "stock": 20,
        "category": "shoes",
        "image_url": "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=500",
    },
    # ── Electronics ───────────────────────────────────────
    {
        "name": "Apple AirPods Pro",
        "description": "Active noise cancellation wireless earbuds",
        "price": 249.99,
        "stock": 15,
        "category": "electronics",
        "image_url": "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=500",
    },
    {
        "name": 'Samsung 4K Smart TV 55"',
        "description": "Crystal clear 4K UHD Smart TV",
        "price": 699.99,
        "stock": 10,
        "category": "electronics",
        "image_url": "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500",
    },
    {
        "name": "Wireless Charging Pad",
        "description": "Fast 15W wireless charging pad",
        "price": 39.99,
        "stock": 60,
        "category": "electronics",
        "image_url": "https://images.unsplash.com/photo-1618518134607-27a25b51dc4c?w=500",
    },
    {
        "name": "Mechanical Keyboard",
        "description": "RGB backlit mechanical gaming keyboard",
        "price": 89.99,
        "stock": 35,
        "category": "electronics",
        "image_url": "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=500",
    },
    # ── Clothing ──────────────────────────────────────────
    {
        "name": "Levi's 501 Original Jeans",
        "description": "Iconic straight fit denim jeans",
        "price": 69.99,
        "stock": 50,
        "category": "clothing",
        "image_url": "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500",
    },
    {
        "name": "Oversized Graphic Hoodie",
        "description": "Trendy oversized streetwear hoodie",
        "price": 54.99,
        "stock": 40,
        "category": "clothing",
        "image_url": "https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=500",
    },
    {
        "name": "Linen Summer Shirt",
        "description": "Breathable linen shirt for summer",
        "price": 44.99,
        "stock": 35,
        "category": "clothing",
        "image_url": "https://images.unsplash.com/photo-1589310243389-96a5483213a8?w=500",
    },
    {
        "name": "Track Pants",
        "description": "Comfortable athletic track pants",
        "price": 39.99,
        "stock": 55,
        "category": "clothing",
        "image_url": "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=500",
    },
    # ── Accessories ───────────────────────────────────────
    {
        "name": "Leather Bifold Wallet",
        "description": "Slim genuine leather bifold wallet",
        "price": 29.99,
        "stock": 80,
        "category": "accessories",
        "image_url": "https://images.unsplash.com/photo-1627123424574-724758594e93?w=500",
    },
    {
        "name": "Aviator Sunglasses",
        "description": "Classic UV400 aviator sunglasses",
        "price": 24.99,
        "stock": 70,
        "category": "accessories",
        "image_url": "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500",
    },
    {
        "name": "Canvas Backpack",
        "description": "Durable canvas backpack with laptop sleeve",
        "price": 49.99,
        "stock": 45,
        "category": "accessories",
        "image_url": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500",
    },
    {
        "name": "Minimalist Watch",
        "description": "Elegant minimalist analog wristwatch",
        "price": 89.99,
        "stock": 30,
        "category": "accessories",
        "image_url": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
    },
    # ── Beauty ────────────────────────────────────────────
    {
        "name": "Vitamin C Face Serum",
        "description": "Brightening vitamin C serum for glowing skin",
        "price": 34.99,
        "stock": 60,
        "category": "beauty",
        "image_url": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500",
    },
    {
        "name": "Matte Lipstick Set",
        "description": "Long-lasting matte lipstick collection",
        "price": 19.99,
        "stock": 75,
        "category": "beauty",
        "image_url": "https://images.unsplash.com/photo-1586495777744-4e6232bf4796?w=500",
    },
    {
        "name": "Perfume Gift Set",
        "description": "Luxury floral fragrance gift set",
        "price": 59.99,
        "stock": 25,
        "category": "beauty",
        "image_url": "https://images.unsplash.com/photo-1541643600914-78b084683702?w=500",
    },
    {
        "name": "Hair Care Kit",
        "description": "Complete nourishing hair care kit",
        "price": 44.99,
        "stock": 40,
        "category": "beauty",
        "image_url": "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500",
    },
    # ── Sports ────────────────────────────────────────────
    {
        "name": "Yoga Mat",
        "description": "Non-slip premium thick yoga mat",
        "price": 29.99,
        "stock": 50,
        "category": "sports",
        "image_url": "https://images.unsplash.com/photo-1601925228054-7f878e8eeb46?w=500",
    },
    {
        "name": "Dumbbells Set",
        "description": "Adjustable rubber coated dumbbell set",
        "price": 79.99,
        "stock": 30,
        "category": "sports",
        "image_url": "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=500",
    },
    {
        "name": "Running Water Bottle",
        "description": "Insulated stainless steel sports bottle",
        "price": 24.99,
        "stock": 65,
        "category": "sports",
        "image_url": "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500",
    },
    {
        "name": "Resistance Bands Set",
        "description": "5-piece resistance bands for home workout",
        "price": 19.99,
        "stock": 80,
        "category": "sports",
        "image_url": "https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=500",
    },
]

count = 0
for p in products:
    product = Product(
        id=str(uuid.uuid4()),
        name=p["name"],
        description=p["description"],
        price=p["price"],
        stock=p["stock"],
        category=p["category"],
        image_url=p["image_url"],
        is_active=True,
        created_at=datetime.utcnow(),
    )
    db.add(product)
    count += 1

db.commit()
db.close()
print(f"✓ Successfully added {count} products across all categories!")
