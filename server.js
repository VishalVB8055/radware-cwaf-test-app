
const express = require("express");
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 1. Homepage
app.get("/", (req, res) => {
  res.send(`
    <h1>Radware CWAF Testing Lab</h1>
    <p>Welcome to your test origin.</p>
    <h2>Available Test URLs</h2>
    <ul>
      <li><a href="/health">Health Check</a></li>
      <li><a href="/login">Login</a></li>
      <li><a href="/admin">Admin</a></li>
      <li><a href="/search?q=test">Search</a></li>
      <li><a href="/api/test">API Test</a></li>
      <li><a href="/api/users">API Users</a></li>
      <li><a href="/headers">Headers</a></li>
      <li><a href="/cookies">Cookies</a></li>
      <li><a href="/redirect">Redirect</a></li>
      <li><a href="/notfound">404 Test</a></li>
      <li><a href="/error">500 Test</a></li>
      <li><a href="/forbidden">403 Test</a></li>
      <li><a href="/upload">Upload</a></li>
      <li><a href="/method">HTTP Methods</a></li>
      <li><a href="/test/xss?q=test">XSS Pattern Test</a></li>
      <li><a href="/test/sqli?q=test">SQLi Pattern Test</a></li>
      <li><a href="/test/path/hello">Path Test</a></li>
      <li><a href="/test/large-header">Large Header</a></li>
      <li><a href="/test/large-query?q=test">Large Query</a></li>
      <li><a href="/test/cache">Cache Test</a></li>
      <li><a href="/test/cors">CORS Test</a></li>
      <li><a href="/test/slow">Slow Response</a></li>
      <li><a href="/test/json">JSON Test</a></li>
      <li><a href="/test/ua">User Agent</a></li>
    </ul>
  `);
});

// 2. Health Check
app.get("/health", (req, res) => {
  res.status(200).send("Origin healthy");
});

// 3. Login
app.get("/login", (req, res) => {
  res.send(`
    <h2>Login Test</h2>
    <form method="POST" action="/login">
      <input name="username" placeholder="Username">
      <input name="password" type="password" placeholder="Password">
      <button type="submit">Submit</button>
    </form>
  `);
});

app.post("/login", (req, res) => {
  res.json({ message: "Login test received", received: true });
});

// 4. Admin
app.get("/admin", (req, res) => {
  res.status(403).send("Admin access denied");
});

// 5. Search
app.get("/search", (req, res) => {
  res.json({ query: req.query.q || "" });
});

// 6. API Test
app.get("/api/test", (req, res) => {
  res.json({ status: "success", origin: "healthy" });
});

// 7. API Users
app.get("/api/users", (req, res) => {
  res.json([
    { id: 1, name: "Test User One" },
    { id: 2, name: "Test User Two" }
  ]);
});

// 8. Headers
app.get("/headers", (req, res) => {
  res.json(req.headers);
});

// 9. Cookies
app.get("/cookies", (req, res) => {
  res.setHeader("Set-Cookie", "cwaf_test=12345; Path=/; HttpOnly; Secure; SameSite=Lax");
  res.send("Test cookie set");
});

// 10. Redirect
app.get("/redirect", (req, res) => {
  res.redirect(302, "/");
});

// 11. 404
app.get("/notfound", (req, res) => {
  res.status(404).send("404 Not Found");
});

// 12. 500
app.get("/error", (req, res) => {
  res.status(500).send("500 Internal Server Error");
});

// 13. 403
app.get("/forbidden", (req, res) => {
  res.status(403).send("403 Forbidden");
});

// 14. Upload test page
app.get("/upload", (req, res) => {
  res.send(`
    <h2>File Upload Test</h2>
    <form method="POST" action="/upload">
      <input name="filename" placeholder="Test filename">
      <button type="submit">Submit</button>
    </form>
  `);
});

app.post("/upload", (req, res) => {
  res.json({ message: "Upload endpoint reached", data: req.body });
});

// 15. HTTP Method Test
app.all("/method", (req, res) => {
  res.json({
    method: req.method,
    path: req.path
  });
});

// 16. XSS Pattern Test (safe, no execution)
app.get("/test/xss", (req, res) => {
  res.json({
    test: "XSS pattern inspection",
    received: req.query.q || "",
    executed: false
  });
});

// 17. SQLi Pattern Test (safe, no SQL execution)
app.get("/test/sqli", (req, res) => {
  res.json({
    test: "SQL injection pattern inspection",
    received: req.query.q || "",
    executed: false
  });
});

// 18. Path Test
app.get("/test/path/:value", (req, res) => {
  res.json({ pathValue: req.params.value });
});

// 19. Large Header Test
app.get("/test/large-header", (req, res) => {
  res.json({
    headerLength: (req.headers["x-test-header"] || "").length
  });
});

// 20. Large Query Test
app.get("/test/large-query", (req, res) => {
  res.json({
    queryLength: (req.query.q || "").length
  });
});

// 21. Cache Test
app.get("/test/cache", (req, res) => {
  res.setHeader("Cache-Control", "public, max-age=60");
  res.send("Cache test response");
});

// 22. CORS Test
app.get("/test/cors", (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.json({ cors: "enabled for testing" });
});

app.options("/test/cors", (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.sendStatus(204);
});

// 23. Slow Response Test
app.get("/test/slow", async (req, res) => {
  await new Promise(resolve => setTimeout(resolve, 3000));
  res.send("Response delayed by 3 seconds");
});

// 24. JSON Test
app.get("/test/json", (req, res) => {
  res.json({
    application: "CWAF Lab",
    version: "1.0",
    result: "OK",
    data: { test: true }
  });
});

// 25. User Agent Test
app.get("/test/ua", (req, res) => {
  res.json({
    userAgent: req.headers["user-agent"] || "Unknown"
  });
});

// Start server
const port = process.env.PORT || 10000;

//radware cert challange
app.get(
  "/.well-known/acme-challenge/2SAMpivq3wfHOQ92gwotlChzmo5YN0vYSKTDPBCW58E",
  (req, res) => {
    res
      .type("text/plain")
      .send(
        "2SAMpivq3wfHOQ92gwotlChzmo5YN0vYSKTDPBCW58E.T8LraeNiiB8tP7n2qn8Jyr0neX-sHDtJsTT-VOQQgGs"
      );
  }
);
app.listen(port, "0.0.0.0", () => {
  console.log("CWAF Test App running on port " + port);
});
