const mongoose = require('mongoose');

async function checkDb() {
  await mongoose.connect("mongodb://localhost:27017/ev_time"); // Adjust URL if needed
  const User = mongoose.connection.collection('users');
  const user = await User.findOne();
  console.log("User document:", JSON.stringify(user, null, 2));
  process.exit();
}

checkDb();
