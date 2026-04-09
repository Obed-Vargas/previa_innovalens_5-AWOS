const bcrypt = require('bcryptjs');
const hash = '$2a$12$LnMuHpvVzlyqQviFBpEQzuEjNvO6BQ6Uv8A1TuajCfGFmxgGbRSIm';

async function check() {
  const passwords = ['admin123', '12345678', 'admin', 'password', 'innovalens', 'admin12345'];
  for (const p of passwords) {
    const ok = await bcrypt.compare(p, hash);
    if (ok) {
      console.log(`FOUND: ${p}`);
      return;
    }
  }
  console.log('NOT FOUND');
}

check();
