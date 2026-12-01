const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const locales = ['pt', 'es', 'fr', 'de', 'it', 'ja', 'zh'];
const nodeTranslations = {
  VikaSign: 'vikaSign',
  VikaSignTrigger: 'vikaSignTrigger',
  VikaSignLookup: 'vikaSignLookup',
};
const credentialTranslations = ['vikaSignApi', 'vikaSignOAuth2Api'];

test('all supported locales include valid node and credential translation files', () => {
  for (const locale of locales) {
    for (const [nodeDirectory, filename] of Object.entries(nodeTranslations)) {
      const translationPath = path.join(__dirname, '..', 'nodes', 'VikaSign', nodeDirectory, 'translations', locale, `${filename}.json`);
      const translation = JSON.parse(fs.readFileSync(translationPath, 'utf8'));
      assert.ok(translation.header?.displayName, `${locale}/${filename} must translate the node header`);

      const builtTranslationPath = path.join(__dirname, '..', 'dist', 'nodes', 'VikaSign', nodeDirectory, 'translations', locale, `${filename}.json`);
      if (fs.existsSync(path.join(__dirname, '..', 'dist'))) {
        assert.ok(fs.existsSync(builtTranslationPath), `build must package ${locale}/${filename}`);
      }
    }

    for (const credential of credentialTranslations) {
      const translationPath = path.join(__dirname, '..', 'credentials', 'translations', locale, `${credential}.json`);
      const translation = JSON.parse(fs.readFileSync(translationPath, 'utf8'));
      assert.ok(translation['webhookSigningSecret.displayName'], `${locale}/${credential} must translate the webhook secret field`);

      const builtTranslationPath = path.join(__dirname, '..', 'dist', 'credentials', 'translations', locale, `${credential}.json`);
      if (fs.existsSync(path.join(__dirname, '..', 'dist'))) {
        assert.ok(fs.existsSync(builtTranslationPath), `build must package ${locale}/${credential}`);
      }
    }
  }
});
