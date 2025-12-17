import subprocess
import sys
import os
import webbrowser
import time

# Obter o diretório do script
if getattr(sys, 'frozen', False):
    app_dir = os.path.dirname(sys.executable)
else:
    app_dir = os.path.dirname(os.path.abspath(__file__))

os.chdir(app_dir)

print("🤖 Iniciando Bob Agent...")
print(f"📁 Diretório: {app_dir}")

try:
    # Iniciar servidor Node.js
    server_process = subprocess.Popen(
        ['node', 'index.js'],
        cwd=app_dir,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True
    )
    
    print("✅ Servidor Node.js iniciado")
    
    # Aguardar servidor iniciar
    time.sleep(3)
    
    # Abrir navegador
    webbrowser.open('http://localhost:3001')
    print("🌐 Navegador aberto em http://localhost:3001")
    print("\nPressione Ctrl+C para encerrar...")
    
    # Manter rodando
    server_process.wait()
    
except FileNotFoundError:
    print("❌ Erro: Node.js não encontrado!")
    print("Instale Node.js em: https://nodejs.org/")
    sys.exit(1)
except Exception as e:
    print(f"❌ Erro: {e}")
    sys.exit(1)