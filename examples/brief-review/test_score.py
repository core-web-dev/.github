"""Run with python -m unittest -v in this folder."""

import unittest

from score import ROOT, evaluate, read, replay


class ReplayTests(unittest.TestCase):
    def setUp(self):
        self.payload = [read(ROOT / "base", key + ".json")
                        for key in ("inputs", "expected", "trial")]

    def test_published_results(self):
        for name, count, rules in [("base", 20, 68), ("challenge", 12, 15)]:
            with self.subTest(name=name):
                report = replay(name)
                self.assertEqual(report["cases"], count)
                self.assertEqual(report["totals"], {"rules": rules, "model": count * 4})
                self.assertEqual(report["invalid_quotes"], [])

    def test_unknown_label(self):
        self.payload[2][0]["service"][0] = "approved"
        with self.assertRaises(ValueError):
            evaluate(*self.payload)

    def test_extra_field(self):
        self.payload[2][0]["send"] = True
        with self.assertRaises(ValueError):
            evaluate(*self.payload)

    def test_order(self):
        self.payload[2].reverse()
        with self.assertRaises(ValueError):
            evaluate(*self.payload)

    def test_missing_row(self):
        self.payload[2].pop()
        with self.assertRaises(ValueError):
            evaluate(*self.payload)

    def test_made_up_quote(self):
        self.payload[2][0]["budget"][1] = "imaginary budget"
        result = evaluate(*self.payload)
        self.assertIn([1, "budget"], result["invalid_quotes"])

    def test_error_counts(self):
        self.payload[2][0]["service"] = ["unclear", ""]
        result = evaluate(*self.payload)
        self.assertEqual(result["totals"]["model"], 79)
        self.assertEqual(result["fully_matching_labels"]["model"], 19)

    def test_quote_does_not_prove_meaning(self):
        self.payload[2][0]["service"][1] = "CAD"
        self.assertEqual(evaluate(*self.payload)["invalid_quotes"], [])
