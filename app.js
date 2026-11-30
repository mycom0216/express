const express = require("express");
const path = require("node:path");
const router = require("./router/router");

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));
app.use(router);

if (require.main === module) {
    app.listen(process.env.PORT || 3001);
}

module.exports = app;
