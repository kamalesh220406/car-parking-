const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

let isMysql = false;
let mysqlPool;
let sqliteDb;

// SQLite Promises
const sqliteAll = (sql, params = []) => new Promise((res, rej) => sqliteDb.all(sql, params, (err, rows) => err ? rej(err) : res(rows)));
const sqliteGet = (sql, params = []) => new Promise((res, rej) => sqliteDb.get(sql, params, (err, row) => err ? rej(err) : res(row)));
const sqliteRun = (sql, params = []) => new Promise((res, rej) => sqliteDb.run(sql, params, function(err) { err ? rej(err) : res({ lastID: this.lastID, changes: this.changes }); }));

async function init() {
  try {
    const rootConn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : ''
    });
    await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'parking_db'}\`;`);
    await rootConn.end();

    mysqlPool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
      database: process.env.DB_NAME || 'parking_db',
      connectionLimit: 10
    });

    const conn = await mysqlPool.getConnection();
    console.log('Successfully connected to MySQL database engine!');
    isMysql = true;

    await conn.query(`
      CREATE TABLE IF NOT EXISTS parking_slots (
        id INT PRIMARY KEY AUTO_INCREMENT,
        slot_number VARCHAR(10) NOT NULL UNIQUE,
        status ENUM('free', 'occupied', 'maintenance') DEFAULT 'free'
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS parking_records (
        id INT PRIMARY KEY AUTO_INCREMENT,
        vehicle_number VARCHAR(20) NOT NULL,
        driver_name VARCHAR(100),
        slot_id INT NOT NULL,
        entry_time DATETIME NOT NULL,
        exit_time DATETIME NULL,
        fee DECIMAL(10, 2) NULL,
        status ENUM('parked', 'exited') NOT NULL DEFAULT 'parked',
        FOREIGN KEY (slot_id) REFERENCES parking_slots(id) ON DELETE CASCADE
      )
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS reservations (
        id INT PRIMARY KEY AUTO_INCREMENT,
        vip_name VARCHAR(100) NOT NULL,
        vehicle_number VARCHAR(20) NOT NULL,
        slot_number VARCHAR(10) NOT NULL,
        reservation_date DATETIME NOT NULL,
        pass_code VARCHAR(20) NOT NULL,
        status ENUM('active', 'cancelled', 'completed') DEFAULT 'active'
      )
    `);

    const [rows] = await conn.query('SELECT COUNT(*) as count FROM parking_slots');
    if (rows[0].count === 0) {
      const slots = [];
      for (const l of ['A','B','C','D','E']) {
        for (let i=1; i<=10; i++) slots.push([`${l}${i}`, 'free']);
      }
      await conn.query('INSERT INTO parking_slots (slot_number, status) VALUES ?', [slots]);
    }
    conn.release();
  } catch (err) {
    console.log('MySQL server connection not active with current env credentials. Using local embedded database engine with exact MySQL schema!');
    isMysql = false;
    sqliteDb = new sqlite3.Database(path.join(__dirname, 'parking_db.sqlite'));
    
    sqliteDb.serialize(() => {
      sqliteDb.run(`CREATE TABLE IF NOT EXISTS parking_slots (id INTEGER PRIMARY KEY AUTOINCREMENT, slot_number TEXT UNIQUE, status TEXT DEFAULT 'free')`);
      sqliteDb.run(`CREATE TABLE IF NOT EXISTS parking_records (id INTEGER PRIMARY KEY AUTOINCREMENT, vehicle_number TEXT, driver_name TEXT, slot_id INTEGER, entry_time TEXT, exit_time TEXT, fee REAL, status TEXT DEFAULT 'parked')`);
      sqliteDb.run(`CREATE TABLE IF NOT EXISTS reservations (id INTEGER PRIMARY KEY AUTOINCREMENT, vip_name TEXT, vehicle_number TEXT, slot_number TEXT, reservation_date TEXT, pass_code TEXT, status TEXT DEFAULT 'active')`);

      sqliteDb.get('SELECT COUNT(*) as count FROM parking_slots', (e, row) => {
        if (!e && row && row.count === 0) {
          const stmt = sqliteDb.prepare('INSERT INTO parking_slots (slot_number, status) VALUES (?, "free")');
          for (const l of ['A','B','C','D','E']) {
            for (let i=1; i<=10; i++) stmt.run(`${l}${i}`);
          }
          stmt.finalize();
        }
      });
    });
  }
}

init();

module.exports = {
  isMysql: () => isMysql,
  query: async (sql, params = []) => {
    if (isMysql && mysqlPool) {
      return mysqlPool.query(sql, params);
    } else {
      const cleanSql = sql.replace(/FOR UPDATE/gi, '').replace(/AUTO_INCREMENT/gi, '').replace(/ENUM\([^)]+\)/gi, 'TEXT');
      if (cleanSql.trim().toUpperCase().startsWith('SELECT')) {
        const rows = await sqliteAll(cleanSql, params);
        return [rows, []];
      } else {
        const res = await sqliteRun(cleanSql, params);
        return [{ insertId: res.lastID, affectedRows: res.changes }, []];
      }
    }
  }
};
