const pool = require("../config/database");

async function initializeDatabase() {
  const client = await pool.connect();

  try {
    console.log("Initializing database...");

    // Create tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        date_time TIMESTAMP NOT NULL,
        location VARCHAR(255) NOT NULL,
        capacity INTEGER NOT NULL CHECK (capacity > 0 AND capacity <= 1000),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS registrations (
        id SERIAL PRIMARY KEY,
        event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(event_id, user_id)
      )
    `);

    // Insert sample users
    await client.query(`
      INSERT INTO users (name, email) VALUES
      ('John Doe', 'john.doe@example.com'),
      ('Jane Smith', 'jane.smith@example.com'),
      ('Bob Johnson', 'bob.johnson@example.com')
      ON CONFLICT (email) DO NOTHING
    `);

    // Insert sample events
    await client.query(`
      INSERT INTO events (title, date_time, location, capacity) VALUES
      ('Tech Conference 2024', '2024-02-15 09:00:00', 'San Francisco', 500),
      ('Music Festival', '2024-03-20 18:00:00', 'New York', 1000),
      ('Startup Workshop', '2024-01-10 14:00:00', 'Austin', 100)
      ON CONFLICT DO NOTHING
    `);

    console.log("Database initialized successfully");
    return true;
  } catch (error) {
    console.error("Error initializing database:", error);
    throw error;
  } finally {
    client.release();
  }
}

module.exports = initializeDatabase;
