"""Build eval/ai_eval.html = the product page + the AI reading test panel. Run: python3 -I eval/build_eval.py"""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
page = (root / "index.html").read_text()
cases = json.loads((root / "eval/ai_eval_cases.json").read_text())
js = (root / "eval/ai_eval.js").read_text()
data = json.dumps(cases, ensure_ascii=False).replace("<", "\\u003c")
page = page.replace("<title>STEEZE Ski &amp; Snowboard Planner</title>", "<title>STEEZE AI Reading Test</title>", 1)
out = page.rstrip() + f"\n<script>window.__EVAL_CASES = {data};</script>\n<script>\n{js}\n</script>\n"
(root / "eval/ai_eval.html").write_text(out)
print("wrote eval/ai_eval.html", len(out))
