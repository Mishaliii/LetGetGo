const baseConfig = require("@letgetgo/config/eslint/base.js");

module.exports = {
  ...baseConfig,
  parserOptions: {
    tsconfigRootDir: __dirname,
    project: ["./tsconfig.json"]
  }
};
