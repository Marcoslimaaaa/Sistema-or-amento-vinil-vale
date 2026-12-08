// Itens com que um orçamento de CONSTRUÇÃO nasce: a lista completa, para o Marcos
// só desmarcar na caixinha (pedido dele, 07/12/2026).
//
//   g    = grupo que aparece como título na aba Custos
//   pl   = peça da planta que manda na linha (motor/sistemas.js): mudou lá, muda aqui
//   auto = linha que escolhe o modelo sozinha (filtro pelo volume, bomba pelos bicos)
//   taxa = mão de obra preenchida pela área (motor/precoBase.js)
//   ref  = preço normal da linha; longe dele, a tela pede para conferir
//
// Preços: construções de novembro e dezembro de 2026 (motor/precoBase.js).
// Os ids 1, 2, 3 e 30 a 32 são usados por aplicarItensVinil (motor/itensVinil.js): não mudar.
// Água quente e cascata vêm desmarcadas: aparecem em poucas obras, e marcar a
// caixinha já liga o sistema inteiro (bico, ralos e bomba). Kit flangeamento,
// selante, areia e remoção de fibra também, pelo mesmo motivo (2 ou 3 em 16).
import { TAXA, maoDeObra } from "../motor/precoBase.js";
import { PRECO_OBRA } from "../motor/itensVinil.js";

const AREA_INICIAL = 79.2; // 10 × 4 × 1,40, a piscina com que o editor abre
const porArea = (taxa) => ({ taxa, area: AREA_INICIAL });

export function itensObra() {
  const l = (id, g, n, q, c, nt, resto = {}) => ({ id, n, q, c, m: 0, nt, on: true, un: "un", g, ...resto });
  const R = "Revestimento", F = "Filtragem", H = "Hidromassagem", A = "Água quente", C = "Cascata", I = "Iluminação", O = "Obra";
  return [
    l(1, R, "Vinil ACQUALINER", 1, PRECO_OBRA.vinil, "Resistência até 32°C · Estampa à escolha", { un: "m²" }),
    l(2, R, "Manta Acrílica 0,6mm", 1, 20, "só chão", { un: "chao" }),
    l(3, R, "Perfil Rígido", 1, 20, "", { un: "ml" }),
    l(15, R, "Kit Flangeamento", 1, 39.67, "Perfil p/ dispositivos", { on: false }),
    l(34, R, "Selante PU", 1, 200, "", { on: false }),
    l(4, F, "Filtro Império IP60", 1, 1586, "com bomba de 1 CV", { auto: "filtro", conj: "ip60" }),
    l(5, F, "Dreno Fundo", 2, 74.90, "Sibrape", { pl: "dreno" }),
    l(6, F, "Disp. Retorno 2pol", 2, 22.90, "", { pl: "retorno" }),
    l(7, F, "Disp. Aspiração 2pol", 1, 22.90, "", { pl: "aspiracao" }),
    l(18, F, "Disp. Nível 2pol", 1, 22.90, "", { pl: "nivelador" }),
    l(8, F, "Skimmer Reto 30cm", 1, 194.90, "Sibrape", { pl: "skimmer" }),
    l(12, F, "Kit aspiração completo", 1, 400, "", { ref: 400 }),
    l(33, F, "Areia p/ Filtro", 4, 35, "Saco 25kg", { on: false }),
    l(20, H, "Disp. Hidro 2pol", 4, 39.90, "", { pl: "hidro" }),
    l(21, H, "Ralo de fundo da hidro", 2, 74.90, "sucção só da hidro", { pl: "drenoHidro" }),
    l(22, H, "Bomba da hidro 1,5 CV", 1, 1780, "Sodramar BHGW 150, só da hidro", { pl: "bombaHidro", auto: "bomba", conj: "bhgw150", uso: "só da hidro" }),
    l(23, A, "Retorno água quente", 2, 50, "", { pl: "retornoQuente", on: false }),
    l(24, A, "Ralo água quente", 2, 100, "sucção só do aquecimento", { pl: "drenoQuente", on: false }),
    l(25, A, "Bomba do aquecimento 3/4 CV", 1, 950, "Sodramar BMC-75, só do aquecimento", { pl: "bombaQuente", auto: "bomba", conj: "bmc75", uso: "só do aquecimento", on: false }),
    l(26, C, "Cascata", 1, 400, "", { pl: "cascata", on: false }),
    l(27, C, "Ralo da cascata", 2, 74.90, "sucção só da cascata", { pl: "drenoCascata", on: false }),
    l(28, C, "Bomba da cascata 3/4 CV", 1, 950, "Sodramar BMC-75, só da cascata", { pl: "bombaCascata", auto: "bomba", conj: "bmc75", uso: "só da cascata", on: false }),
    l(9, I, "Refletor Império RGB", 4, 59.99, "", { pl: "refletor" }),
    l(10, I, "Nicho LED", 4, 17.90, "", { pl: "nicho" }),
    l(19, I, "Cx Passagem Inox", 4, 19.90, "", { pl: "caixa" }),
    l(11, I, "Controladora LuxPool", 1, 199, "", { pl: "controladora" }),
    l(13, O, "Projeto 3D", 1, 200, "", { ref: 200 }),
    l(16, O, "Mão de obra pedreiro", 1, maoDeObra(AREA_INICIAL, TAXA.pedreiro), "Alvenaria da piscina", porArea(TAXA.pedreiro)),
    l(17, O, "Escavação com máquina", 1, 2000, "Retroescavadeira", { ref: 2000 }),
    l(14, O, "Mão de obra completa", 1, maoDeObra(AREA_INICIAL, TAXA.completa), "Início ao acabamento", porArea(TAXA.completa)),
    l(35, O, "Remoção da piscina de fibra", 1, 1000, "", { on: false }),
  ];
}
