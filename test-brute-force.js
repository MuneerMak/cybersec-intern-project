// test-brute-force.js - Simulates a brute force attack
// Run this to see your app is vulnerable BEFORE fixing

const fetch = require('node-fetch');

async function testBruteForce() {
  console.log('🔴 Starting brute force attack simulation...');
  console.log('Attempting 20 rapid login requests...\n');
  
  const passwords = [
    'password123', 'admin123', 'test123', 'qwerty', '123456',
    'letmein', 'welcome', 'monkey', 'dragon', 'master',
    'password1', 'admin', 'test', 'user', 'guest',
    'root', 'toor', 'pass', '12345', 'abc123'
  ];
  
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < passwords.length; i++) {
    try {
      const response = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'admin',
          password: passwords[i]
        })
      });
      
      const data = await response.json();
      
      if (response.status === 429) {
        console.log(`❌ Request ${i + 1}: BLOCKED (Rate Limited) - "${passwords[i]}"`);
        failCount++;
      } else if (response.status === 401) {
        console.log(`✅ Request ${i + 1}: ALLOWED (Wrong password) - "${passwords[i]}"`);
        successCount++;
      } else {
        console.log(`✅ Request ${i + 1}: ALLOWED (Status ${response.status}) - "${passwords[i]}"`);
        successCount++;
      }
      
      // Small delay to show requests clearly
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      console.log(`⚠️  Request ${i + 1}: Error - ${error.message}`);
    }
  }
  
  console.log('\n📊 RESULTS:');
  console.log(`✅ Requests that went through: ${successCount}`);
  console.log(`❌ Requests blocked by rate limiter: ${failCount}`);
  
  if (successCount === passwords.length) {
    console.log('\n🚨 VULNERABLE! All 20 requests were allowed!');
    console.log('An attacker could try millions of passwords!');
  } else {
    console.log('\n🛡️  PROTECTED! Rate limiting is working!');
  }
}

testBruteForce();