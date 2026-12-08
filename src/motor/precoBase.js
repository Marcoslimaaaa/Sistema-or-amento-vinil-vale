// Preço com que a construção já nasce preenchida (Marcos, 07/12/2026: "pode
// calcular pela base dos orçamentos que a gente tem; se eu precisar, eu edito").
//
// DE ONDE VÊM: as 16 construções de 01/11 a 04/12/2026. Antes disso os preços eram
// outros e não servem de base: o pedreiro, por exemplo, era R$ 300 por m² de CHÃO
// até setembro e passou a R$ 500. Em m² total dá R$ 217, que erra 7% na mediana e
// acompanha melhor as piscinas grandes, em que ele cobra menos por m² de chão.
//
// A mão de obra entra como valor fechado (un "un"), não por m²: é assim que ele
// digita. Numa linha por m², digitar 9000 viraria 9000 por metro, e na manta
// armada o m² é o da bobina cortada.
//
// Tudo puro (sem React): testado em __tests__/precoBase.test.mjs.

export const TAXA = { pedreiro: 215, completa: 160 }; // R$ por m² total (chão + paredes)

const br = (v) => (v + 1e-9).toFixed(1).replace(".", ",").replace(",0", "");
const brl = (v) => "R$ " + Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g, ".");

/** Mão de obra pela área, de 50 em 50 reais. */
export const maoDeObra = (area, taxa) => Math.round((area * taxa) / 50) * 50;

/** Atualiza a mão de obra que ele não digitou. Sem mudança, devolve a MESMA lista. */
export function aplicarMaoDeObra(items, area) {
  if (!(area > 0)) return items;
  let mudou = false;
  const lista = items.map((i) => {
    if (!i.taxa || i.fixo) return i;
    const c = maoDeObra(area, i.taxa);
    if (i.c === c && i.area === area) return i;
    mudou = true;
    return { ...i, c, area };
  });
  return mudou ? lista : items;
}

/** Botão "Usar": volta para o valor da área ou para o preço normal da linha. */
export function usarPreco(item, valor) {
  const { fixo: _fixo, ...resto } = item;
  return { ...resto, c: valor };
}

/**
 * Recado embaixo da linha. O valor que ele digita nunca é trocado sozinho; a tela
 * avisa quando a piscina mudou de tamanho depois disso, ou quando o preço está
 * menor que a metade ou maior que o dobro do normal (em 07/12/2026 havia pedreiro
 * de R$ 400, mão de obra de R$ 1.500 numa 12×4,5 e projeto 3D de R$ 2.000).
 *
 * @returns {null | {tipo: "auto"|"nota"|"trocar", texto, valor?}}
 */
export function avisoDePreco(i, area) {
  if (!i.on) return null;
  const longe = (base) => i.c > 0 && (i.c < base / 2 || i.c > base * 2);
  if (i.taxa && area > 0) {
    const base = maoDeObra(area, i.taxa);
    if (!i.fixo) return { tipo: "auto", texto: `Automático: ${br(area)} m² × R$ ${i.taxa}` };
    if (i.c === base) return null;
    if (typeof i.fixo === "number" && Math.abs(area - i.fixo) / i.fixo > 0.05) {
      return { tipo: "trocar", valor: base, texto: `Valor digitado quando eram ${br(i.fixo)} m². Pela área de hoje: ${brl(base)}.` };
    }
    return longe(base)
      ? { tipo: "trocar", valor: base, texto: `Confira: pela área seria ${brl(base)}.` }
      : { tipo: "nota", valor: base, texto: `Pela área: ${brl(base)}.` };
  }
  if (i.ref && longe(i.ref)) return { tipo: "trocar", valor: i.ref, texto: `Confira: o normal é ${brl(i.ref)}.` };
  return null;
}
