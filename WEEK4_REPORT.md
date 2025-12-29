# Week 4: Advanced Threat Detection & Web Security Enhancements

**Student Name:** [Your Name]  
**Date Completed:** December 29, 2025

---

## 🎯 Objectives
Implement advanced security measures, detect threats in real-time, and secure API endpoints.

---

## ✅ Task 1: Rate Limiting Implementation

### Vulnerability Identified
- **Issue:** No rate limiting on login endpoint
- **Risk:** Attackers could perform unlimited brute force password attempts
- **Impact:** High - Could lead to account compromise

### Testing Methodology
Created `test-brute-force.js` to simulate brute force attack:
- Attempted 20 rapid login requests
- **Before fix:** All 20 requests were allowed
- **After fix:** Only 5 requests allowed per 15-minute window

### Solution Implemented
```javascript
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Maximum 5 attempts
  message: 'Too many login attempts. Try again after 15 minutes.'
});

app.post('/api/login', loginLimiter, async (req, res) => {
  // Login logic
});
```

### Results
✅ Brute force attacks mitigated  
✅ Login attempts limited to 5 per 15 minutes  
✅ API endpoints protected with general rate limiter (100 req/15min)

---

## ✅ Task 2: CORS Security Hardening

### Vulnerability Identified
- **Issue:** Wide-open CORS policy (`app.use(cors())`)
- **Risk:** Any website could make requests to our API
- **Impact:** High - Cross-Site Request Forgery (CSRF) attacks possible

### Testing Methodology
- Created `test-cors-attack.html` to simulate malicious website
- Tested unauthorized API access from different origin
- **Before fix:** External websites could access all endpoints
- **After fix:** Only whitelisted origins allowed

### Solution Implemented
```javascript
const corsOptions = {
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
```

### Results
✅ Cross-origin requests blocked  
✅ Only localhost:3000 can access API  
✅ CSRF attack surface significantly reduced

---

## ✅ Task 3: Security Headers Implementation

### Vulnerabilities Identified
- **Missing CSP:** No Content Security Policy (script injection risk)
- **Missing HSTS:** No forced HTTPS (man-in-the-middle risk)
- **Missing X-Frame-Options:** Clickjacking possible
- **Missing X-Content-Type-Options:** MIME-sniffing attacks possible

### Testing Methodology
- Used browser DevTools to inspect response headers
- Created `test-security-headers.js` to verify all headers present
- Created `test-clickjacking.html` to verify iframe protection

### Solution Implemented
Using Helmet.js middleware:
```javascript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      frameSrc: ["'none'"]
    }
  },
  strictTransportSecurity: {
    maxAge: 31536000,
    includeSubDomains: true
  }
}));
```

Additional custom headers:
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- X-XSS-Protection: 1; mode=block

### Results
✅ All 5 critical security headers present  
✅ XSS attacks mitigated via CSP  
✅ Clickjacking prevented via X-Frame-Options  
✅ HTTPS enforced via HSTS  
✅ MIME-sniffing attacks prevented

---

## 📊 Summary

| Security Control | Status | Impact |
|-----------------|--------|---------|
| Rate Limiting | ✅ Implemented | High |
| CORS Policy | ✅ Secured | High |
| CSP Header | ✅ Configured | High |
| HSTS Header | ✅ Enabled | Medium |
| X-Frame-Options | ✅ Set to DENY | Medium |
| XSS Protection | ✅ Enabled | Medium |

---

## 🎓 Learning Outcomes

1. **Rate Limiting:** Learned how to prevent brute force attacks using express-rate-limit
2. **CORS:** Understood cross-origin security and proper configuration
3. **Security Headers:** Implemented defense-in-depth using multiple HTTP security headers
4. **Testing:** Created automated tests to verify security controls

---

## 🔗 Code Repository

GitHub: [Your GitHub URL]

**Commits:**
- Initial vulnerable application
- Added rate limiting protection
- Secured CORS configuration
- Implemented security headers

---

## 📝 Notes

All tests passed successfully. Application is now significantly more secure against common web attacks including brute force, CSRF, XSS, and clickjacking.