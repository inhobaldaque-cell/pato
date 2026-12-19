"""Arranca a pré-visualização local do site PATO."""

import errno
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread


def abrir_navegador(url):
    try:
        if webbrowser.open(url, new=2):
            return
    except (OSError, webbrowser.Error):
        pass

    print(f"Abre este endereço no navegador: {url}", flush=True)


def main():
    pasta_site = Path(__file__).resolve().parent / "v2"
    if not (pasta_site / "index.html").is_file():
        raise SystemExit(f"Não foi possível encontrar a página inicial em {pasta_site}.")

    tratar_pedido = partial(SimpleHTTPRequestHandler, directory=str(pasta_site))
    endereco = "127.0.0.1"
    try:
        servidor = ThreadingHTTPServer((endereco, 4175), tratar_pedido)
    except OSError as erro:
        if erro.errno != errno.EADDRINUSE:
            raise
        servidor = ThreadingHTTPServer((endereco, 0), tratar_pedido)

    with servidor:
        url = f"http://{endereco}:{servidor.server_port}/"
        print(f"Site PATO disponível em {url}", flush=True)
        print("Carrega em Ctrl+C para parar o servidor.", flush=True)
        Thread(target=abrir_navegador, args=(url,), daemon=True).start()
        try:
            servidor.serve_forever()
        except KeyboardInterrupt:
            print("\nServidor parado.")


if __name__ == "__main__":
    main()
