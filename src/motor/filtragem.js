// Filtro e bomba pelo volume da piscina.
//
// É a conta de filtragem do sistema de hidráulica (hidraulica-piscinas,
// src/motor/filtragem.ts, passos 5 a 7) trazida para o orçamento:
//   vazão = volume ÷ tempo de filtração
// Piscina RESIDENCIAL filtra a água toda em 8 h; com menos de 0,60 m de
// profundidade média, em 4 h (planilha 14.0 do curso, BANCO DE DADOS!B22:D25).
// Condomínio, hotel e pousada pedem menos tempo (6 h e 2 h) e não estão aqui.
//
// O conjunto Império já vem com a bomba. O volume do catálogo ("1/2CV,44m³") é a
// vazão dele × 8 h, a mesma forma das tabelas da Veico (V-70: 14 m³/h, 112 m³ em
// 8 h) e da Light Tech.
//
// Ficam FORA da escolha automática (07/12/2026):
// - IP50: em tubo de 50 mm a 10 × 4 pede 7 m³/h a 10,9 mca, e uma bomba de 3/4 CV
//   de conjunto (Light Tech LTW-3/4) entrega 6,6. O Marcos usou o IP60 nos 19
//   orçamentos de construção entre 44 e 68 m³.
// - IP20: está no catálogo com os mesmos dados do IP30 (1/3 CV, 28 m³). A conferir.
//
// Tudo aqui é puro (sem React): testado em __tests__/filtragem.test.mjs.

const num = (v) => parseFloat(String(v ?? "").replace(",", ".")) || 0;
// 25,2 ÷ 8 é 3,15, que em binário fica logo abaixo e o toFixed mostraria 3,1.
const br = (v) => (v + 1e-9).toFixed(1).replace(".", ",").replace(",0", "");

/** Conjuntos que o automático usa. `ate` = volume em m³ para filtrar em 8 h. */
export const CONJUNTOS = [
  { id: "ip30", modelo: "IP30", cv: "1/3", ate: 28 },
  { id: "ip40", modelo: "IP40", cv: "1/2", ate: 44 },
  { id: "ip60", modelo: "IP60", cv: "1", ate: 104 },
];
const HORAS_CATALOGO = 8;

/**
 * Vazão de filtração e conjunto indicado.
 *
 * Hidro ou cascata ligadas na bomba do filtro pedem conjunto maior: "bomba mais
 * potente na filtragem obriga filtro maior" (curso, 12.4 [01:07]).
 *
 * @param {object} ar resultado do calcA (usa vol e chaoTot)
 * @param {null | {vazao, por}} demanda o que vai na bomba do filtro além da água
 *   da piscina (motor/sistemas.js, demandaNoFiltro)
 * @returns {null | {volume, horas, vazao, por, conjunto, passou}} null quando a
 *   medida ainda não fecha; `passou` quando nem o maior conjunto atende.
 */
export function filtragemDaPiscina(ar, demanda = null) {
  const volume = num(ar?.vol), chao = num(ar?.chaoTot);
  if (ar?.invalido || !(volume > 0)) return null;
  const horas = chao > 0 && volume / chao < 0.6 ? 4 : 8;
  const por = demanda?.vazao > volume / horas ? demanda.por : null;
  const vazao = por ? demanda.vazao : volume / horas;
  const serve = CONJUNTOS.find((c) => vazao <= c.ate / HORAS_CATALOGO + 1e-9);
  return { volume, horas, vazao, por, conjunto: serve || CONJUNTOS[CONJUNTOS.length - 1], passou: !serve };
}

/**
 * Põe o conjunto indicado na linha e a deixa no automático. O preço e a
 * observação que o Marcos digitou para aquele modelo voltam junto: digitar "10"
 * no comprimento passa por "1", que troca de modelo e volta.
 */
export function usarConjunto(item, f, catalogo) {
  const prod = f && catalogo.find((p) => p.id === f.conjunto.id);
  if (!prod) return item;
  return {
    ...item, auto: "filtro", conj: prod.id,
    n: prod.n, c: prod.p, nt: `com bomba de ${f.conjunto.cv} CV`,
    ...(item.manual?.[prod.id] || {}),
  };
}

/** Atualiza a linha automática quando o modelo indicado muda. Sem mudança, devolve a MESMA lista. */
export function aplicarFiltroAuto(items, f, catalogo) {
  if (!f || !items.some((i) => i.auto === "filtro" && i.conj !== f.conjunto.id)) return items;
  return items.map((i) => (i.auto === "filtro" && i.conj !== f.conjunto.id ? usarConjunto(i, f, catalogo) : i));
}

/**
 * Edição de um campo da linha. Trocar o NOME do filtro (ou da bomba, que segue a
 * mesma regra) é escolher outro à mão: sai do automático. Preço e observação
 * ficam guardados para aquele modelo.
 */
export function editarItem(item, campo, valor) {
  const novo = { ...item, [campo]: valor };
  if (item.taxa && campo === "c") novo.fixo = item.area || true; // mão de obra digitada (motor/precoBase.js)
  if (!item.auto) return novo;
  if (campo === "n") { delete novo.auto; delete novo.conj; delete novo.manual; delete novo.uso; }
  else if (campo === "c" || campo === "nt") {
    novo.manual = { ...item.manual, [item.conj]: { ...item.manual?.[item.conj], [campo]: valor } };
  }
  return novo;
}

const ehFiltro = (i) => /filtro/i.test(i.n || "") && !/areia/i.test(i.n || "");
const modeloImperio = (nome) => {
  const m = String(nome || "").match(/\bIP\s*-?\s*(\d0)\b/i);
  return m ? "IP" + m[1] : null;
};

/**
 * Clone é orçamento novo: o filtro Império que vinha ligado passa a acompanhar o
 * volume. Outra marca fica como está, porque foi escolha.
 */
export function filtroNoClone(items) {
  if (items.some((i) => i.auto === "filtro")) return items;
  const alvo = items.find((i) => i.on && ehFiltro(i) && modeloImperio(i.n));
  if (!alvo) return items;
  return items.map((i) => (i === alvo ? { ...i, auto: "filtro", conj: modeloImperio(i.n).toLowerCase() } : i));
}

/**
 * Recado embaixo da linha do filtro, na aba Custos.
 * @returns {null | {id, tipo: "auto"|"trocar"|"passou", texto}}
 */
export function avisoDoFiltro(items, f) {
  if (!f) return null;
  const ligados = items.filter((i) => i.on && (i.auto === "filtro" || ehFiltro(i)));
  const linha = ligados.find((i) => i.auto === "filtro") || ligados[0];
  if (!linha) return null;
  const c = f.conjunto;
  const conta = f.por ? `Com ${f.por} na bomba do filtro: ${br(f.vazao)} m³/h` : `${br(f.volume)} m³ ÷ ${f.horas} h = ${br(f.vazao)} m³/h`;
  const auto = linha.auto === "filtro", modelo = modeloImperio(linha.n);
  if (f.passou) {
    if (!auto && !modelo) return null;
    const saida = f.por ? `(até ${br(c.ate / HORAS_CATALOGO)} m³/h): use bomba própria.` : `(até ${c.ate} m³ em 8 h): escolha o conjunto à mão.`;
    return { id: linha.id, tipo: "passou", texto: `${conta}. Passa do ${c.modelo} ${saida}` };
  }
  if (auto) return { id: linha.id, tipo: f.por ? "dividido" : "auto", texto: f.por ? conta : `Automático: ${conta}` };
  if (modelo === c.modelo) return null;
  return { id: linha.id, tipo: "trocar", texto: `${conta}. Indicado: ${c.modelo} com bomba de ${c.cv} CV.` };
}
