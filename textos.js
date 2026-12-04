// ------------------------------------------------------------------
// TEXTOS DA DELEGACIA DE SÃO BENTO DO MATO SECO
// Edite à vontade. Marcadores:
//   {nome}  -> nome da pessoa (vem do subdomínio ou do link)
//   {o}     -> "o" ou "a"       (pres{o} -> preso / presa)
//   {O}     -> "O" ou "A"       (para textos em MAIÚSCULAS)
//   {NOME}  -> nome em MAIÚSCULAS
//   {ele}   -> "ele" ou "ela"
// ------------------------------------------------------------------

module.exports = {
    delegacia: 'Delegacia de Polícia de São Bento do Mato Seco',

    // O "crime". A pessoa que monta a piada pode escolher, sortear ou escrever o próprio.
    crimes: [
        '{nome} furou a fila do quentão da quermesse pela terceira vez, alegando ser parente do padre.',
        '{nome} foi flagrad{o} roubando manga do pé do Seu Valdemar e declarou que "manga que cai na calçada é patrimônio público".',
        '{nome} vendeu rifa de um leitão que já tinha sido comido no churrasco de domingo.',
        '{nome} pegou emprestada a vasilha de pudim da Dona Cida em 2019 e até hoje não devolveu.',
        '{nome} foi peg{o} a 22 km/h de carroça na rua da igreja. O jegue foi liberado por bom comportamento, {nome} não.',
        '{nome} mandou 47 "bom dia" com figurinha de flor no grupo da família antes das 6 da manhã.',
        '{nome} disse "tô chegando" quando ainda estava no banho, com o cabelo cheio de xampu.',
        '{nome} dançou forró agarradinh{o} com o par do sanfoneiro. A sanfona parou. A festa parou. A cidade parou.',
        '{nome} pegou o último pedaço do bolo de fubá da festa e alegou que "tava sem dono".',
        '{nome} começou "só mais uma partida" de dominó na praça. A partida começou em 1998.',
        '{nome} pediu fiado na venda do Seu Lourival com a desculpa de que "o pix tá em manutenção".',
        '{nome} gritou "pega ladrão" para o carteiro, que só estava trazendo a conta de luz atrasada de {nome}.',
        '{nome} soltou rojão às 4 da manhã para comemorar o gol do time... numa reprise.',
        '{nome} chamou o cachorro do delegado de feio. Desacato à autoridade canina.',
        '{nome} cantou "Evidências" no karaokê do bar do Tião e errou a letra no refrão. O povo não perdoou.',
        '{nome} disse que ia "só dar uma passadinha" na casa da tia e ficou para almoço, café, janta e novela.',
        '{nome} colocou uva-passa no arroz da ceia e ainda disse que "dá um toque especial".',
        '{nome} foi flagrad{o} saindo do velório do Seu Juca com 3 coxinhas no bolso.',
        '{nome} marcou o churrasco, confirmou presença de 30 pessoas e levou um pacote de pão de alho.',
        '{nome} assistiu o último capítulo da novela antes de todo mundo e contou o final na fila do posto de saúde.',
    ],

    // Como a pessoa chegou na delegacia (boletim)
    chegadas: [
        'trazid{o} na garupa da bicicleta do Soldado Tonho',
        'trazid{o} na Brasília amarela da delegacia, que só pegou no tranco',
        'que apareceu sozinh{o} achando que era o bingo da paróquia',
        'trazid{o} pela própria mãe, puxad{o} pela orelha',
        'localizad{o} pelo Biscoito, o cão farejador, que estava atrás de uma linguiça',
    ],

    depoimentos: [
        '"Foi o vento, delegado."',
        '"Doutor, eu juro pela minha mãe que eu tava em casa." (A mãe estava junto na cena do crime.)',
        '"Isso aí é coisa da minha prima, ela tem inveja de mim."',
        '"Eu só tava passando."',
        '"Posso ligar pro meu advogado? É meu tio, ele vende queijo."',
        '"Mas todo mundo faz!"',
        '{ele} permaneceu calad{o}, mas a cara entregou tudo.',
        '"Não fui eu, foi meu gêmeo." ({nome} não tem gêmeo.)',
    ],

    penas: [
        'Varrer a praça da matriz durante a novena inteira.',
        'Ouvir o tio contar a piada do pavê 30 vezes sem fazer cara feia.',
        'Cuidar das galinhas do delegado por 3 dias, inclusive da Marizete, que bica.',
        'Empurrar a Brasília da delegacia ladeira acima.',
        'Lavar as panelas da festa junina da escola.',
        'Ficar no grupo da família sem poder silenciar por uma semana.',
        'Ajudar Dona Cida a datilografar 200 boletins na Olivetti.',
        'Dormir na cela do fundo, que é onde o Biscoito dorme.',
    ],

    fiancas: [
        'Uma dúzia de pamonha (meio sal, meio doce).',
        'Um pote de doce de leite caseiro.',
        'Uma galinha caipira (viva e calma).',
        'R$ 2,50 e um pão de queijo.',
        'Um bolo de milho ainda quente.',
        'Uma pipoca da quermesse e um guaraná.',
        'Devolver a vasilha de pudim da Dona Cida.',
    ],

    observacoes: [
        '{ele} alegou inocência, mas estava com a boca suja de farinha.',
        'Caso gravíssimo. Vou resolver depois do cafezinho.',
        'Liberad{o} se prometer não fazer de novo. Mas vai fazer.',
        'Testemunha-chave: Biscoito, o cão. Não quis depor sem linguiça.',
        'A cidade inteira já sabe. A Dona Cida contou no grupo da igreja.',
        'Arquivar na gaveta de baixo, junto com o caso da cabra do prefeito.',
    ],

    // Apelidos para o cartaz de Procura-se
    vulgos: [
        'Mão Leve da Quermesse', 'Terror do Bingo', 'Lambari Ensaboado', 'Pé de Pano do Fiado',
        'Fantasma da Pamonha', 'Furacão do Forró', 'Sorriso de Cuscuz', 'Ligeirinh{o} da Praça',
    ],

    manchetes: [
        'URGENTE: {NOME} FOI PRES{O}!',
        'A CASA CAIU PARA {NOME}',
        '{NOME} PEG{O} NO FLAGRA!',
        'SE ENTREGOU, {NOME}!',
        'PLANTÃO: {NOME} ATRÁS DAS GRADES',
    ],
};
