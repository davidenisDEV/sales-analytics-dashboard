import urllib.parse

# 1. DIGITE SUA SENHA REAL AQUI ENTRE AS ASPAS
senha_real = "Dinosalro77$$" 

# 2. Codifica a senha para URL (ex: @ vira %40)
senha_codificada = urllib.parse.quote_plus(senha_real)

# 3. Monta o link correto
link_correto = f"DATABASE_URL=postgresql://postgres.qkxglgwlkfwkrwerypld:{senha_codificada}@aws-0-us-west-2.pooler.supabase.com:6543/postgres"

print("\n--- COPIE A LINHA ABAIXO E COLE NO SEU ARQUIVO .ENV ---")
print(link_correto)
print("-------------------------------------------------------")