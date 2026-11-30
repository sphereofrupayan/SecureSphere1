const fs = require('fs');
const path = require('path');

const pub = path.join(process.cwd(), 'public');
const dlPath = path.join(pub, 'download.html');
if (fs.existsSync(dlPath)) {
  let html = fs.readFileSync(dlPath, 'utf8');
  html = html
    .replace(/\{\{APP_VERSION\}\}/g, '1.0.2')
    .replace(/\{\{APK_URL\}\}/g, 'https://expo.dev/artifacts/eas/3zD7SddaRqqlJ6URfa6mIa7Ob51FHOC29TcPFPrjcFk.apk')
    .replace(/\{\{APK_ATTRS\}\}/g, 'target="_blank" rel="noopener noreferrer"');
  fs.writeFileSync(dlPath, html, 'utf8');
  console.log('NETLIFY_BUILD: Processed public/download.html');
}

const privPath = path.join(pub, 'privacy.html');
if (!fs.existsSync(privPath)) {
  fs.writeFileSync(privPath, `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Privacy Policy — SecureSphere</title>
  <style>
    body { margin: 0; padding: 48px 20px; background: #050507; color: #f5f5f7; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.65; }
    main { max-width: 780px; margin: 0 auto; background: #0e0e14; border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; padding: 36px 32px; }
    h1, h2 { color: #ffffff; }
    a { color: #38bdf8; }
  </style>
</head>
<body>
  <main>
    <h1>SecureSphere Privacy Policy</h1>
    <p><strong>Effective Date:</strong> November 2026 &middot; <strong>Package:</strong> <code>com.rupayan.securesphere</code></p>
    <h2>1. Information We Process</h2>
    <p>SecureSphere provides private collaboration rooms for real-time chat, two-way WebRTC voice calls, collaborative whiteboards, multiplayer games, and user-initiated Gemini AI queries. Account usernames and room messages are stored solely to synchronize your active workspace.</p>
    <h2>2. Microphone &amp; Bluetooth Permissions</h2>
    <p>The Android app requests <code>RECORD_AUDIO</code> and <code>BLUETOOTH_CONNECT</code> strictly when you explicitly tap <strong>Join Voice</strong> inside a room. Live voice audio is transmitted peer-to-peer / via TURN relay and is never recorded or stored.</p>
    <h2>3. Data Security &amp; Zero Third-Party Ads</h2>
    <p>Authentication tokens are stored in hardware-backed Android Keystore storage. SecureSphere contains zero third-party advertising SDKs and never sells user data.</p>
    <h2>4. Contact</h2>
    <p>Developer: Rupayan Chattaraj &middot; Email: <a href="mailto:rupayanchattaraj@gmail.com">rupayanchattaraj@gmail.com</a> &middot; <a href="/download">Back to Download Page</a></p>
  </main>
</body>
</html>`, 'utf8');
  console.log('NETLIFY_BUILD: Generated public/privacy.html');
}
