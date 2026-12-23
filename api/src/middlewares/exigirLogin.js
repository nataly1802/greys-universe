// Só deixa passar quem fez login. O id vem da sessão guardada no servidor,
// nunca do que a página envia.
function exigirLogin(req, res, next) {
    if (req.session.idUsuario == null) {
        res.status(401).send("Faça login para continuar.");
    } else {
        next();
    }
}

module.exports = exigirLogin;
