"""Regression tests for public text, metadata, published CV and artifact checks."""
import io
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

import pymupdf

from check_content import check, picture_violations, violations


class TeamAttributionTests(unittest.TestCase):
    def test_block_number_or_size(self):
        for phrase in (
            "Team 9", "TEAM #09", "Team No. 7", "Team Nine", "Team-9",
            "Team of 9", "team of nine people", "9-person team",
            "nine‑member DEPI graduation team", "nine-person graduation project team",
            "A team consisting of nine members", "team size: 9", "Team size = nine",
            "The team has nine members", "Led nine people", "nine teammates",
            "9 members", "team IX", "9th team", "Team number is 9",
            "Group of nine people", "a team of exactly 9 analysts",
            "9 team members", "the nine of us", "الفريق رقم ٩", "فريق من تسعة أعضاء",
        ):
            with self.subTest(phrase=phrase):
                self.assertTrue(violations(phrase))

    def test_block_headcount_without_the_word_team(self):
        for phrase in (
            "Nine graduates", "Nine people, one instrument", "nine data professionals",
            "nine workstream leads", "a nine-person project", "built by 9 engineers",
            "twelve colleagues", "تسعة خريجين", "٩ أشخاص", "تِسعة أشخاص",
            "الأعضاء التسعة", "أعضاء الفريق التسعة", "قادة مسارات العمل التسعة",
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
            "168 students, 26 sessions", "more than 100 learners", "366 customers",
            "In 2015 the West leads on sales.", "Power BI Developer and Data Analyst",
            "03_Team_Roles_and_Responsibilities.docx", "Seven presets", "فريقنا", "مشروع تخرج مع فريقنا", "راجعنا 41 شهرًا",
        ):
            with self.subTest(phrase=phrase):
                self.assertEqual(violations(phrase), [])

    def assert_status(self, path, expected):
        with redirect_stderr(io.StringIO()) as errors, redirect_stdout(io.StringIO()):
            self.assertEqual(check([path]), expected, errors.getvalue())
            if expected:
                self.assertIn(path.name, errors.getvalue())

    def test_text_read_from_pictures(self):
        for lines in (["Operator", "Nine-member team"], ["Team 9"], ["our team of", "nine"]):
            with self.subTest(lines=lines):
                self.assertTrue(picture_violations(lines))
        for lines in (
            ["05 Team members and responsibilities"], ["DEPI graduation project team", "13"],
            ["2", "Professional Data Analyst"], ["Project team", "Operator"],
        ):
            with self.subTest(lines=lines):
                self.assertEqual(picture_violations(lines), [])

    def test_rendered_html_and_metadata(self):
        with TemporaryDirectory() as folder:
            page = Path(folder) / "index.html"
            for markup in (
                "<p>Team <strong>of</strong> 9</p>",
                '<meta name="description" content="Team&nbsp;9">',
                '<img alt="nine&#8209;member team">',
                '<script type="application/ld+json">{"name":"Team #9"}</script>',
            ):
                page.write_text(markup, encoding="utf-8")
                self.assert_status(page, 1)
            page.write_text("<button>Solo projects 5</button><button>Team project 1</button>")
            self.assert_status(page, 0)

    def test_cv_including_later_pages_and_metadata(self):
        with TemporaryDirectory() as folder:
            for i, (title, wording, status) in enumerate([
                ("CV", "Team of nine", 1), ("Team 9", "Team lead", 1),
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
