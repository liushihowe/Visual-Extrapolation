"""双栈 loopback 静态文件预览服务器.

python3 -m http.server 只支持 IPv4; 端口转发工具 (VS Code / ssh) 解析 localhost
时常优先 IPv6 ::1, 单绑 127.0.0.1 会转发失败. 这里同时监听两个 loopback.

用法: python3 build/serve.py [port]   (默认 8123)
"""

import socket
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class HTTPServerV6(ThreadingHTTPServer):
    address_family = socket.AF_INET6


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8123
    servers = [
        ThreadingHTTPServer(("127.0.0.1", port), SimpleHTTPRequestHandler),
        HTTPServerV6(("::1", port), SimpleHTTPRequestHandler),
    ]
    for server in servers:
        threading.Thread(target=server.serve_forever, daemon=True).start()
    print(f"serving on http://localhost:{port} (127.0.0.1 + ::1)", flush=True)
    threading.Event().wait()


if __name__ == "__main__":
    main()
