const fs = require('fs');
const path = require('path');

async function saveFile(content, filename) {
  try {
    const outputDir = path.resolve(process.cwd(), 'outputs');

    // Create outputs directory if it doesn't exist
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const filepath = path.join(outputDir, filename);
    fs.writeFileSync(filepath, content, 'utf8');

    console.log(`\n✅ Saved to: ${filepath}`);
    return filepath;
  } catch (err) {
    console.error('Error saving file:', err.message);
    return null;
  }
}

module.exports = { saveFile };
