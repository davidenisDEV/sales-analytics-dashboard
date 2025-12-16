import pandas as pd
import random
from datetime import datetime, timedelta

produtos = [
    ("Cerveja Artesanal", "Bebidas", 15.0, 7.5),
    ("Refrigerante", "Bebidas", 6.0, 2.0),
    ("Hambúrguer Gourmet", "Comidas", 35.0, 18.0),
    ("Porção Fritas", "Comidas", 25.0, 8.0),
    ("Água Mineral", "Bebidas", 4.0, 1.0),
    ("Caipirinha", "Bebidas", 22.0, 5.0)
]

data = []
for _ in range(100): # Gera 100 vendas
    prod = random.choice(produtos)
    qtd = random.randint(1, 5)
    # Data aleatória nos últimos 30 dias
    data_venda = datetime.now() - timedelta(days=random.randint(0, 30), hours=random.randint(0, 23))
    
    data.append({
        "Produto": prod[0],
        "Categoria": prod[1],
        "Quantidade": qtd,
        "Preco_Venda": prod[2],
        "Preco_Custo": prod[3],
        "Data": data_venda.isoformat()
    })

df = pd.DataFrame(data)
df.to_csv("vendas_teste.csv", index=False)
print("Arquivo vendas_teste.csv criado com sucesso!")