const bcrypt = require('bcryptjs');
const hash = '$2a$12$LnMuHpvVzlyqQviFBpEQzuEjNvO6BQ6Uv8A1TuajCfGFmxgGbRSIm';
const candidates = [
    'admin1234', 'admin123', 'admin', 'password', '12345678', '1234', '123456', 
    'password123', 'innovalens', 'innovalens123', 'Innovalens123', 'Innovalens123!',
    'admin.123', 'admin!', 'admin2024', 'p@ssword', 'Abc12345', '1234567890'
];

console.log('Checking passwords...');
for (const cand of candidates) {
    if (bcrypt.compareSync(cand, hash)) {
        console.log(`FOUND: ${cand}`);
        process.exit(0);
    }
}
console.log('NOT FOUND');
