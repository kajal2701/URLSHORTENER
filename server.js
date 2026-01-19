import http from "http";
import { readFile, writeFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3005;

const getStoreData = async () => {
  const res = await readFile(path.join(__dirname, "data.json"));
  return JSON.parse(res);
};

const saveData = async (links) => {
  await writeFile(path.join(__dirname, "data.json"), JSON.stringify(links));
};

const server = http.createServer(async (req, res) => {
  if (req.method === "GET") {
    if (req.url === "/") {
      const data = await readFile(path.join(__dirname, "index.html"));
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(data);
    }

    if (req.url === "/style.css") {
      const data = await readFile(path.join(__dirname, "style.css"));
      res.writeHead(200, { "Content-Type": "text/css" });
      return res.end(data);
    }

    if (req.url === "/links") {
      const storeData = await getStoreData();
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(storeData));
    }

    res.writeHead(404, { "Content-Type": "text/plain" });
    return res.end("Page Not Found");
  }

  if (req.method === "POST" && req.url === "/shorten") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", async () => {
      const { url, custom } = JSON.parse(body);
      const storeData = await getStoreData();

      if (storeData[custom]) {
        res.writeHead(400, { "Content-Type": "text/plain" });
        return res.end("Custom code already exists");
      }

      storeData[custom] = url;
      await saveData(storeData);

      res.writeHead(200);
      res.end("Success");
    });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("Server running on port", PORT);
});
