from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime


class OrderItemCreate(BaseModel):
    product_id: UUID
    quantity: int


class OrderCreate(BaseModel):
    items: List[OrderItemCreate]
    payment_method: Optional[str] = "credit_card"
    installments: Optional[int] = 1


class OrderItemResponse(BaseModel):
    id: UUID
    product_id: UUID
    quantity: int
    unit_price: float
    total: float

    class Config:
        from_attributes = True


class OrderResponse(BaseModel):
    id: UUID
    user_id: UUID
    total_amount: float
    status: str
    payment_method: Optional[str]
    installments: int
    created_at: datetime
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True
