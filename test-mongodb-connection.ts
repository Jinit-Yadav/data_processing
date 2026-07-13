import { MongoClient } from 'mongodb';

const MONGODB_URI = 'mongodb+srv://jinityadav27_db_user:PL59AWBJ9SAc9oWG@cluster0.okyy3cz.mongodb.net/gateprep?retryWrites=true&w=majority';

async function testConnection() {
  console.log('[v0] Testing MongoDB connection...');
  console.log('[v0] URI:', MONGODB_URI.replace(/:[^:]*@/, ':***@')); // Hide password

  const client = new MongoClient(MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 10000,
  });

  try {
    console.log('[v0] Attempting to connect...');
    await client.connect();
    console.log('[v0] ✅ Connection successful!');

    const admin = client.db().admin();
    const serverStatus = await admin.serverStatus();
    console.log('[v0] Server info:', {
      version: serverStatus.version,
      uptime: serverStatus.uptime,
    });

    const databases = await admin.listDatabases();
    console.log('[v0] Available databases:', databases.databases.map(db => db.name));

    // Try to access the gateprep database
    const db = client.db('gateprep');
    const collections = await db.listCollections().toArray();
    console.log('[v0] Collections in gateprep:', collections.map(c => c.name));

    // Try to insert a test document
    const testCollection = db.collection('_test');
    const result = await testCollection.insertOne({ test: 'connection', timestamp: new Date() });
    console.log('[v0] ✅ Test insert successful:', result.insertedId);

    // Clean up
    await testCollection.deleteOne({ _id: result.insertedId });
    console.log('[v0] ✅ Test document cleaned up');

    console.log('[v0] ✅ All tests passed! Your MongoDB connection is working.');
  } catch (error) {
    console.error('[v0] ❌ Connection failed:', error instanceof Error ? error.message : String(error));
    console.error('[v0] Full error:', error);

    if (error instanceof Error) {
      if (error.message.includes('bad auth')) {
        console.error('[v0] TROUBLESHOOTING: This is an authentication error');
        console.error('[v0] Check: 1) Username is correct');
        console.error('[v0] Check: 2) Password is correct');
        console.error('[v0] Check: 3) IP whitelist in MongoDB Atlas includes your IP');
      } else if (error.message.includes('ENOTFOUND')) {
        console.error('[v0] TROUBLESHOOTING: DNS resolution failed');
        console.error('[v0] Check: Your internet connection and cluster URL');
      } else if (error.message.includes('connection refused')) {
        console.error('[v0] TROUBLESHOOTING: Connection refused');
        console.error('[v0] Check: MongoDB cluster is running and accessible');
      }
    }
  } finally {
    await client.close();
  }
}

testConnection().catch(console.error);
