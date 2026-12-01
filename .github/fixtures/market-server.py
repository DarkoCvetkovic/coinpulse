import json
from http.server import BaseHTTPRequestHandler, HTTPServer

class MarketFixture(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path.split('?')[0] != '/public-api/v3/cryptocurrency/listings/latest':
            return self.send_error(404)
        coins = [('Bitcoin', 'BTC', 64000), ('Ethereum', 'ETH', 3500)]
        data = [{'name': name, 'symbol': symbol, 'quote': [{
            'symbol': 'USD', 'price': price, 'percent_change_24h': 2.5,
            'last_updated': '2026-01-01T00:00:00Z'
        }]} for name, symbol, price in coins]
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps({'data': data}).encode())

HTTPServer(('127.0.0.1', 18181), MarketFixture).serve_forever()
