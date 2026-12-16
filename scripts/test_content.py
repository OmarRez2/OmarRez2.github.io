"""Regression tests for public text, metadata, published CV and artifact checks."""
import io
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

import pymupdf

from check_content import check, violations


class TeamAttributionTests(unittest.TestCase):
    def test_block_number_or_size(self):
        for phrase in (
            "Team 6", "TEAM #06", "Team No. 7", "Team Six", "Team-6",
            "Team of 6", "team of six people", "6-person team",
            "six‑member DEPI graduation team", "six-person graduation project team",
            "A team consisting of six members", "team size: 6", "Team size = six",
            "The team has six members", "Led six people", "six teammates",
            "6 members", "team VI", "6th team", "Team number is 6",
            "Group of six people", "a team of exactly 6 analysts",
            "6 team members", "the six of us", "الفريق رقم ٦", "فريق من ستة أعضاء",
        ):
            with self.subTest(phrase=phrase):
                self.assertTrue(violations(phrase))

    def test_keep_roles_and_unrelated_numbers(self):
        for phrase in (
            "Our team", "My team", "Collaborative graduation project",
            "DEPI Team Lead", "I led our DEPI graduation team.",
            "I integrated the warehouse with the report supplied by Ahmed.",
            "Six case studies", "Our team validated six fact tables.",
            "Led the DEPI graduation team from 16 source files to a SQL Server warehouse.",
            "Team project", "The team has 6 reports", "I taught 100 learners.",
            "Our team of analysts ran 213 checks.", "The team worked for six months.",
        ):
            with self.subTest(phrase=phrase):
                self.assertEqual(violations(phrase), [])

    def assert_status(self, path, expected):
        with redirect_stderr(io.StringIO()) as errors, redirect_stdout(io.StringIO()):
            self.assertEqual(check([path]), expected, errors.getvalue())
            if expected:
                self.assertIn(path.name, errors.getvalue())

    def test_rendered_html_and_metadata(self):
        with TemporaryDirectory() as folder:
            page = Path(folder) / "index.html"
            for markup in (
                "<p>Team <strong>of</strong> 6</p>",
                '<meta name="description" content="Team&nbsp;6">',
                '<img alt="six&#8209;member team">',
                '<script type="application/ld+json">{"name":"Team #6"}</script>',
            ):
                page.write_text(markup, encoding="utf-8")
                self.assert_status(page, 1)
            page.write_text("<button>Solo projects 5</button><button>Team project 1</button>")
            self.assert_status(page, 0)

    def test_cv_including_later_pages_and_metadata(self):
        with TemporaryDirectory() as folder:
            for i, (title, wording, status) in enumerate([
                ("CV", "Team of six", 1), ("Team 6", "Team lead", 1),
                ("CV", "I led our team", 0), ("CV", "", 1),
            ]):
                path = Path(folder) / f"cv-{i}.pdf"
                with pymupdf.open() as pdf:
                    pdf.set_metadata({"title": title})
                    pdf.new_page().insert_text((40, 40), "Projects")
                    pdf.new_page().insert_text((40, 40), wording)
                    pdf.save(path)
                self.assert_status(path, status)


if __name__ == "__main__":
    unittest.main()
