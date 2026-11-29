var database = require("../database/config");

function registrar(idUsuario, fkPersonagem, fkElemento, respostas) {
    var sqlTentativa = `
        INSERT INTO tentativa_quiz (fk_usuario, fk_personagem, fk_elemento)
        VALUES (${idUsuario}, ${fkPersonagem}, ${fkElemento});
    `;

    return database.executar(sqlTentativa).then(function (resultado) {
        var idTentativa = resultado.insertId;

        var sqlRespostas = `
            INSERT INTO resposta (fk_tentativa_quiz, fk_pergunta, acertou) VALUES
            (${idTentativa}, 1, ${respostas[0]}),
            (${idTentativa}, 2, ${respostas[1]}),
            (${idTentativa}, 3, ${respostas[2]}),
            (${idTentativa}, 4, ${respostas[3]}),
            (${idTentativa}, 5, ${respostas[4]});
        `;

        return database.executar(sqlRespostas);
    });
}

function buscarKpis() {
    var instrucaoSql = `
        SELECT 
            COUNT(DISTINCT t.id) AS total_participacoes,
            IFNULL(ROUND(SUM(r.acertou) / COUNT(DISTINCT t.id), 1), 0) AS media_acertos
        FROM tentativa_quiz t
        LEFT JOIN resposta r ON r.fk_tentativa_quiz = t.id;
    `;
    return database.executar(instrucaoSql);
}

function buscarRankingPersonagens() {
    var instrucaoSql = `
        SELECT 
            p.nome AS personagem_favorita,
            COUNT(*) AS total_votos,
            ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM tentativa_quiz)), 0) AS porcentagem
        FROM tentativa_quiz t
        JOIN personagem p ON t.fk_personagem = p.id
        GROUP BY p.id, p.nome
        ORDER BY total_votos DESC;
    `;
    return database.executar(instrucaoSql);
}

function buscarRankingElementos() {
    var instrucaoSql = `
        SELECT 
            e.descricao AS elemento_marcante,
            COUNT(*) AS total_votos,
            ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM tentativa_quiz)), 0) AS porcentagem
        FROM tentativa_quiz t
        JOIN elemento e ON t.fk_elemento = e.id
        GROUP BY e.id, e.descricao
        ORDER BY total_votos DESC;
    `;
    return database.executar(instrucaoSql);
}

function buscarResumoUsuario(idUsuario) {
    var instrucaoSql = `
        SELECT 
            t.id,
            IFNULL(SUM(r.acertou), 0) AS pontos
        FROM tentativa_quiz t
        LEFT JOIN resposta r ON r.fk_tentativa_quiz = t.id
        WHERE t.fk_usuario = ${idUsuario}
        GROUP BY t.id
        ORDER BY pontos DESC;
    `;
    return database.executar(instrucaoSql);
}

function buscarUltimaEscolhaUsuario(idUsuario) {
    var instrucaoSql = `
        SELECT 
            p.nome AS ultima_personagem,
            e.descricao AS ultimo_elemento
        FROM tentativa_quiz t
        JOIN personagem p ON t.fk_personagem = p.id
        JOIN elemento e ON t.fk_elemento = e.id
        WHERE t.fk_usuario = ${idUsuario}
        ORDER BY t.id DESC
        LIMIT 1;
    `;
    return database.executar(instrucaoSql);
}

module.exports = {
    registrar,
    buscarKpis,
    buscarRankingPersonagens,
    buscarRankingElementos,
    buscarResumoUsuario,
    buscarUltimaEscolhaUsuario
};