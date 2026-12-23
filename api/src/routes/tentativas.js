let express = require("express");
let router = express.Router();

let tentativaController = require("../controllers/tentativaController");
let exigirLogin = require("../middlewares/exigirLogin");

router.use(exigirLogin);

router.post("/registrar", function (req, res) {
    tentativaController.registrar(req, res);
});

router.get("/evolucao", function (req, res) {
    tentativaController.buscarEvolucao(req, res);
});

router.get("/media-nivel", function (req, res) {
    tentativaController.buscarMediaPorNivel(req, res);
});

router.get("/kpis", function (req, res) {
    tentativaController.buscarKpis(req, res);
});

router.get("/nivel-concluido", function (req, res) {
    tentativaController.buscarNivelConcluido(req, res);
});

module.exports = router;