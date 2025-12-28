/** @format */

const MusicBot = require("./structures/MusicBot");

const client = new MusicBot();

client.connect();

process.on("unhandledRejection", (error) => {
  console.error("Unhandled promise rejection:", error);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
});
