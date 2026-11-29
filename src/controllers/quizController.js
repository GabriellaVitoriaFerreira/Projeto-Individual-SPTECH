var quizModel = require("../models/quizModel");

function registrar(req, res) {
    var idUsuario = req.body.idUsuarioServer;
    var respostas = [
        req.body.q1Server,
        req.body.q2Server,
        req.body.q3Server,
        req.body.q4Server,
        req.body.q5Server
    ];
    var fkPersonagem = req.body.fkPersonagemServer;
    var fkElemento = req.body.fkElementoServer;

    if (idUsuario == undefined || fkPersonagem == undefined || fkElemento == undefined) {
        res.status(400).send("Dados obrigatórios estão undefined!");
    } else {
        quizModel.registrar(idUsuario, fkPersonagem, fkElemento, respostas)
            .then(function (resultado) {
                res.status(200).json(resultado);
            })
            .catch(function (erro) {
                console.log("Houve um erro ao registrar o quiz: ", erro.sqlMessage);
                res.status(500).json(erro.sqlMessage);
            });
    }
}

function obterDadosDashboard(req, res) {
    Promise.all([
        quizModel.buscarKpis(),
        quizModel.buscarRankingPersonagens(),
        quizModel.buscarRankingElementos()
    ])
        .then(function ([kpis, personagens, elementos]) {
            res.status(200).json({
                kpis: kpis[0],
                personagens: personagens,
                elementos: elementos
            });
        })
        .catch(function (erro) {
            console.log("Erro ao buscar dados da dashboard:", erro.sqlMessage);
            res.status(500).json(erro.sqlMessage);
        });
}

function obterHistoricoUsuario(req, res) {
    var idUsuario = req.params.idUsuario;

    if (idUsuario == undefined) {
        res.status(400).send("O idUsuario está undefined!");
    } else {
        Promise.all([
            quizModel.buscarResumoUsuario(idUsuario),
            quizModel.buscarUltimaEscolhaUsuario(idUsuario)
        ])
            .then(function ([resumo, ultimaEscolha]) {
                res.status(200).json({
                    total_tentativas: resumo.length,
                    melhor_pontuacao: resumo.length > 0 ? resumo[0].pontos : 0,
                    ultima_personagem: ultimaEscolha.length > 0 ? ultimaEscolha[0].ultima_personagem : null,
                    ultimo_elemento: ultimaEscolha.length > 0 ? ultimaEscolha[0].ultimo_elemento : null
                });
            })
            .catch(function (erro) {
                console.log("Erro ao buscar histórico do usuário:", erro.sqlMessage);
                res.status(500).json(erro.sqlMessage);
            });
    }
}

module.exports = {
    registrar,
    obterDadosDashboard,
    obterHistoricoUsuario
};