#!/usr/bin/env python3
"""Redirect-chain measurement against a LOCAL `next start` (never touches production).
usage: measure-backlink-chains-local.py BASE out.csv   e.g. http://localhost:4011 reports/x.csv
Each legacy path (scripts/backlink-legacy-urls.txt) x {apex, www Host} x {as listed, other trailing-slash form}. Absolute Location headers are re-pointed at BASE so hops are followed locally.
Columns: legacy_path, request, first_status, hops (redirects until a non-3xx), final_status, final_path, statuses (the whole chain).
http->https is a Vercel edge redirect, not code: not visible here."""
import csv, sys, http.client, urllib.parse, pathlib
base = urllib.parse.urlparse(sys.argv[1]); out = sys.argv[2]
paths = [l.strip() for l in (pathlib.Path(__file__).parent / "backlink-legacy-urls.txt").read_text().splitlines() if l.strip()]
def get(host, path):
    c = http.client.HTTPConnection(base.hostname, base.port, timeout=40); c.request("GET", path, headers={"Host": host, "User-Agent": "chain-check"}); r = c.getresponse(); r.read(); loc = r.getheader("location"); st = r.status; c.close(); return st, loc
rows = []
for p in paths:
    alt = p[:-1] if p.endswith("/") else p + "/"
    for host in ("vansales.com", "www.vansales.com"):
        for path in (p, alt):
            h, cur, chain = host, path, []
            for _ in range(10):
                st, loc = get(h, cur); chain.append(st)
                if st in (301, 302, 307, 308) and loc:
                    u = urllib.parse.urlparse(loc); h = u.netloc or h; cur = (u.path or "/") + (("?" + u.query) if u.query else "")
                else: break
            rows.append([p, f"{host}{path}", chain[0], len(chain) - 1, chain[-1], cur, ">".join(map(str, chain))])
with open(out, "w", newline="") as f:
    w = csv.writer(f); w.writerow(["legacy_path", "request", "first_status", "hops", "final_status", "final_path", "chain"]); w.writerows(rows)
