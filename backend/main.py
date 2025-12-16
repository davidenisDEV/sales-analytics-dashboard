from fastapi import FastAPI, UploadFile, File, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware  # <--- IMPORT NOVO
from sqlalchemy.orm import Session
import pandas as pd
import io
from database import engine, get_db
import models

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# --- CONFIGURAÇÃO DO CORS (NOVO) ---
origins = [
    "http://localhost:3000", # Next.js rodando local
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "API de Vendas Online!"}

# --- ROTA PARA O DASHBOARD (NOVA) ---
@app.get("/sales")
def get_sales(db: Session = Depends(get_db)):
    # Busca todas as vendas no banco
    sales = db.query(models.Sale).all()
    return sales

@app.post("/upload-csv/")
async def upload_csv(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Arquivo deve ser um CSV")

    content = await file.read()
    df = pd.read_csv(io.BytesIO(content))

    try:
        sales_objects = []
        for index, row in df.iterrows():
            sale = models.Sale(
                product_name=row['Produto'],
                category=row['Categoria'],
                quantity=int(row['Quantidade']),
                sale_price=float(row['Preco_Venda']),
                cost_price=float(row['Preco_Custo']),
                total_sale=float(row['Preco_Venda']) * int(row['Quantidade']),
                total_profit=(float(row['Preco_Venda']) - float(row['Preco_Custo'])) * int(row['Quantidade']),
                date=pd.to_datetime(row['Data'])
            )
            sales_objects.append(sale)
        
        db.add_all(sales_objects)
        db.commit()
        
        return {"message": f"Sucesso! {len(sales_objects)} vendas importadas."}

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))