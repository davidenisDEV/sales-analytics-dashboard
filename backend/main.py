from fastapi import FastAPI, UploadFile, File, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import pandas as pd
import io
from database import engine, get_db
import models

# Cria as tabelas no banco ao iniciar
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# --- CONFIGURAÇÃO CORS (Para o Frontend acessar) ---
origins = [
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- ROTAS ---

@app.get("/")
def read_root():
    return {"message": "API de Vendas Online!"}

# Rota 1: Buscar todas as vendas (Lista)
@app.get("/sales")
def get_sales(db: Session = Depends(get_db)):
    sales = db.query(models.Sale).all()
    return sales

# Rota 2: Analytics (Gráficos)
@app.get("/analytics")
def get_analytics(db: Session = Depends(get_db)):
    # Lê dados do banco usando Pandas
    query = db.query(models.Sale).statement
    try:
        df = pd.read_sql(query, engine)
    except Exception as e:
        print(f"Erro ao ler SQL: {e}")
        return {"category_data": [], "hourly_data": []}

    if df.empty:
        return {"category_data": [], "hourly_data": []}

    # Análise 1: Vendas por Categoria
    if 'category' in df.columns and 'total_sale' in df.columns:
        category_group = df.groupby("category")["total_sale"].sum().reset_index()
        category_data = category_group.rename(columns={"category": "name", "total_sale": "value"}).to_dict(orient="records")
    else:
        category_data = []

    # Análise 2: Horários de Pico
    if 'date' in df.columns and 'quantity' in df.columns:
        df['hour'] = pd.to_datetime(df['date']).dt.hour
        hourly_group = df.groupby("hour")["quantity"].sum().reset_index()
        # Garante 24h no gráfico
        all_hours = pd.DataFrame({"hour": range(24)})
        hourly_merged = pd.merge(all_hours, hourly_group, on="hour", how="left").fillna(0)
        hourly_data = hourly_merged.rename(columns={"hour": "hora", "quantity": "vendas"}).to_dict(orient="records")
    else:
        hourly_data = []

    return {
        "category_data": category_data,
        "hourly_data": hourly_data
    }

# Rota 3: Upload de CSV
@app.post("/upload-csv/")
async def upload_csv(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Arquivo deve ser um CSV")

    content = await file.read()
    
    # Tenta ler com separador vírgula (padrão) ou ponto e vírgula (Excel Brasil)
    try:
        df = pd.read_csv(io.BytesIO(content))
        # Verifica se as colunas existem, se não, tenta com ponto e vírgula
        if 'Produto' not in df.columns:
            df = pd.read_csv(io.BytesIO(content), sep=';')
    except:
         raise HTTPException(status_code=400, detail="Erro ao ler CSV. Verifique o formato.")

    try:
        sales_objects = []
        for index, row in df.iterrows():
            sale = models.Sale(
                product_name=row['Produto'],
                category=row['Categoria'],
                quantity=int(row['Quantidade']),
                sale_price=float(str(row['Preco_Venda']).replace(',', '.')), # Trata R$ com vírgula
                cost_price=float(str(row['Preco_Custo']).replace(',', '.')), 
                total_sale=float(str(row['Preco_Venda']).replace(',', '.')) * int(row['Quantidade']),
                total_profit=(float(str(row['Preco_Venda']).replace(',', '.')) - float(str(row['Preco_Custo']).replace(',', '.'))) * int(row['Quantidade']),
                date=pd.to_datetime(row['Data'])
            )
            sales_objects.append(sale)
        
        db.add_all(sales_objects)
        db.commit()
        
        return {"message": f"Sucesso! {len(sales_objects)} vendas importadas."}

    except Exception as e:
        db.rollback()
        print(f"Erro no processamento: {e}") # Mostra o erro no terminal
        raise HTTPException(status_code=500, detail=str(e))