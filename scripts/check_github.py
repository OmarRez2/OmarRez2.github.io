"""Check the public GitHub profile and every public repository for team numbers and headcounts.

Covers the bio, names, descriptions, topics and READMEs, and that each homepage link opens.
It needs the internet, so run it before and after a release: npm run check:github
"""
from concurrent.futures import ThreadPoolExecutor
import json
import sys
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from check_content import violations


USER = "OmarRez2"


def fetch(url):
    with urlopen(Request(url, headers={"User-Agent": "content-check"}), timeout=30) as response:
        return response.read().decode("utf-8", "replace")


def check(repo):
    problems = []
    try:
        readme = fetch(f"https://raw.githubusercontent.com/{USER}/{repo['name']}/{repo['default_branch']}/README.md")
    except HTTPError as error:
        readme = ""
        problems.append(f"{repo['name']}: README cannot be read ({error.code})")
    about = ". ".join([repo["name"], repo["description"] or "", *repo["topics"]])
    for part, text in (("about", about), ("README", readme)):
        problems += [f"{repo['name']} ({part}): {phrase!r}" for phrase in violations(text)]
    if repo["homepage"]:
        try:
            fetch(repo["homepage"])
        except OSError as error:
            problems.append(f"{repo['name']}: homepage does not open: {error}")
    return problems


def main():
    profile = json.loads(fetch(f"https://api.github.com/users/{USER}"))
    repos = json.loads(fetch(f"https://api.github.com/users/{USER}/repos?per_page=100"))
    about = ". ".join(profile[key] or "" for key in ("name", "bio", "company", "location"))
    problems = [f"profile: {phrase!r}" for phrase in violations(about)]
    with ThreadPoolExecutor(6) as pool:
        for found in pool.map(check, repos):
            problems += found
    print("\n".join(problems) or f"GitHub check passed for the profile and {len(repos)} public repositories.")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
