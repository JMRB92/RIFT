import os, http.server, webbrowser, threading
os.chdir(os.path.dirname(os.path.abspath(__file__)))
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
url=f'http://127.0.0.1:{server.server_port}/'
print('RIFT:',url,flush=True)
threading.Timer(.5,lambda:webbrowser.open(url)).start()
server.serve_forever()
