# TinaCMS real article editor
- Astro's existing src/content/posts collection remains the canonical source. Original public routes and static rendering are retained.
- The CMS body uses a raw Markdown string, avoiding rich-text AST round-tripping. Live preview reuses the site's Markdown options; arbitrary raw HTML is escaped in unsaved preview. Public HTML remains rendered by Astro.
- Historical scalar categories become one-element arrays; numeric Hexo abbrlink identifiers become quoted strings. Values and article bodies are preserved. Old demo/test files remain in their own collection.
- Existing published articles use original exact paths for TinaIsland. Drafts use the basic editor. The public island query rejects unpublished documents.
- Live title and body preview is supported by the implementation; metadata changes are reflected in the static site after publishing. Cloud login/save require the owner's session.

- Tina rejects whitespace in relativePath. Four historical filenames were normalized to the already published slugs; article bodies and public permalinks remain identical.
