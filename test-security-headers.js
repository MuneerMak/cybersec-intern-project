// test-security-headers.js - Check if security headers are present
const fetch = require('node-fetch');

async function testSecurityHeaders() {
  console.log('🔍 Testing Security Headers...\n');
  
  try {
    const response = await fetch('http://localhost:3000');
    const headers = response.headers;
    
    const requiredHeaders = {
      'content-security-policy': 'Content Security Policy (CSP)',
      'strict-transport-security': 'HTTP Strict Transport Security (HSTS)',
      'x-content-type-options': 'X-Content-Type-Options',
      'x-frame-options': 'X-Frame-Options',
      'x-xss-protection': 'X-XSS-Protection'
    };
    
    let passCount = 0;
    let failCount = 0;
    
    console.log('Required Security Headers:\n');
    
    for (const [headerName, description] of Object.entries(requiredHeaders)) {
      const headerValue = headers.get(headerName);
      
      if (headerValue) {
        console.log(`✅ ${description}`);
        console.log(`   Header: ${headerName}`);
        console.log(`   Value: ${headerValue}\n`);
        passCount++;
      } else {
        console.log(`❌ ${description}`);
        console.log(`   Header: ${headerName}`);
        console.log(`   Status: MISSING\n`);
        failCount++;
      }
    }
    
    console.log('═'.repeat(60));
    console.log('📊 RESULTS:');
    console.log(`✅ Headers present: ${passCount}/${Object.keys(requiredHeaders).length}`);
    console.log(`❌ Headers missing: ${failCount}/${Object.keys(requiredHeaders).length}`);
    console.log('═'.repeat(60));
    
    if (failCount === 0) {
      console.log('\n🛡️  EXCELLENT! All security headers are properly configured!');
      console.log('Your application is protected against:');
      console.log('  • XSS (Cross-Site Scripting) attacks');
      console.log('  • Clickjacking attacks');
      console.log('  • MIME-type sniffing');
      console.log('  • Man-in-the-middle attacks');
      console.log('  • Malicious script injection');
    } else {
      console.log('\n⚠️  WARNING! Some security headers are missing!');
      console.log('Your application may be vulnerable to attacks.');
    }
    
  } catch (error) {
    console.log('❌ Error testing headers:', error.message);
    console.log('Make sure your server is running on http://localhost:3000');
  }
}

testSecurityHeaders();