import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal
from models.product import Product

db = SessionLocal()
products = db.query(Product).limit(10).all()

for p in products:
    print(p.id, "|", p.name, "|", p.image_url)

db.close()
