"""Replay a recorded classification experiment offline. Python 3.10+."""

import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FIELDS = ("service", "assets", "deadline", "budget")
OPTIONS = {
    "service": ("motion", "landing", "bilingual", "integration", "support", "unclear"),
    "assets": ("ready", "missing", "conflict", "unspecified"),
    "deadline": ("set", "conflict", "unspecified"),
    "budget": ("set", "conflict", "unspecified"),
}
PATTERNS = {
    "service": [
        ("motion", r"3d"),
        ("landing", r"лендинг|landing page"),
        ("bilingual", r"двух языках|bilingual"),
        ("integration", r"crm"),
        ("support", r"почин|fix"),
    ],
    "assets": [
        ("missing", r"нет|have no|need translations"),
        ("ready", r"CAD|фото|модель предоставим|переводы|photos"),
    ],
    "deadline": [("set", r"до \d+ \w+|к \d+ \w+|by [a-z]+( \d+)?|\d+ may")],
    "budget": [("set", r"\d[\d ]*(?:тыс|руб)|(?:eur|usd) \d+")],
}


def baseline(text, field):
    for code, pattern in PATTERNS[field]:
        if re.search(pattern, text, re.I):
            return code
    return OPTIONS[field][-1]


def read(folder, file):
    return json.loads((folder / file).read_text(encoding="utf-8-sig"))


def evaluate(inputs, expected, trial):
    if not inputs or not all(isinstance(a, list) for a in (inputs, expected, trial)):
        raise ValueError("Expected three arrays of records")
    correct = {"rules": Counter(), "model": Counter()}
    complete = Counter()
    mistakes, invalid = [], []
    citations = 0
    for i, (case, gold, row) in enumerate(zip(inputs, expected, trial, strict=True), 1):
        if not case["id"] == gold["id"] == row["id"] == i:
            raise ValueError(f"Unexpected record order at row {i}")
        if set(row) != {"id", *FIELDS} or len(gold["labels"]) != len(FIELDS):
            raise ValueError(f"Invalid columns at row {i}")
        failed = set()
        for field, truth in zip(FIELDS, gold["labels"], strict=True):
            pair = row[field]
            if not isinstance(pair, list) or len(pair) != 2:
                raise ValueError(f"Expected a label and evidence at {i}/{field}")
            code, quote = pair
            if (code not in OPTIONS[field] or truth not in OPTIONS[field]
                    or not isinstance(quote, str)):
                raise ValueError(f"Invalid field at {i}/{field}")
            if code in ("unclear", "unspecified"):
                if quote:
                    invalid.append([i, field])
            else:
                citations += 1
                if not quote.strip() or quote not in case["text"]:
                    invalid.append([i, field])
            for method, guess in (("rules", baseline(case["text"], field)), ("model", code)):
                if guess == truth:
                    correct[method][field] += 1
                else:
                    failed.add(method)
                    mistakes.append([i, method, field, truth, guess])
        for method in correct:
            if method not in failed:
                complete[method] += 1
    return {
        "cases": len(inputs),
        "fields": len(inputs) * len(FIELDS),
        "correct": correct,
        "totals": {k: v.total() for k, v in correct.items()},
        "fully_matching_labels": complete,
        "errors_id_method_field_expected_actual": mistakes,
        "quotes_required": citations,
        "invalid_quotes": invalid,
    }


def replay(name):
    folder = ROOT / name
    return evaluate(*(read(folder, f"{key}.json") for key in ("inputs", "expected", "trial")))


if __name__ == "__main__":
    print(json.dumps({name: replay(name) for name in ("base", "challenge")}, indent=2))
