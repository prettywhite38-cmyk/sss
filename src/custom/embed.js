/** @format */

const { EmbedBuilder } = require("discord.js");

module.exports = (color) => {
  return class extends EmbedBuilder {
    constructor(data = {}) {
      super(data);
      this.setColor(color);
    }
  };
};
