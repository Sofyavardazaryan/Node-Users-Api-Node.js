const http = require("http");
const fs = require("fs").promises;
const path = require("path");

const PORT = 3000;

const server = http.createServer(async (req, res) => {
  if (req.url === "/") {
    const htmlData = await fs.readFile(
      path.join(__dirname, "pages", "index.html"),
      "utf-8",
    );
    res.writeHead(200, { "content-type": "text/html" });
    res.end(htmlData);
  } else if (req.url === "/api/users" && req.method === "GET") {
    const users = await fs.readFile(
      path.join(__dirname, "db", "users.json"),
      "utf-8",
    );
    res.writeHead(200, { "content-type": "application/json" });
    res.end(users);
  } else if (req.url.includes("?") && req.method === "GET") {
    const params = new URLSearchParams(req.url.split("?")[1]);
    const search = params.get("search");
    const sort = params.get("sort");

    let users = JSON.parse(
      await fs.readFile(path.join(__dirname, "db", "users.json")),
    );

    if (search) {
      users = users.filter((u) =>
        u.name.toLowerCase().includes(search.toLowerCase()),
      );
    }

    if (sort) {
      users.sort((a, b) =>
        a[sort].toString().localeCompare(b[sort].toString()),
      );
    }

    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(users));
  } else if (req.url.match(/\/api\/users\/([0-9]+)/) && req.method === "GET") {
    const id = +req.url.split("/").at(-1);

    const users = JSON.parse(
      await fs.readFile(path.join(__dirname, "db", "users.json")),
    );

    const user = users.find((u) => u.id === id);

    if (!user) {
      res.writeHead(404);
      res.end(JSON.stringify({ message: "User not found" }));
    } else {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(user));
    }
  } else if (req.url === "/api/users" && req.method === "POST") {
    let body = "";

    req.on("data", (chunk) => (body += chunk));

    req.on("end", async () => {
      const users = JSON.parse(
        await fs.readFile(path.join(__dirname, "db", "users.json")),
      );

      const newUser = JSON.parse(body);
      users.push(newUser);

      await fs.writeFile(
        path.join(__dirname, "db", "users.json"),
        JSON.stringify(users, null, 2),
      );

      res.writeHead(201, { "content-type": "application/json" });
      res.end(JSON.stringify(newUser));
    });
  } else if (req.url.match(/\/api\/users\/([0-9]+)/) && req.method === "PUT") {
    const id = +req.url.split("/").at(-1);
    let body = "";

    req.on("data", (chunk) => (body += chunk));

    req.on("end", async () => {
      const users = JSON.parse(
        await fs.readFile(path.join(__dirname, "db", "users.json")),
      );

      const index = users.findIndex((u) => u.id === id);

      if (index === -1) {
        res.writeHead(404);
        res.end(JSON.stringify({ message: "User not found" }));
      } else {
        users[index] = JSON.parse(body);

        await fs.writeFile(
          path.join(__dirname, "db", "users.json"),
          JSON.stringify(users, null, 2),
        );

        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify(users[index]));
      }
    });
  } else if (
    req.url.match(/\/api\/users\/([0-9]+)/) &&
    req.method === "PATCH"
  ) {
    const id = +req.url.split("/").at(-1);
    let body = "";

    req.on("data", (chunk) => (body += chunk));

    req.on("end", async () => {
      const users = JSON.parse(
        await fs.readFile(path.join(__dirname, "db", "users.json")),
      );

      const user = users.find((u) => u.id === id);

      if (!user) {
        res.writeHead(404);
        res.end(JSON.stringify({ message: "User not found" }));
      } else {
        Object.assign(user, JSON.parse(body));

        await fs.writeFile(
          path.join(__dirname, "db", "users.json"),
          JSON.stringify(users, null, 2),
        );

        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify(user));
      }
    });
  } else if (
    req.url.match(/\/api\/users\/([0-9]+)/) &&
    req.method === "DELETE"
  ) {
    const id = +req.url.split("/").at(-1);

    const users = JSON.parse(
      await fs.readFile(path.join(__dirname, "db", "users.json")),
    );

    const newUsers = users.filter((u) => u.id !== id);

    if (newUsers.length === users.length) {
      res.writeHead(404);
      res.end(JSON.stringify({ message: "User not found" }));
    } else {
      await fs.writeFile(
        path.join(__dirname, "db", "users.json"),
        JSON.stringify(newUsers, null, 2),
      );

      res.writeHead(200);
      res.end(JSON.stringify({ message: "User deleted" }));
    }
  } else {
    const htmlData = await fs.readFile(
      path.join(__dirname, "pages", "error.html"),
      "utf-8",
    );
    res.writeHead(404, { "content-type": "text/html" });
    res.end(htmlData);
  }
});

server.listen(PORT, (err) => {
  if (err) console.log(err);
  else console.log(`Server is running on ${PORT}`);
});
