
# 📊 Sales Analytics Dashboard

> Uma solução Fullstack de Inteligência de Negócios (BI) para varejo, focada na transformação de dados brutos em insights estratégicos de vendas.

![Status do Projeto](https://img.shields.io/badge/Status-Em_Desenvolvimento-yellow)
![Python](https://img.shields.io/badge/Python-3.12-blue)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![Supabase](https://img.shields.io/badge/Database-PostgreSQL-blue)

## 💼 Visão de Negócio

Em um cenário de varejo competitivo, dados dispersos em planilhas não geram valor. Este projeto centraliza o processamento de grandes volumes de vendas para responder perguntas críticas de negócio:

1.  **Qual é a margem de lucro real da operação?**
2.  **Quais são os horários de pico para otimizar a escala de funcionários?**
3.  **Quais categorias de produtos impulsionam o faturamento?**

A aplicação simula um ambiente corporativo onde arquivos CSV (exportados de sistemas legados/ERPs) são processados via ETL (Python) e visualizados em tempo real em um Dashboard interativo.

## 🛠️ Stack Tecnológica

O projeto foi construído utilizando uma arquitetura moderna e escalável:

### Backend (Processamento e API)
-   **FastAPI (Python):** Escolhido pela alta performance e suporte a tipagem assíncrona.
-   **Pandas:** Utilizado para ETL (Extract, Transform, Load), limpeza de dados e cálculos estatísticos complexos (agrupamentos, séries temporais).
-   **SQLAlchemy:** ORM para interação segura e orientada a objetos com o banco de dados.

### Database
-   **Supabase (PostgreSQL):** Banco relacional robusto hospedado na nuvem.

### Frontend (Visualização)
-   **Next.js 14 (React):** Framework para renderização otimizada e App Router.
-   **Tailwind CSS:** Estilização moderna e responsiva.
-   **Recharts:** Biblioteca de gráficos composta para visualização de dados.
-   **Axios:** Integração Cliente-Servidor.

---

## 🚀 Funcionalidades Principais

-   **Upload & ETL de Dados:** Processamento de arquivos `.csv` com validação automática de dados no backend.
-   **Cálculo Automático de KPIs:**
    -   Faturamento Bruto.
    -   Lucro Líquido (Venda - Custo).
    -   Margem de Lucro (%).
-   **Análise Temporal:** Gráfico de área identificando horários de maior volume de vendas.
-   **Segmentação:** Gráfico de pizza interativo para distribuição de vendas por categoria.

---

## ⚙️ Como Executar o Projeto Localmente

### Pré-requisitos
-   Python 3.10+
-   Node.js 18+
-   Conta no Supabase (ou banco PostgreSQL local)

### 1. Configuração do Backend
```bash
cd backend
python -m venv venv
# Ativar venv:
# Windows: venv\Scripts\activate
# Linux/Mac: source venv/bin/activate

pip install -r requirements.txt


Configuração do Banco (.env):
Crie um arquivo .env dentro da pasta backend com sua string de conexão:

Snippet de código


DATABASE_URL=postgresql://usuario:senha@host:porta/database


(Nota: Se sua senha tiver caracteres especiais, certifique-se de codificá-los para URL).
###Rodar a API:

```bash
uvicorn main:app --reload



A API estará disponível em http://127.0.0.1:8000.
###2. Configuração do Frontend
Em um novo terminal:

```bash
cd frontend
npm install
npm run dev


O Dashboard abrirá em http://localhost:3000.
📈 Usabilidade na Empresa (Cenário de Uso)
O Gerente acessa o sistema ao final do expediente.
Realiza o Upload da planilha de vendas do dia exportada do caixa.
O sistema processa milhares de linhas em segundos.
Decisão: O gerente observa no gráfico que as vendas explodem entre 18h e 20h, mas caem drasticamente às 21h.
Ação: Ele ajusta a escala da equipe, colocando mais atendentes no início da noite e reduzindo custos no final.
###🔮 Melhorias Futuras
[ ] Implementação de Login/Auth com NextAuth.
[ ] Geração de relatórios em PDF.
[ ] Integração com IA (OpenAI) para "Insights em Texto" automáticos sobre os dados.
[ ] Filtros de data (Hoje, Últimos 7 dias, Mês).
###👨‍💻 Autor
Desenvolvido por [Seu Nome]
LinkedIn
GitHub
