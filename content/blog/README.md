# Writing a blog post

Add a Markdown file to this folder and push it to `main`. It is online at
`https://nextron-labs.github.io/blog/<file-name>/` a few minutes later.

The file name becomes the address: `faster-yara-scans.md` → `/blog/faster-yara-scans/`.
Use lowercase letters, digits and hyphens.

```markdown
---
title: "Faster YARA scans"
date: 2026-12-15
summary: "One or two sentences for the overview page, link previews and the RSS feed."
author: "Jane Doe"
tags: [yara, performance]
titleImage: /images/blog/faster-yara-scans.png
draft: true
---

Text in Markdown, starting with `##` for headings.

![What the picture shows](/images/blog/scan-times.png)
```

| Field        | Needed | Notes                                                                          |
| ------------ | ------ | ------------------------------------------------------------------------------ |
| `title`      | yes    | Can be left out if the text starts with a `# Title` line                       |
| `date`       | yes    | `YYYY-MM-DD`; newest posts come first. A future date does not delay publishing |
| `summary`    | no     | Recommended                                                                    |
| `author`     | no     | Shown next to the date                                                         |
| `tags`       | no     | A list                                                                         |
| `titleImage` | no     | Shown on the overview page, at the top of the post and in link previews        |
| `draft`      | no     | `true` keeps the post off the website. This repository is public, so the file itself can still be read on GitHub |

- **Images** go in `public/images/blog/` and are linked as `/images/blog/...`. They are resized automatically.
- **Markdown** works as on GitHub: tables, task lists, footnotes and code blocks. Code is highlighted if you name
  the language (`yaml`, `bash`, `python`, `go`, …). There is no highlighting for YARA. HTML tags are not rendered.
- **Preview** with `pnpm dev`, then open http://localhost:3000/blog/. Drafts are visible there.
- **Mistakes** such as a missing date or image stop the build with a message naming the file. The website then stays
  as it was until that is fixed.
- This README and files starting with `_` are ignored.
