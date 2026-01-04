const fs = require('fs');

const rawText = fs.readFileSync('raw_data.txt', 'utf8');
const lines = rawText.split('\n').filter(line => line.trim() !== '');
const questions = [];
let currentQuestion = null;

// Regex patterns
const questionStartRegex = /^(\d+)\.\s+(.*)/;
const optionRegex = /^([a-d|A-D])\.\s+(.*)/;

lines.forEach(line => {
    line = line.trim();

    // Check if line is a start of a new question
    const qMatch = line.match(questionStartRegex);
    if (qMatch) {
         if (currentQuestion) {
            questions.push(currentQuestion);
        }
        currentQuestion = {
            id: parseInt(qMatch[1]),
            text: qMatch[2],
            options: []
        };
        return;
    }

    // Check if line is an option
    const optMatch = line.match(optionRegex);
    if (optMatch && currentQuestion) {
        currentQuestion.options.push({
            let: optMatch[1].toLowerCase(),
            text: optMatch[2]
        });
        return;
    }

    // Append multi-line text
    if (currentQuestion) {
        if (currentQuestion.options.length > 0) {
            currentQuestion.options[currentQuestion.options.length - 1].text += " " + line;
        } else {
             currentQuestion.text += " " + line;
        }
    }
});

if (currentQuestion) {
    questions.push(currentQuestion);
}

const fileContent = `const questions = ${JSON.stringify(questions, null, 2)};`;
fs.writeFileSync('questions.js', fileContent);
console.log(`Generated questions.js with ${questions.length} questions.`);
