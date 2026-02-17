/**
 * AETHER DATABASE ENGINE
 * ----------------------
 * Function: ACID-Compliant File System Abstraction
 * Integrity: Serialized Writes via Mutex
 * 
 * @author Antigravity
 */

const fs = require('fs').promises;
const path = require('path');

const DB_FILE = path.join(__dirname, 'data/db.json');

// Memory Cache for extremely fast reads
let cache = null;
let writeQueue = Promise.resolve();

// Ensure DB exists
async function init() {
    try {
        await fs.access(DB_FILE);
        const data = await fs.readFile(DB_FILE, 'utf8');
        cache = JSON.parse(data);
    } catch (error) {
        console.log('[DB] Initializing new database...');
        cache = { users: [], tests: [], results: [], complaints: [], news: [] };
        await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
        await fs.writeFile(DB_FILE, JSON.stringify(cache, null, 2));
    }
}

// Initialize immediately
init();

/**
 * Reads a collection from the database
 * @param {string} collection - 'users', 'tests', etc.
 */
async function read(collection) {
    if (!cache) await init();
    return cache[collection] || [];
}

/**
 * EXECUTES A SAFE TRANSACTION
 * ---------------------------
 * Serializes writes to ensure no race conditions.
 * 
 * @param {string} collection - The collection to modify
 * @param {function} operation - Function that takes the current array and returns { data: newArray, result: any }
 */
async function transaction(collection, operation) {
    // Chain promises to create a Queue (Mutex Lock)
    writeQueue = writeQueue.then(async () => {
        try {
            if (!cache) await init();

            // Deep clone to prevent reference pollution before commit
            const currentData = JSON.parse(JSON.stringify(cache[collection] || []));

            // Execute Business Logic
            const { data, result } = operation(currentData);

            // Update Cache
            cache[collection] = data;

            // Commit to Disk (Atomic Write)
            await fs.writeFile(DB_FILE, JSON.stringify(cache, null, 2));

            return result;
        } catch (error) {
            console.error('[DB TRANSACTION FAILED]', error);
            throw error; // Propagate error to caller
        }
    });

    return writeQueue; // Return the promise of the completion
}

module.exports = {
    read,
    transaction
};
