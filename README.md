# Claude Code skills

[![Claude Code ready](https://img.shields.io/badge/Claude%20Code-ready-F0B43C?labelColor=1A2233)](#claude-code-ready)

Free, practical [Claude Code](https://docs.claude.com/en/docs/claude-code) skills for jobs that come up again and again: Shopify app work, code review, prompts and evals, marketing copy, SEO and studying.

Each skill is a folder with a `SKILL.md`. Claude Code reads only the short description until the skill is needed, so installing many skills costs almost nothing in context.

Browse them with examples on [sonuyadav.in/skills](https://sonuyadav.in/skills/).

## Install

### As plugins (recommended)

Inside Claude Code, add the marketplace once, then install the groups you want:

```
/plugin marketplace add sonuyadav51/claude-code-skills
/plugin install shopify-dev-skills@sonuyadav
```

| Plugin | Skills | For |
|---|---|---|
| `shopify-dev-skills` | 4 | Shopify app developers |
| `dev-skills` | 3 | Software developers |
| `ai-engineering-skills` | 4 | AI engineers |
| `marketing-skills` | 5 | Marketers |
| `seo-skills` | 3 | SEO |
| `student-skills` | 3 | Students |

From a terminal: `claude plugin marketplace add sonuyadav51/claude-code-skills` then `claude plugin install seo-skills@sonuyadav`.

Skills cost almost nothing until they are used. Only each skill's short description is loaded, so a whole group adds about 170 to 360 tokens to a session. The full instructions load when the skill runs.

### Or copy single skills

```bash
git clone https://github.com/sonuyadav51/claude-code-skills.git

# For every project (your user folder)
cp -r claude-code-skills/skills/seo/seo-page-audit ~/.claude/skills/

# Or for one project only
cp -r claude-code-skills/skills/seo/seo-page-audit your-project/.claude/skills/
```

### Use them

Ask for the job in plain words ("audit this page for SEO", "review this webhook handler") and Claude Code picks the right skill from its description.

## Skills

### Shopify developers

| Skill | Use it when |
|---|---|
| [`shopify-admin-graphql`](skills/shopify/shopify-admin-graphql/SKILL.md) | Use when the user is writing or reviewing Shopify Admin GraphQL queries or mutations, hits THROTTLED errors, needs to page through or export large data sets, or is upgrading the API version. |
| [`shopify-app-review-check`](skills/shopify/shopify-app-review-check/SKILL.md) | Use when the user wants to check a Shopify app codebase against App Store review requirements before submitting or resubmitting it, or asks "will this pass review?". |
| [`shopify-theme-feature`](skills/shopify/shopify-theme-feature/SKILL.md) | Use when the user wants to add something to a Shopify storefront (a widget, badge, banner, product section, chat button, size chart) from an app or for a merchant, or asks whether to edit theme Liquid or use a theme app extension. |
| [`shopify-webhook-handler`](skills/shopify/shopify-webhook-handler/SKILL.md) | Use when the user is building, debugging or reviewing a Shopify webhook endpoint, or asks why webhooks fail HMAC checks, arrive twice, arrive out of order or get removed. |

### Software developers

| Skill | Use it when |
|---|---|
| [`code-review-checklist`](skills/developers/code-review-checklist/SKILL.md) | Use when the user asks to review a diff, branch, pull request or set of changed files before merging. |
| [`release-notes`](skills/developers/release-notes/SKILL.md) | Use when the user asks for release notes, a changelog, a "what's new" summary or an update post from a git range, tag, branch or set of merged PRs. |
| [`safe-db-migration`](skills/developers/safe-db-migration/SKILL.md) | Use when the user is writing, planning or reviewing a database migration, especially on large or busy tables, renames, column type changes, data backfills or anything that drops data. |

### AI engineers

| Skill | Use it when |
|---|---|
| [`agent-eval-set`](skills/ai-engineering/agent-eval-set/SKILL.md) | Use when the user wants to test, benchmark or regression-check an AI agent, chatbot or RAG system and needs an evaluation set built from their real data (docs, product catalog, tickets, knowledge base). |
| [`model-swap-check`](skills/ai-engineering/model-swap-check/SKILL.md) | Use when the user is switching an AI feature, agent or chatbot to a different LLM and wants to know what will change before it reaches users. |
| [`claude-md-tuneup`](skills/ai-engineering/claude-md-tuneup/SKILL.md) | Use when the user asks to audit, trim, clean up or improve a CLAUDE.md file (project, nested folder or user-level ~/.claude/CLAUDE.md), or says Claude ignores their rules or that context fills up fast. |
| [`mcp-tool-design`](skills/ai-engineering/mcp-tool-design/SKILL.md) | Use when the user is designing, building or reviewing tools for an MCP server (or any LLM tool or function-calling API), for example "design the tools for my MCP server" or "review these tool definitions". |
| [`prompt-review`](skills/ai-engineering/prompt-review/SKILL.md) | Use when the user asks to review, improve, debug or tighten a system prompt, agent prompt or prompt template for an LLM app. |

### Marketers

| Skill | Use it when |
|---|---|
| [`content-repurposer`](skills/marketing/content-repurposer/SKILL.md) | Use when the user asks to turn one long piece of content (a blog post, article, video or podcast transcript, talk notes) into social posts, an X thread, a LinkedIn post, a newsletter blurb or hooks, while keeping every fact the same. |
| [`blog-illustration`](skills/marketing/blog-illustration/SKILL.md) | Use when the user wants a cover image, banner or hero illustration for a blog post or article, and it should show what the post is actually about. |
| [`product-video`](skills/marketing/product-video/SKILL.md) | Use when the user wants a video made in code: an intro video, a 30-second reel, an explainer, a how-to guide with a voice-over, or a launch teaser. Remotion motion graphics, a free local Kokoro voice-over, music, and a check of every scene before it is done. |
| [`customer-reply-drafts`](skills/marketing/customer-reply-drafts/SKILL.md) | Use when the user asks to draft replies to customer emails, support tickets, reviews, social comments or DMs, in the brand's tone, without sending anything and while flagging messages that need a human decision. |
| [`inbox-friendly-email`](skills/marketing/inbox-friendly-email/SKILL.md) | Use when the user asks to write a marketing, newsletter, product update, onboarding or other lifecycle email and wants it to read like a real person wrote it and land in the inbox rather than spam or promotions. |
| [`product-description-writer`](skills/marketing/product-description-writer/SKILL.md) | Use when the user asks to write, rewrite or improve e-commerce product descriptions, product page copy, or SEO titles and meta descriptions for products, starting from product data such as specs, materials, sizing or a supplier sheet. |

### Video

| Skill | Use it when |
|---|---|
| [`product-video`](skills/marketing/product-video/SKILL.md) | Use when you want a video made in code: an intro, a 30-second reel, an explainer, a how-to with a voice-over, a product ad or a launch teaser. It asks about the purpose, audience and platform, picks one of eight looks, and checks every scene before it is done. Installs with `marketing-skills`. See videos made with it on [YouTube](https://www.youtube.com/@Sonukyadav51). |

### SEO

| Skill | Use it when |
|---|---|
| [`schema-markup`](skills/seo/schema-markup/SKILL.md) | Use when the user asks to add, generate, fix or validate structured data (JSON-LD schema markup) for a page, such as Article, Product, FAQPage, Organization, BreadcrumbList, SoftwareApplication or LocalBusiness. |
| [`seo-article-brief`](skills/seo/seo-article-brief/SKILL.md) | Use when the user asks for an SEO content brief, article outline or writing plan for a target search query or keyword, before the article is written. |
| [`seo-page-audit`](skills/seo/seo-page-audit/SKILL.md) | Use when the user asks to audit, review or check the SEO of a single URL or a local HTML page or template, covering titles, headings, links, canonical, indexability, structured data, images, performance hints and search intent. |

### Students

| Skill | Use it when |
|---|---|
| [`project-explainer`](skills/students/project-explainer/SKILL.md) | Use when a student needs to understand a codebase, often their own final-year or team project, before a viva, demo, code review or job interview. |
| [`socratic-tutor`](skills/students/socratic-tutor/SKILL.md) | Use when a student wants to learn how to solve a problem rather than get the answer, for example "help me understand", "don't give me the answer", "tutor me", or homework and practice problems in coding or maths. |
| [`study-notes`](skills/students/study-notes/SKILL.md) | Use when the user shares lecture notes, a PDF chapter, slides or a transcript and asks for study notes, a summary, revision material or flashcards. |

## Claude Code ready

Want to add or improve a skill? Open the repo in Claude Code and ask in plain words: "add a skill that turns meeting notes into tickets", "review the seo-page-audit skill", "cut a release". Everything Claude needs is in the repo:

- `CLAUDE.md`: the commands, where things live and the rules every skill follows.
- Skills: `add-skill` (write and test a new skill) and `release` (versions, tag, notes).
- Agent: `skill-reviewer` checks a skill against the rules.
- Hooks: block dangerous commands and secret leaks, protect `.env` and lock files, and run `scripts/validate.py` after every edit.

## Contributing

Issues and pull requests are welcome: a fix, a better example, or a new skill. A good skill has a description that says when to use it, numbered steps with checks, an exact output format and one realistic example.

Before opening a pull request, run `python3 scripts/validate.py`. CI runs the same check.

## License

MIT. Made by [Sonu Yadav](https://sonuyadav.in).
