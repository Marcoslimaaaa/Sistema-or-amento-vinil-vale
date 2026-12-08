// ═══ ITENS QUE MUDAM COM A MANTA ARMADA 1,5 mm ═══
// A manta armada não usa manta acrílica (é forrada no chão sob o vinil comum) e
// não usa perfil rígido — vai perfil de vulcanização, porque a fixação é soldada.
// Em compensação entram PVC líquido e cola de contato, que o bolsão não leva.
//
// Saiu do App.jsx em 07/12/2026, quando o vinil da construção passou a nascer com
// preço: trocar para manta não pode herdar os R$ 70 do vinil.
// Puro (sem React): testado em __tests__/precoBase.test.mjs.
import { nomeItemVinil } from "../data/vinil.js";

/** Preço de partida na construção: mediana de 01/11 a 06/12/2026 (15 de manta). */
export const PRECO_OBRA = { vinil: 70, manta: 200, pvc: 9, cola: 450 };

const ITENS_ARMADA = {
  // o item do revestimento troca de nome: ACQUALINER e LOCOMOTIVA são marcas do vinil
  // de bolsão, não da manta armada, e não podem aparecer num orçamento de manta
  renomeia: { 1: { n: "Manta Armada 1,5mm", nt: "Alto padrão · reforçada com trama de poliéster · Estampa à escolha" } },
  volta: { 1: { n: "Vinil ACQUALINER", nt: "Resistência até 32°C · Estampa à escolha" } },
  remove: [2],                       // Manta Acrílica 0,6mm
  troca: { 3: { id: 30, n: "Perfil de Vulcanização", un: "ml", nt: "toda a borda da parede — mesma regra do perfil rígido" } },
  entram: [
    { id: 31, n: "PVC Líquido", q: 1, c: 0, m: 0, nt: "vedação e acabamento de toda a solda", on: true, un: "solda" },
    { id: 32, n: "Cola de Contato", q: 1, c: 0, m: 0, nt: "", on: true, un: "un" },
  ],
};
// O clone dá id novo a todas as linhas. Sem achar pelo nome, trocar o vinil de um
// orçamento clonado não mexia em nada: a manta saía com nome e preço de vinil.
const NOME = {
  1: /^(vinil|manta armada)/i, 2: /^manta acr[ií]lica/i, 3: /^perfil r[ií]gido/i,
  30: /^perfil de vulc/i, 31: /^pvc l[ií]quido/i, 32: /^cola de contato/i,
};

/**
 * Ajusta a lista de itens quando o vinil vira manta armada (e desfaz quando volta).
 * Mexe SÓ nos itens afetados — preço e quantidade que o usuário editou nas outras
 * linhas continuam de pé. `vinilT` dá o nome do item do vinil: "Vinil ACQUALINER" ou
 * "Vinil LOCOMOTIVA", conforme a linha escolhida (src/data/vinil.js).
 *
 * Só na construção (linhas com grupo `g`) o preço acompanha a troca entre vinil e
 * manta. De um vinil para outro, o preço digitado fica.
 */
export function aplicarItensVinil(items, armada, vinilT) {
  const lista = (items || []).slice();
  const obra = lista.some((i) => i.g);
  const acha = (id) => {
    const k = lista.findIndex((i) => i.id === id);
    return k >= 0 ? k : lista.findIndex((i) => i.id > 1e6 && NOME[id].test(i.n || ""));
  };
  const eraManta = (i) => /^manta armada/i.test(i.n || "");
  if (armada) {
    for (const [id, novo] of Object.entries(ITENS_ARMADA.renomeia)) {
      const k = acha(Number(id));
      if (k >= 0) lista[k] = { ...lista[k], ...novo, ...(obra && !eraManta(lista[k]) ? { c: PRECO_OBRA.manta } : {}) };
    }
    for (const id of ITENS_ARMADA.remove) { const k = acha(id); if (k >= 0) lista.splice(k, 1); }
    for (const [de, para] of Object.entries(ITENS_ARMADA.troca)) {
      const k = acha(Number(de));
      if (k >= 0) lista[k] = { ...lista[k], ...para, c: 0 }; // produto diferente: preço volta a zero
    }
    for (const novo of ITENS_ARMADA.entram) {
      if (acha(novo.id) < 0) {
        const ref = acha(30);
        const daObra = obra ? { g: "Revestimento", c: novo.id === 31 ? PRECO_OBRA.pvc : PRECO_OBRA.cola } : {};
        lista.splice(ref >= 0 ? ref + 1 : lista.length, 0, { ...novo, ...daObra });
      }
    }
  } else {
    for (const [id, volta] of Object.entries(ITENS_ARMADA.volta)) {
      const k = acha(Number(id));
      if (k >= 0) lista[k] = { ...lista[k], ...volta, ...(Number(id) === 1 ? { n: nomeItemVinil(vinilT) } : {}), ...(obra && eraManta(lista[k]) ? { c: PRECO_OBRA.vinil } : {}) };
    }
    for (const novo of ITENS_ARMADA.entram) { const k = acha(novo.id); if (k >= 0) lista.splice(k, 1); }
    for (const [de, para] of Object.entries(ITENS_ARMADA.troca)) {
      const k = acha(para.id);
      if (k >= 0) lista[k] = { ...lista[k], id: Number(de), n: "Perfil Rígido", un: "ml", nt: "", c: 20 };
    }
    if (acha(2) < 0) {
      const k = acha(1);
      lista.splice(k >= 0 ? k + 1 : 0, 0, { id: 2, n: "Manta Acrílica 0,6mm", q: 1, c: 20, m: 0, nt: "só chão", on: true, un: "chao", ...(obra ? { g: "Revestimento" } : {}) });
    }
  }
  return lista;
}
