"""Build a public run summary from this run's reports and GitHub job outcomes."""
import base64
import html
import io
import json
import os
import re
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from xml.etree import ElementTree

reports = Path(".reports")


def read(path):
    return json.loads((reports / path).read_text())


def counts(name):
    if name == "cypress":
        page = (reports / name / "index.html").read_text()
        raw = re.search(r'data-raw="([^"]+)"', page)[1]
        stats = json.loads(html.unescape(raw))["stats"]
        return {"passed": stats["passes"], "total": stats["tests"]}
    if name == "playwright":
        page = (reports / name / "index.html").read_text()
        raw = re.search(r'id="playwrightReportBase64">data:application/zip;base64,([^<]+)', page)[1]
        with zipfile.ZipFile(io.BytesIO(base64.b64decode(raw))) as archive:
            stats = json.loads(archive.read("report.json"))["stats"]
        return {"expected": stats["expected"], "total": stats["total"], "flaky": stats["flaky"], "skipped": stats["skipped"]}
    if name == "selenium":
        stats = read("selenium/widgets/summary.json")["statistic"]
        return {"passed": stats["passed"], "total": stats["total"]}
    stats = read("jmeter/statistics.json")["Total"]
    return {"requests": stats["sampleCount"], "errors": stats["errorCount"], "medianMs": stats["medianResTime"]}


def coverage(name):
    if name == "backend":
        counter = ElementTree.parse(reports / name / "jacoco.xml").find("./counter[@type='LINE']")
        covered = int(counter.attrib["covered"])
        return {"covered": covered, "total": covered + int(counter.attrib["missed"])}
    lines = read("frontend/coverage-summary.json")["total"]["lines"]
    return {key: lines[key] for key in ("covered", "total")}


jobs = json.loads(os.environ["JOB_RESULTS"])
summary = {"run": int(os.environ["GITHUB_RUN_ID"]), "attempt": int(os.environ["GITHUB_RUN_ATTEMPT"]),
           "branch": os.environ["GITHUB_REF_NAME"], "commit": os.environ["GITHUB_SHA"],
           "date": datetime.now(timezone.utc).isoformat(), "suites": {}}
for name in ("backend", "frontend", "cypress", "playwright", "selenium", "jmeter"):
    job = jobs[name + "-unit" if name in ("backend", "frontend") else name]
    entry = {"status": job["result"], "report": (reports / name / "index.html").is_file()}
    if entry["report"]:
        entry.update(coverage(name) if name in ("backend", "frontend") else counts(name))
    summary["suites"][name] = entry
(reports / "quality.json").write_text(json.dumps(summary, indent=2))
