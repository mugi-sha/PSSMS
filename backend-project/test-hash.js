const bcrypt = require('bcryptjs');

async function testHash() {
  const password = 'Admin@123';
  const hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
  
  try {
    const match = await bcrypt.compare(password, hash);
    console.log('Hash match:', match);
    
    if (!match) {
      console.log('\nGenerating new hash for password:', password);
      const newHash = await bcrypt.hash(password, 10);
      console.log('New hash:', newHash);
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
}

testHash();
