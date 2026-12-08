// Preço do orçamento — UMA conta para o editor e para o PDF.
//
// POR QUE ISSO EXISTE
// O total era calculado em dois lugares do App.jsx: no editor (o que aparece
// na aba Valor e vai gravado em `tot`, que alimenta CRM, contrato e financeiro)
// e dentro do QP (o que sai no PDF para o cliente). As duas cópias já tinham se
// separado: o plano de corte da manta armada do editor respeitava o "aproveitar
// a tira" e o do PDF não — e o interruptor nem era gravado no orçamento.
// Medido em 24/09: em 7,8% das piscinas com prainha em manta armada (6-10 m ×
// 3-5 m, prainha de 1,0 a 2,5 m), ligar o aproveitamento baixava 5 a 8 m² no
// editor enquanto o PDF cobrava a manta inteira.
//
// Com uma função só, o número da tela e o do PDF não têm como divergir.
//
// Tudo aqui é puro (sem React): testado em __tests__/orcamento.test.mjs.

import { MANTA, planoManta, facesRetangulo, facesComPrainha, facesComBanco, facesDoContorno, cortarChaoContorno } from "./manta.js";
import { contornoEfetivo, medirDesenho } from "./formas.js";
import { bancoCfg } from "./banco.js";
import { planoTriangular } from "./triangular.js";
import { contornoOitavada } from "./formatos.js";
import { planoCircular } from "./circular.js";
import { calcA } from "./areas.js";
import { pontaCfg, planoNiveis } from "./niveis.js";
import { parseMoney } from "../services/dinheiro.js";

const num = (v) => parseFloat(String(v ?? "").replace(",", ".")) || 0;

// Spa externo no plano de corte da MANTA: até aqui o plano usava só comp×larg
// da piscina e o spa não saía da bobina — a manta vinha igual com e sem spa.
// O motor já sabe cortar anexo encostado (motor/manta.js, anexoExterno): a face
// que encosta não é parede, é linha de solda. Quando o spa é tanque SEPARADO
// essa face existe dos dois lados, então a divisória entra como parede extra.
// `spa.faixaUnica`: as paredes do spa numa peça só, vincada nos cantos — só
// com a estrutura no esquadro, igual à cinta da prainha.
export function spaDaManta(spa, L, W, D, { esquadro = true } = {}) {
  const sL = num(spa?.length), sW = num(spa?.width), sD = num(spa?.depth);
  if (!(spa?.on && sL > 0 && sW > 0 && sD > 0)) return { anexos: [], facesExtra: [] };
  const lado = (spa.side === "left" || spa.side === "right") ? W : L;
  const cont = Math.min(sL, lado || sL);
  return {
    anexos: [{ nome: "Spa", comp: cont, larg: sW, prof: sD, encaixe: "lado",
      faixaUnica: !!spa.faixaUnica && esquadro }],
    facesExtra: spa.integrado === true ? [] : [{ nome: "Divisória do spa", comp: cont, prof: sD }],
  };
}

/**
 * Plano de corte da manta armada 1,5 mm para o orçamento.
 *
 * Só a manta é orçada por plano de corte de bobina; quem chama decide se o
 * vinil é manta (o vinil 0,7/0,8 segue por área e não passa por aqui).
 *
 * @param {object} o      { pool, poolFmt, spa, wMode, desenho }
 * @param {object} ar     resultado do calcA para o mesmo orçamento
 * @param {object} [opts] { aproveitarSobra } — a tira que sobra da última faixa;
 *   { bobina: {largura, comprimento} } — outra bobina que não a 1,55 × 25 (a
 *   calculadora Corte da Manta tem o catálogo dos fabricantes);
 *   { anexos } — anexos externos (prainha externa, banco, plataforma), de lado
 *   ou de canto, no formato de manta.js; a Corte da Manta já tinha e o
 *   orçamento não usa
 * @returns {object|null} o plano, ou null quando não há medida para cortar
 */
export function planoMantaDoOrcamento({ pool, poolFmt, spa, wMode, desenho }, ar, { aproveitarSobra = false, bobina = null, anexos: anexosExtra = [] } = {}) {
  const cfg = bobina && bobina.largura > 0
    ? { ...MANTA, larguraBobina: bobina.largura, comprimentoBobina: bobina.comprimento > 0 ? bobina.comprimento : MANTA.comprimentoBobina }
    : MANTA;
  // Medida que não fecha (motor/areas.js zerou a área e disse por quê): sem
  // plano de corte também. Na manta armada o preço sai do PLANO, não da área —
  // se o plano seguisse existindo, o total não zeraria junto com a área.
  if (ar?.invalido) return null;
  pool = pool || {};
  const L = num(pool.length), W = num(pool.width);
  const D = ar?.depthInfo?.avg || num(pool.depth);
  if (!(L > 0 && W > 0 && D > 0)) return null;
  // Fundo inclinado: a parede sai pela altura que ela tem, não pela média
  // (achado 4.2b da planta de obra, corrigido em 26/10/2026). A rampa começa
  // onde o fundo começa — depois da prainha ou dos degraus — e termina na
  // testeira funda. Paredes que contornam a piscina inteira (redonda,
  // triangular, oitavada) saem na altura da parte funda.
  const dMin = num(pool.depthMin), dMax = num(pool.depthMax);
  const rampa = dMin > 0 && dMax > 0 && dMin !== dMax
    ? { raso: Math.min(dMin, dMax), fundo: Math.max(dMin, dMax) } : null;
  const Dparede = rampa ? rampa.fundo : D;
  const praiC = poolFmt === "Com prainha" ? num(pool.prainhaComp) : 0;
  const praiP = num(pool.prainhaProf);
  const perimetro = parseFloat(ar?.perim) || 0;
  const areaReal = parseFloat(ar?.tot) || 0;
  const esquadro = (wMode || "regular") !== "irregular";

  // desenho livre / formato irregular: as faixas seguem o contorno real
  const contorno = desenho && (desenho.vertices || []).length >= 3 ? contornoEfetivo(desenho) : null;
  if (contorno && contorno.length >= 3) {
    const chao = cortarChaoContorno(contorno, cfg, "Chão · desenho");
    // parede trecho a trecho, na profundidade de quem encosta nela, e o degrau
    // interno (prainha, escada) como espelho — achado 4.2a, 26/10/2026
    const md = medirDesenho(desenho, D, rampa);
    const paredes = md
      ? [
        ...md.trechosParede.filter((t) => t.comp >= 0.05).map((t, i) => ({
          nome: `Parede ${i + 1}`, comp: +t.comp.toFixed(2), prof: +t.prof.toFixed(3), profMedia: t.profMedia,
          ...(t.prof - t.raso > 1e-6 ? { rampa: { de: +t.raso.toFixed(2), ate: +t.prof.toFixed(2) } } : {}),
        })),
        ...md.trechosEspelho.filter((t) => t.comp >= 0.05).map((t, i) => ({
          nome: `Espelho ${i + 1}`, comp: +t.comp.toFixed(2), prof: +t.prof.toFixed(3), profMedia: t.profMedia,
        })),
      ]
      : facesDoContorno(contorno, D);
    const spC = spaDaManta(spa, L, W, D, { esquadro });
    const base = planoManta({ comp: L, larg: W, prof: D, perimetro, areaReal,
      faces: [...paredes, ...spC.facesExtra], anexos: [...spC.anexos, ...anexosExtra], aproveitarSobra }, cfg);
    // troca o chão retangular pelo chão que acompanha o desenho
    const diff = chao.metrosLineares - base.chao.metrosLineares;
    return { ...base, chao: { partes: [chao], metrosLineares: chao.metrosLineares,
      emendas: chao.emendas, soldaLinear: chao.soldaLinear },
      metrosLineares: +(base.metrosLineares + diff).toFixed(2),
      areaCobravel: +(base.areaCobravel + diff * cfg.larguraBobina).toFixed(2), contorno: true };
  }

  // PONTA EM NÍVEIS (degraus + prainha) tem plano próprio, com as regras que o
  // Marcos passou em 24/10/2026: espelhos primeiro, paredes de pé em escada
  // inteiras e recortadas, pisadas estreitas lado a lado na mesma passada, e a
  // opção de uma faixa só rodeando (lateral + fundo + lateral). A faixa única
  // só vale com a estrutura no esquadro — fora de esquadro a manta não vinca.
  const ponta = pontaCfg(pool, poolFmt, L, W, D);
  if (ponta && !ponta.erro) {
    const sp = spaDaManta(spa, L, W, D, { esquadro });
    return planoNiveis({
      L, W, D, ponta, rampa,
      faixaUnica: !!pool.paredeFaixaUnica && (wMode || "regular") !== "irregular",
      areaReal, anexos: [...sp.anexos, ...anexosExtra], facesExtra: sp.facesExtra,
    }, cfg);
  }
  if (ponta?.erro) return null;

  // TRIANGULAR tem plano próprio: paredes e chão não saem de comprimento ×
  // largura, e o ninho (costas + espelho do mesmo lado) muda a bobina. A
  // OITAVADA com banco usa o mesmo caminho sobre o contorno de 8 lados.
  if (poolFmt === "Triangular" || (poolFmt === "Oitavada" && pool.bancoOn)) {
    const banco = pool.bancoOn ? { larg: num(pool.bancoLarg), prof: num(pool.bancoProf) } : null;
    const pt = poolFmt === "Triangular"
      ? planoTriangular({ a: num(pool.triA), b: num(pool.triB), c: num(pool.triC), prof: Dparede, banco }, cfg)
      : planoTriangular({ contorno: contornoOitavada(L, W, num(pool.chanfro)), prof: Dparede, banco }, cfg);
    return pt.erro ? null : pt;
  }

  // CIRCULAR na regra do Marcos (23/09): parede é uma TIRA contornando até
  // fechar, e o plano horizontal sai do QUADRADO que envolve.
  if (poolFmt === "Circular") {
    const pc = planoCircular({ diametro: num(pool.diametro), prof: Dparede,
      banco: pool.bancoOn ? { larg: num(pool.bancoLarg), prof: num(pool.bancoProf) } : null }, cfg);
    return pc.erro ? null : pc;
  }

  // BANCO LATERAL muda a lista de paredes: o degrau corre no sentido do
  // comprimento, então a lateral do banco vira espelho + testeira do banco e
  // as testeiras saem com recorte. Prainha manda mais alto porque o plano
  // dela já existe e as duas juntas ainda não foram levantadas na obra.
  const bcM = bancoCfg(pool, poolFmt, L, W, D);
  const faces = praiC > 0 && praiC < L
    ? facesComPrainha(L, W, D, praiC, Math.min(praiP > 0 ? praiP : D * 0.25, Math.max(D - 0.05, 0.05)),
      { prainhaCorrida: (wMode || "regular") !== "irregular", rampa })
    : (bcM && bcM.medida
      ? facesComBanco(L, W, D, bcM.larg, bcM.prof, bcM.niveis, rampa)
      : facesRetangulo(L, W, D, rampa));
  const sp = spaDaManta(spa, L, W, D, { esquadro });
  return planoManta({ comp: L, larg: W, prof: D, perimetro, areaReal, praiComp: praiC,
    faces: [...faces, ...sp.facesExtra], anexos: [...sp.anexos, ...anexosExtra], aproveitarSobra }, cfg);
}

/**
 * Quantidade que multiplica o preço de cada item.
 *   m²    área da piscina — ou, com manta armada, a MANTA CORTADA (o que sai
 *         da bobina: solda, dobras e a largura perdida ao lado de peça baixa)
 *   chao  só o fundo (manta acrílica) — com manta armada, as faixas do chão
 *   ml    perímetro
 *   solda metros de solda (só manta armada)
 *   un    a quantidade digitada
 */
export function quantidadeEfetiva(item, ar, manta) {
  if (item.un === "m²") return manta ? manta.areaCobravel : (parseFloat(ar?.tot) || 0);
  if (item.un === "chao") return manta ? +(manta.chao.metrosLineares * 1.55).toFixed(2) : (parseFloat(ar?.chaoTot) || 0);
  if (item.un === "ml") return parseFloat(ar?.perim) || 0;
  if (item.un === "solda") return manta ? manta.solda.total : 0;
  return item.q || 0;
}

/**
 * Custo, venda e total. `totOv` (valor final digitado) manda sobre o calculado,
 * e a mão de obra só entra no calculado — igual sempre foi.
 */
export function totalDoOrcamento({ items, ar, manta, mo, totOv }) {
  const inc = (items || []).filter((i) => i.on);
  const q = (i) => quantidadeEfetiva(i, ar, manta);
  const custo = inc.reduce((s, i) => s + q(i) * (i.c || 0), 0);
  const venda = inc.reduce((s, i) => s + q(i) * (i.c || 0) * (1 + (i.m || 0) / 100), 0);
  const calculado = venda + parseMoney(mo);
  return { custo, venda, calculado, total: parseMoney(totOv) || calculado };
}

/**
 * O total que um orçamento GRAVADO dá hoje, com o motor atual — o mesmo
 * caminho do PDF. `armada` vem de quem conhece o catálogo de vinil (App.jsx).
 */
export function totalDeHoje(d, armada) {
  const pool = d.pool || { length: "0", width: "0", depth: "0" };
  const spa = d.spa || { on: false, length: "0", width: "0", depth: "0" };
  const ar = calcA(pool, spa, d.wMode || "regular", d.walls || [], d.poolFmt, d.extras || [], d.spaType, d.desenho);
  const manta = armada
    ? planoMantaDoOrcamento({ pool, poolFmt: d.poolFmt, spa, wMode: d.wMode || "regular", desenho: d.desenho }, ar, { aproveitarSobra: !!d.mantaAproveita })
    : null;
  return totalDoOrcamento({ items: d.items, ar, manta, mo: d.mo, totOv: d.totOv }).total;
}

/**
 * O preço deste orçamento mudou desde que foi salvo?
 *
 * POR QUE EXISTE
 * Orçamento salvo não congela o preço: reabrir recalcula com o motor de hoje.
 * Medido em 24/09 renderizando o PDF dos 208 orçamentos: 12 dariam outro valor
 * se o PDF fosse gerado de novo (de −R$ 82 a +R$ 6.179) — 8 deles de manta
 * armada de agosto, porque a manta passou a ser cobrada pelo que sai da bobina
 * e não pela superfície. Sete estão em orçamento ou negociação. Quem já mandou
 * PDF para o cliente não pode ver o número mudar sozinho — mas a regra nova
 * pode estar certa para quem ainda vai receber. Então não se decide aqui: só
 * se avisa.
 *
 * @returns {{salvo:number, agora:number}|null}  null quando não há o que avisar
 */
export function precoMudou(q, armada) {
  if (!q?.data?.items || q.manual) return null; // registro manual não tem cálculo
  const salvo = parseFloat(q.tot) || 0;
  if (!(salvo > 0)) return null;
  const agora = totalDeHoje(q.data, armada);
  return Math.abs(agora - salvo) >= 1 ? { salvo, agora } : null;
}

/**
 * As medidas da piscina numa linha, do jeito que cada formato é descrito.
 *
 * Circular e triangular não mostram comprimento × largura na tela, mas o
 * estado do editor continua com eles (nasce 10,00 × 4,00). O resumo gravado
 * em `ps` (lista de Salvos e mensagem de WhatsApp) e o PDF simples do pipeline
 * saíam com essas medidas escondidas: uma redonda de 4 m ia para o cliente
 * como "10.00x4.00x1.40".
 */
export function resumoMedidas(poolFmt, pool, sep = "x") {
  const p = pool || {};
  if (poolFmt === "Triangular") return `${p.triA}/${p.triB}/${p.triC}${sep}${p.depth}`;
  if (poolFmt === "Circular") return `Ø${p.diametro}${sep}${p.depth}`;
  return `${p.length}${sep}${p.width}${sep}${p.depth}`;
}

/**
 * Área e perímetro que a BAIXA DE ESTOQUE usa ao fechar — a mesma conta do
 * orçamento (calcA), não um retângulo comprimento × largura × profundidade.
 *
 * Medido em 24/09 em 204 orçamentos: 66 mudam de sugestão. Com só raso e fundo
 * preenchidos (profundidade vazia), a conta antiga zerava as paredes — dois
 * orçamentos fechados sugeriam 56 m² de vinil para uma piscina que leva 104.
 * Spa, prainha, banco, desenho livre, redonda e triângulo nunca entravam.
 *
 * @returns {{areaTotal:number, areaChao:number, perim:number, semMedida:string|null}}
 *   `semMedida` diz por que não dá para sugerir quantidade (medida que não fecha)
 */
export function medidasParaEstoque(d) {
  const ar = calcA(d?.pool || {}, d?.spa || { on: false }, d?.wMode || "regular", d?.walls || [],
    d?.poolFmt, d?.extras || [], d?.spaType, d?.desenho);
  const areaTotal = parseFloat(ar.tot) || 0;
  return {
    areaTotal,
    areaChao: parseFloat(ar.chaoTot) || 0,
    perim: parseFloat(ar.perim) || 0,
    semMedida: ar.invalido || (areaTotal > 0 ? null : "Orçamento sem medida da piscina"),
  };
}

/**
 * Valores das condições de pagamento a partir do total.
 *
 * Zero é valor de verdade: "entrada 0% + saldo 100%" existe na base. O PDF
 * fazia `pay.entPct || 50` e mostrava "0% + 100%" com uma entrada de 50% do
 * total — as duas parcelas somavam 150%.
 *
 * `midPct` é a parcela do meio (construção: 50% + 30% + 20%). Orçamento
 * salvo antes dela não tem o campo e continua em duas parcelas.
 */
export function condicoesPagamento(total, pay) {
  const p = (v, padrao) => { const n = parseFloat(v); return Number.isFinite(n) ? n : padrao; };
  const pixD = p(pay?.pixD, 0), btcD = p(pay?.btcD, 0);
  const entPct = p(pay?.entPct, 50), midPct = p(pay?.midPct, 0), balPct = p(pay?.balPct, 50);
  const noFee = p(pay?.noFee, 1) || 1;
  return {
    pix: total * (1 - pixD / 100),
    btc: total * (1 - btcD / 100),
    ent: total * entPct / 100,
    mid: total * midPct / 100,
    bal: total * balPct / 100,
    inst: total / noFee,
    entPct, midPct, balPct,
  };
}

/**
 * Formas de pagamento oferecidas em cada serviço, na ordem em que aparecem.
 *
 * Construção (Marcos, 07/12/2026): sem desconto à vista e sem Bitcoin. Ficam o
 * parcelado da obra, como primeira opção, e o cartão. Os percentuais de Pix e
 * Bitcoin continuam gravados no orçamento; só deixam de ser oferecidos.
 */
export function formasPagamento(svcType) {
  return svcType === "construcao" ? ["parcelado", "cartao"] : ["pix", "parcelado", "cartao", "btc"];
}

/**
 * Parcelas da construção com o momento de cada uma (50% + 30% + 20%).
 * Orçamento antigo, sem a parcela do meio, continua saindo em duas.
 */
export function parcelasDaObra(total, pay) {
  const c = condicoesPagamento(total, pay);
  return [
    { pct: c.entPct, valor: c.ent, quando: "de entrada" },
    { pct: c.midPct, valor: c.mid, quando: "do meio da obra para a frente" },
    { pct: c.balPct, valor: c.bal, quando: "no final da obra" },
  ].filter((p) => p.pct > 0);
}
