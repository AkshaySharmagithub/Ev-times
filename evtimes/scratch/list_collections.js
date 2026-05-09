const mongoose = require('mongoose');

async function listCollections() {
  try {
    await mongoose.connect("mongodb://localhost:27017/ev_time"); 
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log("Collections:", collections.map(c => c.name));
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

listCollections();
