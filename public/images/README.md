# /images/

Drop your photos here (jpg, png, webp). Then either:

**Option A — Manifest (recommended, works in production):**
Create `public/images/manifest.json` listing the filenames:

```json
["1.jpg", "2.jpg", "us-in-paris.webp", "..."]
```

The site auto-loads every file in the manifest into all galleries.

**Option B — No manifest:**
The site will attempt to auto-probe common filenames
(`1.jpg`..`500.jpg`, `photo-1.jpg`..`photo-500.jpg`, etc.).
Any that 404 are silently skipped.

Until you add photos, the site shows beautifully-lit gradient placeholders
so nothing looks broken.
