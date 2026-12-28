import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";

// Apenas arquivos públicos: o código da função e as configurações não são servidos.
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
cpSync("index.html", "dist/index.html");
cpSync("assets", "dist/assets", { recursive: true });
for (const file of ["_headers", "robots.txt", "sitemap.xml", "favicon.ico", "404.html", "openai-business-profile-4ef22e442fa05d23b54bca9cc32ba5f316448fa4dc69495b4bb17c513fad3b07.html"]) {
  if (existsSync(file)) cpSync(file, "dist/" + file);
}
