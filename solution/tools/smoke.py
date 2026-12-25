#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""参考成品实跑冒烟：起本地静态服务 → headless Chromium 打开 → 断言 DOM → 截图。

用法: python3 tools/smoke.py            (从 solution/ 目录跑，端口自动挑空闲)
输出: 末行 RESULT: PASS|FAIL；截图落 evidence/render.png
"""
import functools
import http.server
import json
import socket
import socketserver
import sys
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent  # 10714/
SOL = ROOT / "solution"
EV = ROOT / "evidence"
EV.mkdir(exist_ok=True)


def free_port():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    p = s.getsockname()[1]
    s.close()
    return p


def main():
    port = free_port()
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(("127.0.0.1", port), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    out = {"port": port}
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            exe = Path.home() / ".cache/ms-playwright/chromium-1260/chrome-linux64/chrome"
            b = pw.chromium.launch(executable_path=str(exe), args=["--no-sandbox"])
            pg = b.new_page(viewport={"width": 1280, "height": 900})
            errs = []
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.goto(f"http://127.0.0.1:{port}/solution/index.html")
            pg.wait_for_selector(".kpi", timeout=15000)
            out["kpi_first"] = pg.inner_text(".kpi .v")
            out["kpi_all"] = [e.inner_text() for e in pg.query_selector_all(".kpi .v")]
            out["table_rows"] = len(pg.query_selector_all("table tbody tr"))
            out["alerts_initial"] = len(pg.query_selector_all(".alerts li"))
            out["svg_count"] = len(pg.query_selector_all("svg.chart"))
            pg.screenshot(path=str(EV / "render.png"), full_page=True)
            pg.click('button[data-days="7"]')
            pg.wait_for_timeout(400)
            out["count_label_7d"] = pg.inner_text("#countLabel")
            out["alerts_after_slider"] = None
            pg.eval_on_selector("#burst", "el => { el.value = 4; el.dispatchEvent(new Event('input')); }")
            pg.wait_for_timeout(400)
            out["alerts_4"] = len(pg.query_selector_all(".alerts li"))
            out["badges_4"] = pg.eval_on_selector_all("table tbody .badge", "els => els.map(e => e.textContent)")
            pg.select_option("#platform", "微博")
            pg.wait_for_timeout(400)
            out["count_label_wb"] = pg.inner_text("#countLabel")
            pg.screenshot(path=str(EV / "render_7d_wb.png"), full_page=True)
            out["js_errors"] = errs
            b.close()
    finally:
        srv.shutdown()

    fails = []
    if out.get("kpi_first") != "3,000": fails.append("kpi_first")
    if out.get("table_rows") != 6: fails.append("table_rows")
    if out.get("alerts_initial") != 3: fails.append("alerts_initial")
    if (out.get("svg_count") or 0) < 3: fails.append("svg_count")
    if out.get("count_label_7d") != "筛选后 779 条": fails.append("count_label_7d")
    if out.get("alerts_4") != 1: fails.append("alerts_4")
    if out.get("count_label_wb", "").find("条") < 0: fails.append("count_label_wb")
    if out.get("js_errors"): fails.append("js_errors")
    out["fails"] = fails
    out["result"] = "PASS" if not fails else "FAIL"
    (EV / "smoke.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("RESULT:", out["result"])
    sys.exit(0 if not fails else 1)


if __name__ == "__main__":
    main()
