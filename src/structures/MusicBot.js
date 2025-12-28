/** @format */

const { Client, Collection } = require("discord.js");
const mongoose = require("mongoose");
const { ClusterClient, getInfo } = require("discord-hybrid-sharding");
const { AutoPoster } = require("topgg-autoposter");

class MusicBot extends Client {
  constructor() {
    super({
      intents: 33779,
      properties: {
        browser: "Discord Android",
      },
      allowedMentions: {
        parse: ["roles", "users", "everyone"],
        repliedUser: false,
      },
      shards: getInfo().SHARD_LIST,
      shardCount: getInfo().TOTAL_SHARDS,
    });

    this.commands = new Collection();
    this.slashCommands = new Collection();
    this.aliases = new Collection();
    this.cooldowns = new Collection();

    this.config = require("../config.js");
    this.owner = this.config.ownerID;
    this.prefix = this.config.prefix;
    this.topgg = this.config.topgg;
    this.embedColor = this.config.embedColor;
    this.color = this.config.embedColor;

    this.button = require("../custom/button.js");
    this.embed = require("../custom/embed.js")(this.embedColor);
    require("../custom/numformat")(this);

    this.logger = require("../utils/logger.js");
    this.emoji = require("../utils/emoji.json");

    this.cluster = new ClusterClient(this);
    if (!this.token) this.token = this.config.token;

    this.manager = null;
    this.spamMap = new Map();

    this._connectMongodb();
    this._initAutoPoster();
    this._loadHandlers();
  }

  async _connectMongodb() {
    const dbOptions = {
      autoIndex: false,
      connectTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      family: 4,
      maxPoolSize: 10,
      minPoolSize: 2,
      maxIdleTimeMS: 30000,
      retryWrites: true,
      retryReads: true,
    };

    mongoose.set("strictQuery", false);
    mongoose.connect(this.config.mongourl, dbOptions);
    mongoose.Promise = global.Promise;

    mongoose.connection.on("connected", () => {
      this.logger.log("[DB] Database connected", "ready");
    });

    mongoose.connection.on("error", (err) => {
      this.logger.log(`[DB] Mongoose connection error: ${err.stack}`, "error");
    });

    mongoose.connection.on("disconnected", () => {
      this.logger.log("[DB] Mongoose disconnected", "error");
    });
  }

  _initAutoPoster() {
    const topggToken = this.config.topgg;
    if (!topggToken) return;

    AutoPoster(topggToken, this)
      .on("posted", () => {
        this.logger.log("Posted stats to top.gg!", "ready");
      })
      .on("error", (err) => {
        this.logger.log(`Error posting stats: ${err}`, "error");
      });
  }

  _loadHandlers() {
    [
      "loadCommands",
      "loadSlashCommands",
      "loadEvents",
      "loadPlayer",
    ].forEach((handler) => {
      require(`../loaders/${handler}`)(this);
    });
  }

  connect() {
    return super.login(this.token);
  }
}

module.exports = MusicBot;
