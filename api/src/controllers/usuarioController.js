let bcrypt = require("bcryptjs");
let usuarioModel = require("../models/usuarioModel");

function autenticar(req, res) {
    let email = req.body.emailServer;
    let senha = req.body.senhaServer;

    if (email == null) {
        res.status(400).send("Seu email não chegou na API!");
    } else if (senha == null) {
        res.status(400).send("Sua senha não chegou na API!");
    } else {
        usuarioModel.buscarPorEmail(email)
            .then(function (resultado) {
                if (resultado.length == 0) {
                    res.status(403).send("Email e/ou senha inválido(s)");
                } else {
                    let usuario = resultado[0];

                    return bcrypt.compare(String(senha), usuario.senha)
                        .then(function (senhaCorreta) {
                            if (senhaCorreta) {
                                req.session.regenerate(function (erro) {
                                    if (erro) {
                                        console.log("Erro ao criar a sessão: ", erro);
                                        res.status(500).send("Não foi possível fazer login.");
                                        return;
                                    }

                                    req.session.idUsuario = usuario.idUsuario;
                                    res.json({
                                        idUsuario: usuario.idUsuario,
                                        nome: usuario.nome,
                                        email: usuario.email,
                                        fkPersonagem: usuario.fkPersonagem
                                    });
                                });
                            } else {
                                res.status(403).send("Email e/ou senha inválido(s)");
                            }
                        });
                }
            })
            .catch(function (erro) {
                console.log("Erro ao fazer login: ", erro.sqlMessage);
                res.status(500).json(erro.sqlMessage);
            });
    }
}

function sair(req, res) {
    req.session.destroy(function (erro) {
        if (erro) {
            console.log("Erro ao sair: ", erro);
            res.status(500).send("Não foi possível sair.");
        } else {
            res.clearCookie("greys.sessao");
            res.status(204).end();
        }
    });
}

function cadastrar(req, res) {
    let nome = req.body.nomeServer;
    let email = req.body.emailServer;
    let senha = req.body.senhaServer;

    if (nome == null) {
        res.status(400).send("Seu nome não chegou na API!");
    } else if (email == null) {
        res.status(400).send("Seu email não chegou na API!");
    } else if (senha == null) {
        res.status(400).send("Sua senha não chegou na API!");
    } else {
        bcrypt.hash(String(senha), 10)
            .then(function (senhaHash) {
                return usuarioModel.cadastrar(nome, email, senhaHash);
            })
            .then(function (resultado) {
                res.json(resultado);
            })
            .catch(function (erro) {
                console.log("Erro ao cadastrar: ", erro.sqlMessage);
                res.status(500).json(erro.sqlMessage);
            });
    }
}

function atualizarPersonagem(req, res) {
    let idUsuario = req.session.idUsuario;
    let idPersonagem = req.body.idPersonagemServer;

    if (idPersonagem == null) {
        res.status(400).send("O id do personagem não chegou na API!");
    } else {
        usuarioModel.atualizarPersonagem(idUsuario, idPersonagem)
            .then(function (resultado) {
                res.json(resultado);
            })
            .catch(function (erro) {
                console.log("Erro ao escolher personagem: ", erro.sqlMessage);
                res.status(500).json(erro.sqlMessage);
            });
    }
}

module.exports = {
    autenticar,
    sair,
    cadastrar,
    atualizarPersonagem
};