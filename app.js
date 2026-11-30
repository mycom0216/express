const express = require("express");
const path = require("node:path");
const app = express();
app.disable("x-powered-by");
app.use(express.urlencoded({ extended: false, limit: "16kb" }));
app.use(express.static(path.join(__dirname, "public")));
app.use(require("./router/router.js"));

if (require.main === module) {
    const port = process.env.PORT || 3001;
    app.listen(port, () => console.log("Listening on port " + port));
}
module.exports = app;
