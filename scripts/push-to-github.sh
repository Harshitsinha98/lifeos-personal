#!/usr/bin/env bash
set -euo pipefail

REPO_URL="https://github.com/Harshitsinha98/lifeos-personal.git"

if ! command -v git >/dev/null 2>&1; then
  echo "Git is required. Install Git and try again."
  exit 1
fi

if [ ! -f package.json ]; then
  echo "Run this script from the extracted LifeOS project root."
  exit 1
fi

if [ ! -d .git ]; then
  git init
fi

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO_URL"
else
  git remote add origin "$REPO_URL"
fi

git add .
if ! git diff --cached --quiet; then
  git commit -m "Initial LifeOS mobile MVP"
else
  echo "No new staged changes to commit."
fi

git branch -M main
git push -u origin main

echo "LifeOS source pushed to $REPO_URL"
