const fs = require('fs');
const code = fs.readFileSync('portfolio-section.js', 'utf8');
const lines = code.split('\n');
let blockStarts = [];
for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    let l_clean = l.replace(/\/\/.*/, '').replace(/".*?"/g, '').replace(/'.*?'/g, '').replace(/`.*?`/g, '');
    for (let j = 0; j < l_clean.length; j++) {
        if (l_clean[j] === '{') blockStarts.push(i+1);
        if (l_clean[j] === '}') {
            if (blockStarts.length > 0) {
                let popped = blockStarts.pop();
                if (i+1 === 1056) console.log(`Line 1056 } closed { from Line ${popped}`);
            }
        }
    }
}
