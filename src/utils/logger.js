/** @format */

const colors = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  white: "\x1b[37m",
};

const getTimestamp = () => {
  const now = new Date();
  return now.toLocaleString("en-US", {
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

module.exports = {
  log: (message, type = "info") => {
    const timestamp = getTimestamp();
    let color;
    let label;

    switch (type) {
      case "ready":
        color = colors.green;
        label = "READY";
        break;
      case "error":
        color = colors.red;
        label = "ERROR";
        break;
      case "warn":
        color = colors.yellow;
        label = "WARN";
        break;
      case "debug":
        color = colors.magenta;
        label = "DEBUG";
        break;
      case "cmd":
        color = colors.cyan;
        label = "CMD";
        break;
      default:
        color = colors.blue;
        label = "INFO";
    }

    console.log(`${color}[${timestamp}] [${label}]${colors.reset} ${message}`);
  },
};
