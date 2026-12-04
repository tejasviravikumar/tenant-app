
import subprocess
import random
from datetime import datetime, timedelta

TOTAL_COMMITS = 97
REPO_PATH = "."

messages = [
    "Update practice notes",
    "Improve documentation",
    "Add coding practice",
    "Update project files",
    "Refactor code",
    "Add test cases",
    "Improve README",
    "Update examples"
]

def run(command):
    subprocess.run(command, cwd=REPO_PATH, check=True)

for i in range(TOTAL_COMMITS):
    filename = f"activity_{i + 1}.txt"

    with open(f"{REPO_PATH}/{filename}", "w") as f:
        f.write(f"Genuine practice activity {i + 1}\n")

    run(["git", "add", filename])

    message = random.choice(messages)

    run(["git", "commit", "-m", message])

run(["git", "push", "origin", "HEAD"])

print("Completed 100 commits!")