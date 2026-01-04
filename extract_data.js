const fs = require('fs');

const lines = fs.readFileSync('../original_test.html', 'utf8').split('\n');
let capturing = false;
let data = [];

for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trimEnd(); // Keep indentation but trim end
    
    if (!capturing && line.includes('const initialData = `')) {
        capturing = true;
        continue; // Skip the start line or include it? 
        // The start line ends with backtick, content starts on next line usually.
        // But let's check if content is on same line. 
        // The view_file showed `const initialData = \`` so nothing after backtick.
        continue;
    }
    
    if (capturing) {
        if (line.trim() === '`;') {
            capturing = false;
            break;
        }
        // Also check if line ENDS with `;` and check if last char is backtick?
        // View file showed line 2874 is just `;` but line 2873 was text.
        // If backtick is on separate line or at start of line 2874?
        // Let's assume the line is ``;` or starts with ``;`.
        if (line.trim().startsWith('`;')) {
            capturing = false;
            break;
        }
        data.push(lines[i]); // Keep original line with indentation
    }
}

fs.writeFileSync('raw_data.txt', data.join('\n'));
console.log(`Extracted ${data.length} lines.`);
