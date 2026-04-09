const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setup() {
  const config = {
    host:     process.env.DB_HOST || '127.0.0.1',
    user:     process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '1234',
    port:     process.env.DB_PORT || 3306,
    multipleStatements: true
  };

  const dbName = process.env.DB_NAME || 'innovalens_db';

  try {
    console.log('🔗 Conectando a MySQL...');
    const connection = await mysql.createConnection(config);

    console.log(`⚠️  Reiniciando base de datos "${dbName}"...`);
    await connection.query(`DROP DATABASE IF EXISTS ${dbName};`);
    await connection.query(`CREATE DATABASE ${dbName} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await connection.query(`USE ${dbName};`);

    const sqlFiles = ['schema.sql', 'triggers.sql', 'functions.sql', 'procedures.sql', 'backup.sql'];
    
    for (const file of sqlFiles) {
      const filePath = path.join(__dirname, '../database', file);
      if (fs.existsSync(filePath)) {
        console.log(`📝 Ejecutando ${file}...`);
        const content = fs.readFileSync(filePath, 'utf8');
        
        // Dividimos por $$ para bloques complejos (triggers/SPs)
        const statements = content.split('$$')
          .map(s => s.trim())
          .filter(s => s.length > 0);

        for (let statement of statements) {
          // Si el statement contiene solo SQL estándar (sin $$ en el origen), 
          // lo dividimos por ; para ejecutar uno a uno.
          if (!content.includes('$$')) {
            const subs = statement.split(';').map(x => x.trim()).filter(x => x.length > 0);
            for (let s of subs) await connection.query(s);
          } else {
            await connection.query(statement);
          }
        }
      }
    }

    console.log('✅ ¡ÉXITO! Base de datos inicializada correctamente.');
    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error fatal en inicialización:', err.message);
    process.exit(1);
  }
}

setup();
