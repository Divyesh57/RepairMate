const { MongoClient } = require('mongodb');
const uri = process.env.MONGO_URI || 'mongodb+srv://divyesh:therise84@cluster0.jv4suml.mongodb.net/repairmate?retryWrites=true&w=majority';
(async () => {
  try {
    const client = new MongoClient(uri);
    await client.connect();
    const db = client.db(process.env.MONGO_DBNAME || 'repairmate');
    console.log('Mongo test: connected to', db.databaseName);
    await client.close();
    process.exit(0);
  } catch (err) {
    console.error('Mongo test: connection failed ->', err.message);
    process.exit(2);
  }
})();
