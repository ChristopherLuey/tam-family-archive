# Tam Family Archive · 譚氏族譜

[English](https://christopherluey.github.io/tam-family-archive/) · [繁體中文](https://christopherluey.github.io/tam-family-archive/zh.html)

An illustrated family history with a timeline, a 29-generation Guangdong genealogy, six branches and an interactive naming poem. The account of Chaling and the documented Guangdong line are presented separately. The pre-Guangdong connection remains uncertain.

本網站以中英文介紹譚氏的遷徙足跡、廣東二十九代世系、璞才公六房及字輩詩。茶陵源流與廣東世系之間的確切關係尚待考證。

## Editing

- Edit historical entries in `src/history.mjs` and page text in `src/build.mjs` and `src/tree.mjs`. Keep the two languages aligned.
- Run `node src/build.mjs` from the repository root to regenerate `index.html` and `zh.html`. No npm dependencies are needed.
- Use `node --check app.js` to check the interaction script. To preview both languages, open `index.html` or serve this folder locally.
- GitHub Pages serves the root of the main branch. Commit both generated pages along with any changes to their sources.

All repository contents are public. Keep living relatives’ names, private family records, document links, addresses, contacts and identifying metadata out of the site and Git history. Only publish a personal name in recent generations if the historical record establishes the person has died.

## Credits

The Sources section describes the family papers behind the site. The English family translations informed both editions. The Chinese text is a modern retelling in Traditional Chinese.

The six illustrations were created for this site with OpenAI image generation. They are artistic interpretations. The site serves all assets locally.

Newsreader, DM Sans and a subset of Noto Serif TC are distributed under the SIL Open Font License. See the license files in `assets/fonts`. The seal is based on the Noto Serif TC glyph for 譚. If you add more characters, refresh the character subset or use a full Traditional Chinese font.
