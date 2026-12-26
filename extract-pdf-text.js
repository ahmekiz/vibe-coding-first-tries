const fs = require('fs/promises');
const path = require('path');
const { PDFParse } = require('pdf-parse');

const SAMPLES_DIR = path.join(__dirname, 'samples');
const PREVIEW_CHARS = 300;
const EXPECTED_PDF_COUNT = 3;

function printError(err) {
  if (err instanceof Error) {
    console.error(err.stack || err.message);
    if (err.message && err.stack && !err.stack.includes(err.message)) {
      console.error(err.message);
    }
    return;
  }
  console.error(err);
}

async function extractText(filePath) {
  const buffer = await fs.readFile(filePath);
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText();
    return typeof result.text === 'string' ? result.text : String(result.text ?? '');
  } finally {
    await parser.destroy();
  }
}

async function main() {
  let entries;
  try {
    entries = await fs.readdir(SAMPLES_DIR, { withFileTypes: true });
  } catch (err) {
    printError(err);
    process.exitCode = 1;
    return;
  }

  const pdfFiles = entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.pdf'))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  if (pdfFiles.length !== EXPECTED_PDF_COUNT) {
    const err = new Error(
      `Expected ${EXPECTED_PDF_COUNT} PDF files in ${SAMPLES_DIR}, found ${pdfFiles.length}: ${pdfFiles.join(', ') || '(none)'}`
    );
    printError(err);
    process.exitCode = 1;
    return;
  }

  let hadError = false;

  for (const filename of pdfFiles) {
    const filePath = path.join(SAMPLES_DIR, filename);
    console.log(`--- ${filename} ---`);
    try {
      const text = await extractText(filePath);
      console.log(`characters: ${text.length}`);
      console.log(text.slice(0, PREVIEW_CHARS));
    } catch (err) {
      hadError = true;
      printError(err);
    }
    console.log('');
  }

  if (hadError) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  printError(err);
  process.exitCode = 1;
});
