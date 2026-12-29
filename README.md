# kidd0ias's public stuffs

A public archive / file-sharing repo built on **GitHub Releases**.

Everything here is distributed as Release assets. Files larger than 2 GiB are
split into `.7z` volumes — join them with 7-Zip.

> **Heads-up:** This is a personal archive, not a CDN. Downloads are
> human-scale. Don't hammer it with scripts.

---

## What's inside

All files live in the **[Releases](../../releases)** tab.
Each release is one archive "folder".

---

## How to download

1. Open the **Releases** tab.
2. Pick a release.
3. Download the asset(s) you want.

### Split files

If a file is split (e.g. `foo-part1.7z`, `foo-part2.7z`):

- Download **all** parts into the **same folder**.
- Extract `foo-part1.7z` with 7-Zip — it joins the parts automatically.
- Verify with `SHA256SUMS.txt` if provided.

---

## Verifying downloads

Each release may include a `SHA256SUMS.txt`. Check it with:

    sha256sum -c SHA256SUMS.txt

---

## Rules / notes

- Only content I have the right to share is uploaded here.
- No NSFW, gore, or copyrighted material.
- This repo is a **mirror**, not a backup. Don't rely on it as your only copy.

---

## Website

A small static site lives in [`site/`](site/) and lists available releases
automatically from the GitHub API.
