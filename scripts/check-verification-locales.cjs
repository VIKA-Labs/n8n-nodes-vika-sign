const fs = require('node:fs');
const path = require('node:path');

const localeDirectories = [];

function findTranslationLocales(directory) {
  if (!fs.existsSync(directory)) return;

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const entryPath = path.join(directory, entry.name);
    if (entry.name === 'translations') {
      for (const locale of fs.readdirSync(entryPath, { withFileTypes: true })) {
        if (locale.isDirectory() && locale.name !== 'en') localeDirectories.push(path.join(entryPath, locale.name));
      }
    } else {
      findTranslationLocales(entryPath);
    }
  }
}

const root = path.resolve(__dirname, '..');
findTranslationLocales(path.join(root, 'nodes'));
findTranslationLocales(path.join(root, 'credentials'));

if (localeDirectories.length > 0) {
  console.error('n8n verification requires English-only node UI and documentation. Remove non-English node translations before a verified release:');
  for (const localeDirectory of localeDirectories) console.error(`- ${path.relative(root, localeDirectory)}`);
  process.exit(1);
}
