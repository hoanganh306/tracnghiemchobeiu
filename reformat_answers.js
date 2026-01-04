const fs = require('fs');

const content = fs.readFileSync('answers.js', 'utf8');

// Regex to find all key-value pairs
const regex = /(\d+):\s*'([a-z])'/g;
let match;
const pairs = [];

while ((match = regex.exec(content)) !== null) {
    pairs.push({
        id: parseInt(match[1]),
        val: match[2]
    });
}

// Sort just in case
pairs.sort((a, b) => a.id - b.id);

let newContent = 'const answers = {\n';
let line = '    ';
let count = 0;

pairs.forEach((p, index) => {
    line += `${p.id}: '${p.val}', `;
    count++;
    
    // 10 items per line
    if (count >= 10) {
        newContent += line.trim() + '\n';
        line = '    ';
        count = 0;
    }
});

if (count > 0) {
    newContent += line.trim() + '\n';
}

newContent += '};\n'; // Fixed closing brace

fs.writeFileSync('answers.js', newContent);
console.log('Reformatted answers.js');
