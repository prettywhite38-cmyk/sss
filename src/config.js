/** @format */

module.exports = {
  token: process.env.DISCORD_TOKEN || "",
  clientId: "1445959873387954259",
  prefix: "rayu",
  ownerID: "1231690781539045492",
  SpotifyID: "85aab1d51a174aad9eed6d7989f530e6",
  SpotifySecret: "b2ad05aa725e434c88776a1be8eab6c2",
  mongourl: "mongodb+srv://zrdjjj:bnq0ak@cluster0.ruoho4j.mongodb.net/?retryWrites=true&w=majority",
  embedColor: "#2f3136",
  logs: "https://discord.com/api/webhooks/1445959470592168119/HELuqRwxxhexeVx_L6DdjzfKX9VSLqDULMvY2V0mhL1-GDy5eTilIYjHnt1DxKcWjuMY",
  node_source: "ytsearch",
  topgg: process.env.TOPGG_TOKEN || "",

  nodes: [
    {
      url: process.env.NODE_URL || "lavalink.jirayu.net:13592",
      name: process.env.NODE_NAME || "Jirayu",
      auth: process.env.NODE_AUTH || "youshallnotpass",
      secure: parseBoolean(process.env.NODE_SECURE || "false"),
    },
    {
      url: "lava-v4.ajieblogs.eu.org:443",
      name: "AeroX-V4-SSL",
      auth: "https://dsc.gg/ajidevserver",
      secure: true,
    },
  ],

  links: {
    BG: "https://cdn.discordapp.com/attachments/1061636453437804544/1186002755924525166/20231217_232106.jpg",
    support: "https://dsc.gg/rayo",
    invite: "https://discord.com/oauth2/authorize?client_id=1445959873387954259&permissions=8&integration_type=0&scope=bot+applications.commands",
    power: "dsc.gg/rayo support server",
    vanity: "dsc.gg/rayo",
    guild: "1395938787174907916, 1445235982587662358",
    topgg: "https://top.gg/bot/1445959873387954259/vote",
  },

  Webhooks: {
    black: "https://discord.com/api/webhooks/1445959470592168119/HELuqRwxxhexeVx_L6DdjzfKX9VSLqDULMvY2V0mhL1-GDy5eTilIYjHnt1DxKcWjuMY",
    player_create: "https://discord.com/api/webhooks/1445959470592168119/HELuqRwxxhexeVx_L6DdjzfKX9VSLqDULMvY2V0mhL1-GDy5eTilIYjHnt1DxKcWjuMY",
    player_delete: "https://discord.com/api/webhooks/1445959470592168119/HELuqRwxxhexeVx_L6DdjzfKX9VSLqDULMvY2V0mhL1-GDy5eTilIYjHnt1DxKcWjuMY",
    guild_join: "https://discord.com/api/webhooks/1436836411146899507/UZK_eLUJR2LCRZed14v2t3gCMv2Xi-WjMZcA44mLcIxECKpn0Aq4HljmIwNuXnRf9QP3",
    guild_leave: "https://discord.com/api/webhooks/1445959470592168119/HELuqRwxxhexeVx_L6DdjzfKX9VSLqDULMvY2V0mhL1-GDy5eTilIYjHnt1DxKcWjuMY",
    cmdrun: "https://discord.com/api/webhooks/1445959470592168119/HELuqRwxxhexeVx_L6DdjzfKX9VSLqDULMvY2V0mhL1-GDy5eTilIYjHnt1DxKcWjuMY",
  },

  node_options: {
    moveOnDisconnect: false,
    resume: false,
    resumeTimeout: 30,
    reconnectTries: 2,
    restTimeout: 10000,
    userAgent: "Rayo",
  },

  team: {
    owner: {
      id: "1231690781539045492",
      name: "henrry",
    },
  },

  support: {
    server: "https://dsc.gg/rayo",
  },

  dashboard: {
    DISCORD_CLIENT_ID: "1445959873387954259",
    DISCORD_CLIENT_SECRET: "mW3i-rhAb1TnPkW77_u71pnlHjeuv3Sv",
    REDIRECT_URI: "http://localhost:8080/auth/callback",
    DASHBOARD_PORT: 8080,
    NODE_ENV: "development",
  },

  GeniusClientID: process.env.GENIUS_CLIENT_ID || "e4bbi0V44i580IyXrOpoySq4jmrVf0TPzaEYz4EL01AzXdlHWMYeZ4UcSZu-A4TE",
  GeniusClientSecret: process.env.GENIUS_CLIENT_SECRET || "rCWqnjnJS9rCyJbxqQu1qcyUZUoVR1drHX8N_sJ9mEqZ7XV-K1S7bODhtDaE8Xxe69hfC8HkMhlGlnV4dO0SeA",
  GeniusAccessToken: process.env.GENIUS_ACCESS_TOKEN || "PhxTRJfPG3gkYD15WCaU5UKIzzuiixSBX-P5YWA8G3hwLpx0tQ2Uzz7pdhPXBBGu",
};

function parseBoolean(value) {
  if (typeof value === "string") {
    value = value.trim().toLowerCase();
  }
  switch (value) {
    case true:
    case "true":
      return true;
    default:
      return false;
  }
}
