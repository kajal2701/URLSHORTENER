import http from "http";
import { readFile, writeFile } from "fs/promises";

const PORT = 3005;

const getStoreData = async () => {
  const res = await readFile("data.json");
  // console.log(res);
  return JSON.parse(res);
};

const saveData = async (links) => {
  await writeFile("data.json", JSON.stringify(links));
};

const server = http.createServer(async (req, res) => {
  if (req.method === "GET") {
    if (req.url === "/") {
      const data = await readFile("index.html");
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(data);
    } else if (req.url === "/style.css") {
      const data = await readFile("style.css");
      res.writeHead(200, { "Content-Type": "text/css" });
      res.end(data);
    } else if (req.url === "/links") {
      const storeData = await getStoreData();
      console.log(storeData, "gfgfgcgcvvv");
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(storeData));
    } else {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Page Not Found");
    }
  }
  // try {
  //   if (req.method === "GET" && req.url === "/") {
  //     const data = await readFile("index.html");
  //     res.writeHead(200, { "Content-Type": "text/html" });
  //     res.end(data);
  //   } else if (req.method === "GET" && req.url === "/style.css") {
  //     const data = await readFile("style.css");
  //     res.writeHead(200, { "Content-Type": "text/css" });
  //     res.end(data);
  //   } else {
  //     res.writeHead(404, { "Content-Type": "text/plain" });
  //     res.end("Page Not Found");
  //   }
  // } catch (error) {
  //   res.writeHead(500, { "Content-Type": "text/plain" });
  //   res.end("Server Error");
  // }

  if (req.method === "POST" && req.url === "/shorten") {
    // console.log("hit api");
    let body = {};
    req.on("data", (chunk) => {
      // console.log(JSON.parse(chunk), "chunk");
      body = JSON.parse(chunk);
    });

    req.on("end", async () => {
      const { url, custom } = body;
      // console.log(url);
      // console.log(customCode, await getStoreData(), "storeData");

      const storeData = await getStoreData();
      if (storeData[custom]) {
        res.writeHead(400, { "Content-Type": "text/plain" });
        return res.end("Custom code is already exist. Add another code.");
      }

      storeData[custom] = url;

      await saveData(storeData);
      res.writeHead(200, "success");
      res.end();
    });
    req.on("error", (err) => {
      console.log(err, "err");
    });
  }
});

server.listen(PORT, () => {
  console.log("Server is running on port", PORT);
});
