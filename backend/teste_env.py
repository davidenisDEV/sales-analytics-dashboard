import os
from pathlib import Path
from dotenv import load_dotenv

# 1. Descobrir onde este script está rodando
caminho_script = Path(__file__).parent
arquivo_env = caminho_script / '.env'

print(f"--- DIAGNÓSTICO ---")
print(f"1. Pasta do script: {caminho_script}")
print(f"2. Procurando arquivo em: {arquivo_env}")

# 2. Verificar se o arquivo existe fisicamente
if arquivo_env.exists():
    print("3. O arquivo .env FOI ENCONTRADO fisicamente!")
    
    # Tenta ler o conteúdo cru para ver se tem algo estranho
    with open(arquivo_env, 'r') as f:
        conteudo = f.read()
        print(f"4. Conteúdo do arquivo (primeiros 20 chars): {conteudo[:20]}...")
else:
    print("3. ERRO: O arquivo .env NÃO ESTÁ na pasta. Veja o que tem aqui:")
    for arquivo in os.listdir(caminho_script):
        print(f" - {arquivo}")

# 3. Testar o load_dotenv
load_dotenv(dotenv_path=arquivo_env)
url = os.getenv("DATABASE_URL")

if url:
    print(f"5. SUCESSO: Variável carregada! Valor começa com: {url[:15]}...")
else:
    print("5. FALHA: O arquivo existe, mas o Python não leu a variável DATABASE_URL.")