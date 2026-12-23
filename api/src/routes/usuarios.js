let express = require("express");
let router = express.Router();

let usuarioController = require("../controllers/usuarioController");
let exigirLogin = require("../middlewares/exigirLogin");

router.post("/cadastrar", function (req, res) {
    usuarioController.cadastrar(req, res);
});

router.post("/autenticar", function (req, res) {
    usuarioController.autenticar(req, res);
});

router.post("/sair", function (req, res) {
    usuarioController.sair(req, res);
});

router.post("/atualizarPersonagem", exigirLogin, function (req, res) {
    usuarioController.atualizarPersonagem(req, res);
});

module.exports = router;