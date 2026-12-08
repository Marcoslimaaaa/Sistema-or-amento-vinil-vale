// Itens com que um orçamento de CONSTRUÇÃO nasce: a lista completa, para o Marcos
// só desmarcar na caixinha (pedido dele, 07/12/2026).
//
//   g    = grupo que aparece como título na aba Custos
//   pl   = peça da planta que manda na linha (motor/sistemas.js): mudou lá, muda aqui
//   auto = linha que escolhe o modelo sozinha (filtro pelo volume, bomba pelos bicos)
//
// Os ids 1, 2, 3, 15 e 30 a 32 são usados por aplicarItensVinil (App.jsx): não mudar.
// Água quente e cascata vêm desmarcadas: aparecem em poucas obras, e marcar a
// caixinha já liga o sistema inteiro (bico, ralos e bomba).
export function itensObra() {
  const l = (id, g, n, q, c, nt, resto = {}) => ({ id, n, q, c, m: 0, nt, on: true, un: "un", g, ...resto });
  const R = "Revestimento", F = "Filtragem", H = "Hidromassagem", A = "Água quente", C = "Cascata", I = "Iluminação", O = "Obra";
  return [
    l(1, R, "Vinil ACQUALINER", 1, 0, "Resistência até 32°C · Estampa à escolha", { un: "m²" }),
    l(2, R, "Manta Acrílica 0,6mm", 1, 20, "só chão", { un: "chao" }),
    l(3, R, "Perfil Rígido", 1, 20, "", { un: "ml" }),
    l(15, R, "Kit Flangeamento", 1, 39.67, "Perfil p/ dispositivos"),
    l(4, F, "Filtro Império IP60", 1, 1586, "com bomba de 1 CV", { auto: "filtro", conj: "ip60" }),
    l(5, F, "Dreno Fundo", 2, 74.90, "Sibrape", { pl: "dreno" }),
    l(6, F, "Disp. Retorno 2pol", 2, 22.90, "", { pl: "retorno" }),
    l(7, F, "Disp. Aspiração 2pol", 1, 22.90, "", { pl: "aspiracao" }),
    l(18, F, "Disp. Nível 2pol", 1, 22.90, "", { pl: "nivelador" }),
    l(8, F, "Skimmer Reto 30cm", 1, 194.90, "Sibrape", { pl: "skimmer" }),
    l(12, F, "Kit aspiração completo", 1, 0, ""),
    l(20, H, "Disp. Hidro 2pol", 4, 39.90, "", { pl: "hidro" }),
    l(21, H, "Ralo de fundo da hidro", 2, 74.90, "sucção só da hidro", { pl: "drenoHidro" }),
    l(22, H, "Bomba da hidro 1,5 CV", 1, 1835, "Sodramar BHGW 150, só da hidro", { pl: "bombaHidro", auto: "bomba", conj: "bhgw150", uso: "só da hidro" }),
    l(23, A, "Retorno água quente", 2, 50, "", { pl: "retornoQuente", on: false }),
    l(24, A, "Ralo água quente", 2, 100, "sucção só do aquecimento", { pl: "drenoQuente", on: false }),
    l(25, A, "Bomba do aquecimento 3/4 CV", 1, 956.20, "Sodramar BMC-75, só do aquecimento", { pl: "bombaQuente", auto: "bomba", conj: "bmc75", uso: "só do aquecimento", on: false }),
    l(26, C, "Cascata", 1, 400, "", { pl: "cascata", on: false }),
    l(27, C, "Ralo da cascata", 2, 74.90, "sucção só da cascata", { pl: "drenoCascata", on: false }),
    l(28, C, "Bomba da cascata 3/4 CV", 1, 956.20, "Sodramar BMC-75, só da cascata", { pl: "bombaCascata", auto: "bomba", conj: "bmc75", uso: "só da cascata", on: false }),
    l(9, I, "Refletor Império RGB", 4, 59.99, "", { pl: "refletor" }),
    l(10, I, "Nicho LED", 4, 17.90, "", { pl: "nicho" }),
    l(19, I, "Cx Passagem Inox", 4, 19.90, "", { pl: "caixa" }),
    l(11, I, "Controladora LuxPool", 1, 199, "", { pl: "controladora" }),
    l(13, O, "Projeto 3D", 1, 0, ""),
    l(16, O, "Mão de obra pedreiro", 1, 0, "Alvenaria da piscina"),
    l(17, O, "Escavação com máquina", 1, 0, "Retroescavadeira"),
    l(14, O, "Mão de obra completa", 1, 0, "Início ao acabamento"),
  ];
}
