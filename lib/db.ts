import { MongoClient, Db } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/gateprep';

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable');
}

let cached: { conn: MongoClient | null; db: Db | null } = { conn: null, db: null };

export async function connectToDatabase() {
  if (cached.conn) {
    return cached;
  }

  const client = new MongoClient(MONGODB_URI, {
    maxPoolSize: 10,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });
  
  try {
    await client.connect();
  } catch (error) {
    console.error('[v0] MongoDB connection failed:', error);
    throw new Error(`Failed to connect to MongoDB: ${error instanceof Error ? error.message : String(error)}`);
  }

  const db = client.db('gateprep');

  // Create collections if they don't exist
  const collections = await db.listCollections().toArray();
  const collectionNames = collections.map((c) => c.name);

  if (!collectionNames.includes('users')) {
    await db.createCollection('users');
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
  }

  if (!collectionNames.includes('tests')) {
    await db.createCollection('tests');
  }

  if (!collectionNames.includes('questions')) {
    await db.createCollection('questions');
    await db.collection('questions').createIndex({ testId: 1 });
  }

  if (!collectionNames.includes('testAttempts')) {
    await db.createCollection('testAttempts');
    await db.collection('testAttempts').createIndex({ userId: 1 });
    await db.collection('testAttempts').createIndex({ testId: 1 });
    await db.collection('testAttempts').createIndex({ userId: 1, testId: 1 });
  }

  if (!collectionNames.includes('analytics')) {
    await db.createCollection('analytics');
    await db.collection('analytics').createIndex({ userId: 1 });
    await db.collection('analytics').createIndex({ attemptId: 1 });
  }

  cached = { conn: client, db };

  return cached;
}
