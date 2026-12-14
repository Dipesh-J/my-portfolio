// Embed readable source during compilation, before the production minifier runs.
const { createMacro } = require("babel-plugin-macros");
const fs = require("fs");
const path = require("path");

module.exports = createMacro(({ references, babel }) => {
  for (const ref of references.default) {
    const call = ref.parentPath;
    const name = call.node.arguments[0].value;
    const file = path.join(__dirname, "components/projects", name);
    call.replaceWith(babel.types.stringLiteral(fs.readFileSync(file, "utf8")));
  }
});
