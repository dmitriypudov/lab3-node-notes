var express = require("express");
var router = express.Router();

const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const db = new sqlite3.Database(path.join(__dirname, "..", "data.db"));

router.get("/", function (req, res) {
  db.all("SELECT * FROM notes ORDER BY id DESC", (err, notes) => {
    if (err) return res.status(500).send("DB error");
    res.render("index", { notes });
  });
});

router.post("/notes", function (req, res) {
  const text = (req.body.text || "").trim();
  if (!text) return res.redirect("/");
  db.run("INSERT INTO notes(text) VALUES (?)", [text], (err) => {
    if (err) return res.status(500).send("DB error");
    res.redirect("/");
  });
});

router.post("/notes/:id/toggle", function (req, res) {
  const id = Number(req.params.id);
  db.run(
      "UPDATE notes SET done = CASE done WHEN 0 THEN 1 ELSE 0 END WHERE id = ?",
      [id],
      (err) => {
        if (err) return res.status(500).send("DB error");
        res.redirect("/");
      }
  );
});

router.post("/notes/:id/delete", function (req, res) {
  const id = Number(req.params.id);
  db.run("DELETE FROM notes WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).send("DB error");
    res.redirect("/");
  });
});

module.exports = router;

router.get("/api/notes", function (req, res) {
  db.all("SELECT * FROM notes ORDER BY id DESC", (err, notes) => {
    if (err) return res.status(500).json({ error: "DB error" });
    res.json(notes);
  });
});
