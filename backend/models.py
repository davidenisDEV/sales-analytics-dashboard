from sqlalchemy import Column, Integer, String, Float, DateTime
from database import Base

class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String, index=True)
    category = Column(String)
    quantity = Column(Integer)
    sale_price = Column(Float)  # Preço de venda
    cost_price = Column(Float)  # Preço de custo
    total_sale = Column(Float)  # quantity * sale_price
    total_profit = Column(Float) # (sale_price - cost_price) * quantity
    date = Column(DateTime)     # Data da venda