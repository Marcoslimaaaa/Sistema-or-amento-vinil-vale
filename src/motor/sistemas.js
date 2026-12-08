// Sistemas da piscina: cada um com a sua bomba e os seus ralos, e a planta
// mandando nos custos.
//
// REGRA DO MARCOS (07/12/2026): todo orçamento de construção sai no padrão, com
// cada sistema independente. Se o cliente não quiser, dá para dividir: a hidro na
// bomba do filtro, e o retorno aquecido na bomba da hidro.
//
// DE ONDE VÊM AS REGRAS (curso Conexão Hidráulica, aula [minuto])
// - cada sistema com bomba própria: 12.4 [01:07], 12.5 [01:07], 12.7 [00:37]
// - mínimo de 2 ralos por sistema, nunca um só: 5.2 [12:25]
// - hidro com par de ralos próprio, a 1 m do par da filtragem: 15.14 [02:09]-[06:16]
// - aquecimento com bomba e 2 ralos próprios, retorno a 0,30 do fundo: 7.3 [24:45], 12.6 [07:47]
// - cascata com bomba e 2 ralos próprios: 15.11 [03:53]
// - hidro na bomba do filtro é "aquela hidro fraquinha": 4.10 [00:04]
// - bomba que dá 1/4 CV vira 1/3 CV: 7.4 [08:27]
//
// DE ONDE VÊM AS BOMBAS: motor da hidráulica (hidraulica-piscinas), rodado de 4×2 a
// 12×5 com as curvas da Sodramar. Na hidro o tamanho da piscina quase não muda a
// conta: quem manda são os bicos (3,4 m³/h e 8 mca cada).
//
// Orçamento salvo antes disto não tem `sistemas` e não passa por aqui.
// Tudo puro (sem React): testado em __tests__/sistemas.test.mjs.

import { itensObra } from "../data/itensObra.js";

export const SIS_PADRAO = {
  hidro: "propria",    // "propria" | "filtro"
  quente: "propria",   // "propria" | "hidro" | "espera" (só os pontos, sem bomba agora)
  cascata: "propria",  // "propria" | "hidro" | "filtro"
  ralos: { hidro: 2, quente: 2, cascata: 2 }, // 0 = puxa dos ralos da filtragem
};

/** Peças com que a construção nasce: as mesmas quantidades de itensObra(). */
export const DISPS_OBRA = {
  retorno: 2, aspiracao: 1, dreno: 2, skimmer: 1, refletor: 4, nivelador: 1, hidro: 4, drenoHidro: 2,
  drenoQuente: 0, retornoQuente: 0, cascata: 0, drenoCascata: 0,
};

// ── Bombas ────────────────────────────────────────────────────────────────────
const MODELO = {
  bhgw75: "Sodramar BHGW 75", bhgw100: "Sodramar BHGW 100", bhgw150: "Sodramar BHGW 150", bhgw200: "Sodramar BHGW 200",
  bmc33: "Sodramar BMC-33", bmc75: "Sodramar BMC-75", bmc100: "Sodramar BMC-100",
};
// Bicos por bomba e tubo em mm (s = sucção, r = recalque)
const HIDRO = [
  { ate: 1, id: "bhgw75", cv: "3/4", s: 50, r: 50 },
  { ate: 2, id: "bhgw75", cv: "3/4", s: 50, r: 60 },
  { ate: 3, id: "bhgw100", cv: "1", s: 60, r: 60 },
  { ate: 4, id: "bhgw150", cv: "1,5", s: 60, r: 60 },
  { ate: 5, id: "bhgw150", cv: "1,5", s: 75, r: 75 },
  { ate: 6, id: "bhgw200", cv: "2", s: 75, r: 75 },
];
const MAX_BICOS = 6;          // acima disso o motor divide em mais bombas
const CASCATA_EM_BICOS = 3;   // 9,6 m³/h da cascata ÷ 3,4 m³/h do bico, para cima
const VAZAO_CASCATA = 9.6;    // cascata de até 700 mm (12.4 [02:42])
const VAZAO_BICO_CATALOGO = 3; // mínimo do "Disp. Hidro 2pol" do catálogo
const CASCATA = { id: "bmc75", cv: "3/4", qtd: 1 }; // 9,6 m³/h a 6,5 mca em tubo de 60

export function bombaDaHidro(bicos) {
  if (!(bicos > 0)) return null;
  const qtd = Math.ceil(bicos / MAX_BICOS), cada = Math.ceil(bicos / qtd);
  return { ...HIDRO.find((h) => cada <= h.ate), qtd, cada };
}

/** Circulação do aquecimento, pela área da lâmina (trocador de 20 para 30 °C). */
export function bombaDoAquecimento(area) {
  if (area <= 24) return { id: "bmc33", cv: "1/3", qtd: 1 };
  if (area < 50) return { id: "bmc75", cv: "3/4", qtd: 1 };
  return { id: "bmc100", cv: "1", qtd: 1 };
}

/**
 * Como cada sistema está ligado DE FATO. A escolha de dividir com a hidro só vale
 * enquanto existir hidro com bomba própria; sem ela, o sistema volta ao padrão.
 */
export function modos(sis, d) {
  const hidroPropria = (d.hidro || 0) > 0 && sis.hidro !== "filtro";
  const cabeCascata = hidroPropria && d.hidro + CASCATA_EM_BICOS <= MAX_BICOS;
  return {
    hidroPropria, cabeCascata,
    hidro: sis.hidro === "filtro" ? "filtro" : "propria",
    quente: sis.quente === "espera" || (sis.quente === "hidro" && hidroPropria) ? sis.quente : "propria",
    cascata: sis.cascata === "filtro" || (sis.cascata === "hidro" && cabeCascata) ? sis.cascata : "propria",
  };
}

const temQuente = (d) => (d.retornoQuente || 0) > 0;
const temCascata = (d) => (d.cascata || 0) > 0;

/** Bomba de cada sistema, com o uso que sai escrito no orçamento. null = sem bomba própria. */
export function bombasDoPadrao(d, sis, area) {
  const m = modos(sis, d);
  const cascataNaHidro = temCascata(d) && m.cascata === "hidro";
  const quenteNaHidro = temQuente(d) && m.quente === "hidro";
  const b = m.hidroPropria ? bombaDaHidro(d.hidro + (cascataNaHidro ? CASCATA_EM_BICOS : 0)) : null;
  const junto = [cascataNaHidro && "cascata", quenteNaHidro && "água quente"].filter(Boolean);
  return {
    hidro: b && { ...b, uso: junto.length ? `para hidro${junto.length > 1 ? ", " : " e "}${junto.join(" e ")}` : "só da hidro" },
    quente: temQuente(d) && m.quente === "propria" ? { ...bombaDoAquecimento(area), uso: "só do aquecimento" } : null,
    cascata: temCascata(d) && m.cascata === "propria" ? { ...CASCATA, uso: "só da cascata" } : null,
  };
}

/** Acerta os ralos próprios na planta. Sem mudança, devolve o MESMO objeto. */
export function ralosDoPadrao(d, sis) {
  const m = modos(sis, d);
  const alvo = {
    drenoHidro: m.hidroPropria ? sis.ralos.hidro : 0,
    drenoQuente: temQuente(d) && m.quente !== "hidro" ? sis.ralos.quente : 0,
    drenoCascata: temCascata(d) && m.cascata === "propria" ? sis.ralos.cascata : 0,
  };
  return Object.keys(alvo).every((k) => (d[k] || 0) === alvo[k]) ? d : { ...d, ...alvo };
}

/** Vazão que a bomba do filtro precisa dar quando a hidro ou a cascata vão nela. */
export function demandaNoFiltro(d, sis) {
  const m = modos(sis, d);
  const hidro = (d.hidro || 0) > 0 && m.hidro === "filtro" ? d.hidro * VAZAO_BICO_CATALOGO : 0;
  const cascata = temCascata(d) && m.cascata === "filtro" ? VAZAO_CASCATA : 0;
  if (!hidro && !cascata) return null;
  return hidro >= cascata ? { vazao: hidro, por: `${d.hidro} ${d.hidro > 1 ? "bicos" : "bico"} de hidro` } : { vazao: cascata, por: "a cascata" };
}

/** Tubo de cada sistema em mm, para a lista de material. O que não está aqui é 50. */
export function tubosDoPadrao(d, sis) {
  const b = bombasDoPadrao(d, sis, 0);
  return {
    ...(b.hidro ? { hidro: b.hidro.r, drenoHidro: b.hidro.s } : {}),
    ...(b.cascata ? { cascata: 60, drenoCascata: 60 } : {}),
  };
}

// ── Planta → Custos ───────────────────────────────────────────────────────────
const ACESSORIO = { nicho: (d) => d.refletor || 0, caixa: (d) => d.refletor || 0, controladora: (d) => (d.refletor > 0 ? 1 : 0) };
const RALO = { drenoHidro: "hidro", drenoQuente: "quente", drenoCascata: "cascata" };
const BOMBA = { bombaHidro: "hidro", bombaQuente: "quente", bombaCascata: "cascata" };
const NOME_BOMBA = { bombaHidro: "Bomba da hidro", bombaQuente: "Bomba do aquecimento", bombaCascata: "Bomba da cascata" };
const BICO = { hidro: "hidro", quente: "retornoQuente", cascata: "cascata" }; // peça que liga o sistema
const QTD = { ...DISPS_OBRA, retornoQuente: 2, cascata: 1 };

// Quando o cliente divide a bomba, isso sai escrito no orçamento e no contrato.
// Só entra se a observação estiver vazia ou já for uma destas.
const DIVIDIDO = {
  hidro: { modo: "hidro", filtro: "na bomba do filtro" },
  retornoQuente: { modo: "quente", hidro: "na bomba da hidro", espera: "só os pontos, sem bomba" },
  cascata: { modo: "cascata", hidro: "na bomba da hidro", filtro: "na bomba do filtro" },
};
const NOTAS = ["", "na bomba do filtro", "na bomba da hidro", "só os pontos, sem bomba"];

function usarBomba(item, b, catalogo) {
  const prod = catalogo.find((p) => p.id === b.id);
  if (!prod) return item;
  const { qFixa, ...resto } = item;
  return {
    ...resto, ...(item.conj === b.id && qFixa !== undefined ? { qFixa } : {}),
    conj: b.id, uso: b.uso, n: `${NOME_BOMBA[item.pl]} ${b.cv} CV`, c: prod.p, nt: `${MODELO[b.id]}, ${b.uso}`,
    ...(item.manual?.[b.id] || {}),
  };
}

/**
 * Deixa as linhas ligadas à planta iguais a ela: quantidade, caixinha e modelo da
 * bomba. Nome e preço das peças são do Marcos e não mudam. Sem mudança, devolve a
 * MESMA lista (é chamada num efeito do React).
 */
export function itensDaPlanta(items, d, sis, area, catalogo) {
  const b = bombasDoPadrao(d, sis, area), m = modos(sis, d);
  let mudou = false;
  const lista = items.map((i) => {
    if (!i.pl) return i;
    let n = i, q;
    if (i.pl in BOMBA) {
      const x = b[BOMBA[i.pl]];
      if (x && i.auto && (i.conj !== x.id || i.uso !== x.uso)) n = usarBomba(n, x, catalogo);
      q = x ? n.qFixa ?? x.qtd : 0;
    } else if (i.pl in ACESSORIO) {
      q = i.fora ? 0 : ACESSORIO[i.pl](d) && (i.qFixa ?? ACESSORIO[i.pl](d));
    } else q = d[i.pl] || 0;
    if (DIVIDIDO[i.pl] && NOTAS.includes(i.nt || "")) {
      const nt = DIVIDIDO[i.pl][m[DIVIDIDO[i.pl].modo]] || "";
      if ((i.nt || "") !== nt) n = { ...n, nt };
    }
    const on = q > 0;
    if (n.on !== on || (on && n.q !== q)) n = { ...n, on, ...(on ? { q } : {}) };
    if (n !== i) mudou = true;
    return n;
  });
  return mudou ? lista : items;
}

/**
 * Caixinha de uma linha ligada à planta.
 * - peça (bico, ralo do filtro, skimmer, LED): entra ou sai da planta
 * - bomba desmarcada: o sistema passa a dividir (hidro e cascata na bomba do
 *   filtro; aquecimento na da hidro, ou só os pontos se não houver hidro)
 * - ralo próprio desmarcado: puxa dos ralos da filtragem
 * - marcar bomba ou ralo próprio: volta ao padrão
 */
export function alternarLinha(i, d, sis) {
  const liga = !i.on;
  if (i.pl in ACESSORIO) {
    return { d: liga && !(d.refletor > 0) ? { ...d, refletor: QTD.refletor } : d, sis, item: { ...i, fora: !liga } };
  }
  const s = BOMBA[i.pl] || RALO[i.pl];
  if (!s) return { d: { ...d, [i.pl]: liga ? i.q || QTD[i.pl] || 1 : 0 }, sis, item: i };
  if (liga) {
    const bico = BICO[s];
    return {
      d: d[bico] > 0 ? d : { ...d, [bico]: QTD[bico] },
      sis: { ...sis, [s]: "propria", ralos: { ...sis.ralos, [s]: sis.ralos[s] || 2 } }, item: i,
    };
  }
  if (i.pl in RALO) return { d, sis: { ...sis, ralos: { ...sis.ralos, [s]: 0 } }, item: i };
  return { d, sis: { ...sis, [s]: s !== "quente" ? "filtro" : modos(sis, d).hidroPropria ? "hidro" : "espera" }, item: i };
}

/** Quantidade digitada numa linha ligada à planta. */
export function quantidadeDaLinha(i, valor, d, sis) {
  const q = Math.max(0, Math.round(Number(valor)) || 0), item = { ...i, q };
  if (i.pl in ACESSORIO || i.pl in BOMBA) return { d, sis, item: { ...item, qFixa: q } };
  const s = RALO[i.pl];
  if (s) return { d, sis: { ...sis, ralos: { ...sis.ralos, [s]: q } }, item };
  return { d: { ...d, [i.pl]: q }, sis, item };
}

// ── Painel da planta ──────────────────────────────────────────────────────────
const ralosTxt = (n, de) => (n > 0 ? ` e ${n} ${n > 1 ? "ralos" : "ralo"} ${de}` : ", puxando dos ralos da filtragem");
const bombaTxt = (b) => `${b.qtd > 1 ? `${b.qtd} bombas` : "Bomba"} de ${b.cv} CV (${MODELO[b.id].replace("Sodramar ", "")})`;

/** Um bloco por sistema ligado, com as opções e o que cada uma quer dizer. */
export function painelSistemas(d, sis, area) {
  const m = modos(sis, d), b = bombasDoPadrao(d, sis, area), dem = demandaNoFiltro(d, sis), L = [];
  const vz = (v) => String(v).replace(".", ",");
  if (d.hidro > 0) {
    L.push({
      id: "hidro", titulo: `Hidro (${d.hidro} ${d.hidro > 1 ? "bicos" : "bico"})`, modo: m.hidro,
      opcoes: [["propria", "Bomba própria"], ["filtro", "Bomba do filtro"]],
      texto: b.hidro
        ? `${bombaTxt(b.hidro)}${ralosTxt(sis.ralos.hidro, "só da hidro")}. Tubo de ${b.hidro.r} mm.`
        : `Fora do padrão: a hidro fica mais fraca. Pede ${vz(d.hidro * VAZAO_BICO_CATALOGO)} m³/h da bomba do filtro.`,
    });
  }
  if (temQuente(d)) {
    L.push({
      id: "quente", titulo: `Água quente (${d.retornoQuente} ${d.retornoQuente > 1 ? "retornos" : "retorno"})`, modo: m.quente,
      opcoes: [["propria", "Bomba própria"], ...(m.hidroPropria ? [["hidro", "Bomba da hidro"]] : []), ["espera", "Só os pontos"]],
      texto: m.quente === "hidro" ? "Usa a bomba e os ralos da hidro."
        : m.quente === "espera" ? "Deixa os pontos prontos, sem bomba agora."
          : `${bombaTxt(b.quente)}${ralosTxt(sis.ralos.quente, "próprios")}.`,
    });
  }
  if (temCascata(d)) {
    L.push({
      id: "cascata", titulo: "Cascata", modo: m.cascata,
      opcoes: [["propria", "Bomba própria"], ...(m.cabeCascata ? [["hidro", "Bomba da hidro"]] : []), ["filtro", "Bomba do filtro"]],
      texto: m.cascata === "hidro" ? "Usa a bomba da hidro, já calculada para as duas."
        : m.cascata === "filtro" ? `Fora do padrão: pede ${vz(VAZAO_CASCATA)} m³/h da bomba do filtro.`
          : `${bombaTxt(b.cascata)}${ralosTxt(sis.ralos.cascata, "próprios")}. Tubo de 60 mm.`,
    });
  }
  return L.map((x) => ({ ...x, fora: dem !== null && x.modo === "filtro" }));
}

// ── Orçamento antigo → padrão novo ────────────────────────────────────────────
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
// A ordem importa: água quente antes de retorno/dreno, e dreno lateral é o nivelador.
const NOMES = [
  ["retornoQuente", /retorno.*(quente|aquec)/], ["drenoQuente", /(dreno|ralo).*(quente|aquec)/],
  ["nivelador", /(dreno|ralo) lateral|disp\. ?nivel|nivelador/], ["drenoHidro", /(dreno|ralo).*hidro/],
  ["bombaHidro", /^bom[bd]a (da hidro|bhg|jacuzzi)/], ["hidro", /^disp\.? ?hidro|^hidro/],
  ["dreno", /^(dreno|ralo)( de)? fundo/], ["retorno", /^disp\.? ?retorno/], ["aspiracao", /^disp\.? ?aspira/],
  ["skimmer", /^skim/], ["cascata", /^cascata/], ["nicho", /^nicho/], ["refletor", /^(refletor|hiper led)/],
  ["caixa", /^cx\.? passagem/], ["controladora", /^controladora/],
];

/**
 * Passa um orçamento antigo para o padrão. Vale o que estava COBRADO (a planta
 * antiga não conversava com os custos e trazia hidro que ninguém vendeu). Preço,
 * nome e ordem das linhas ficam; entram as que faltam: bombas, ralos próprios e
 * nivelador. Nenhuma linha some.
 */
export function paraPadrao(items, disps, area, catalogo) {
  const achou = {};
  const lista = items.map((i) => {
    if (i.pl) { achou[i.pl] = i; return i; }
    const pl = i.on && (NOMES.find(([, re]) => re.test(norm(i.n))) || [])[0];
    if (!pl || achou[pl]) return i;
    return (achou[pl] = { ...i, pl });
  });
  const q = (k) => (achou[k]?.on ? Number(achou[k].q) || 1 : 0);
  const d0 = { ...DISPS_OBRA, ...(disps || {}) };
  const d = {
    ...d0,
    dreno: q("dreno") || d0.dreno || 2, retorno: q("retorno") || d0.retorno, aspiracao: q("aspiracao") || d0.aspiracao,
    nivelador: q("nivelador") || d0.nivelador,
    skimmer: q("skimmer"), refletor: q("refletor"), hidro: q("hidro"), retornoQuente: q("retornoQuente"), cascata: q("cascata"),
  };
  // nicho, caixa e controladora ficam na quantidade que ele cobrou, mesmo diferente dos LEDs
  const cobrada = lista.map((i) => (i.pl in ACESSORIO && i.on && Number(i.q) !== ACESSORIO[i.pl](d) ? { ...i, qFixa: Number(i.q) || 1 } : i));
  // linha que não existia no orçamento entra do modelo; acessório de LED que ele não cobrou fica desmarcado
  const novas = itensObra().filter((i) => i.pl && !achou[i.pl])
    .map(({ g, ...i }, k) => ({ ...i, id: Date.now() + Math.random() + k, ...(i.pl in ACESSORIO && d.refletor > 0 ? { fora: true } : {}) }));
  const sistemas = { ...SIS_PADRAO, ralos: { ...SIS_PADRAO.ralos, ...(q("drenoQuente") ? { quente: q("drenoQuente") } : {}) } };
  const dFim = ralosDoPadrao(d, sistemas);
  return { items: itensDaPlanta([...cobrada, ...novas], dFim, sistemas, area, catalogo), disps: dFim, sistemas };
}
