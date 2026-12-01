const fs = require('node:fs');
const path = require('node:path');

const packageRoot = path.resolve(__dirname, '..');

function copyNodeTranslationDirectories(sourceDirectory, destinationDirectory) {
  if (!fs.existsSync(sourceDirectory)) return;

  for (const entry of fs.readdirSync(sourceDirectory, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;

    const sourcePath = path.join(sourceDirectory, entry.name);
    const destinationPath = path.join(destinationDirectory, entry.name);
    if (entry.name === 'translations') {
      fs.cpSync(sourcePath, destinationPath, { recursive: true });
      continue;
    }

    copyNodeTranslationDirectories(sourcePath, destinationPath);
  }
}

copyNodeTranslationDirectories(
  path.join(packageRoot, 'nodes'),
  path.join(packageRoot, 'dist', 'nodes'),
);

const sourceCredentialTranslations = path.join(packageRoot, 'credentials', 'translations');
if (fs.existsSync(sourceCredentialTranslations)) {
  fs.cpSync(
    sourceCredentialTranslations,
    path.join(packageRoot, 'dist', 'credentials', 'translations'),
    { recursive: true },
  );
}
