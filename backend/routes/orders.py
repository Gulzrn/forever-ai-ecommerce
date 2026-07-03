from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.order import Order, OrderItem
from models.product import Product
from schemas.order import OrderCreate, OrderResponse
from routes.dependencies import get_current_user
from models.user import User

router = APIRouter(prefix="/orders", tags=["Orders"])


# ── Place order (protected — must be logged in) ───────────────
@router.post("/", response_model=OrderResponse, status_code=201)
def place_order(
    data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total_amount = 0
    order_items = []

    # Validate all products first
    for item in data.items:
        product = (
            db.query(Product)
            .filter(Product.id == item.product_id, Product.is_active == True)
            .first()
        )

        if not product:
            raise HTTPException(
                status_code=404, detail=f"Product {item.product_id} not found"
            )

        if product.stock < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Not enough stock for {product.name}. Available: {product.stock}",
            )

        item_total = product.price * item.quantity
        total_amount += item_total

        order_items.append(
            {
                "product": product,
                "quantity": item.quantity,
                "unit_price": product.price,
                "total": item_total,
            }
        )

    # Create order
    order = Order(
        user_id=current_user.id,
        total_amount=round(total_amount, 2),
        status="pending",
        payment_method=data.payment_method,
        installments=data.installments,
    )
    db.add(order)
    db.flush()

    # Create order items and reduce stock
    for item_data in order_items:
        order_item = OrderItem(
            order_id=order.id,
            product_id=item_data["product"].id,
            quantity=item_data["quantity"],
            unit_price=item_data["unit_price"],
            total=item_data["total"],
        )
        db.add(order_item)

        # Reduce stock
        item_data["product"].stock -= item_data["quantity"]

    db.commit()
    db.refresh(order)
    return order


# ── Get my orders (protected) ─────────────────────────────────
@router.get("/my-orders", response_model=list[OrderResponse])
def my_orders(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    orders = (
        db.query(Order)
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )

    return orders


# ── Get single order (protected) ──────────────────────────────
@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = (
        db.query(Order)
        .filter(Order.id == order_id, Order.user_id == current_user.id)
        .first()
    )

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    return order
