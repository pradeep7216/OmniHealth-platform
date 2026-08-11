const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const rawConnStr = process.env.DATABASE_URL || '';
const connectionString = (rawConnStr.startsWith('postgres://') || rawConnStr.startsWith('postgresql://')) ? rawConnStr : null;

if (!connectionString) {
  console.error('\n❌ ERROR: Valid PostgreSQL DATABASE_URL is not set in backend/.env file!');
  console.error('Please add your Neon PostgreSQL connection string to backend/.env:');
  console.error('DATABASE_URL="postgres://user:password@ep-xyz.neon.tech/neondb?sslmode=require"\n');
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false }
});

const DATA_DIR = path.join(__dirname, '../data');

async function migrate() {
  console.log('\n🚀 Starting Migration to Neon PostgreSQL...');
  console.log(`Connecting to: ${connectionString.split('@')[1] || 'Neon Cloud'}\n`);

  const client = await pool.connect();
  try {
    // 1. Initialize store table
    await client.query(`
      CREATE TABLE IF NOT EXISTS pg_store (
        table_name VARCHAR(100) NOT NULL,
        id VARCHAR(100) NOT NULL,
        data JSONB NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        PRIMARY KEY (table_name, id)
      );
      CREATE INDEX IF NOT EXISTS idx_pg_store_table ON pg_store(table_name);
    `);
    console.log('✅ Base `pg_store` table created/verified.');

    // 2. Read all JSON files in backend/data
    if (!fs.existsSync(DATA_DIR)) {
      console.log('⚠️ No local data directory found at backend/data. Migration finished.');
      return;
    }

    const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.json'));
    console.log(`Found ${files.length} JSON data files to migrate...\n`);

    let totalMigrated = 0;

    for (const file of files) {
      const tableName = file.replace('.json', '');
      const filePath = path.join(DATA_DIR, file);

      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const items = JSON.parse(content);

        if (Array.isArray(items) && items.length > 0) {
          let count = 0;
          for (const item of items) {
            const id = item.id || Math.random().toString(36).substring(2, 11);
            await client.query(
              `INSERT INTO pg_store (table_name, id, data) 
               VALUES ($1, $2, $3) 
               ON CONFLICT (table_name, id) 
               DO UPDATE SET data = $3, updated_at = NOW()`,
              [tableName, String(id), JSON.stringify(item)]
            );
            count++;
          }
          console.log(`  🟢 Migrated ${count} records into table '${tableName}'`);
          totalMigrated += count;
        } else {
          console.log(`  ⚪ Table '${tableName}' is empty, skipped.`);
        }
      } catch (err) {
        console.error(`  ❌ Failed to migrate ${file}:`, err.message);
      }
    }

    console.log(`\n🎉 Migration Complete! ${totalMigrated} total records uploaded to Neon PostgreSQL.`);

  } catch (err) {
    console.error('\n❌ Migration error:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
