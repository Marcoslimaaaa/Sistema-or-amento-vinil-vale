// Preço que a construção já traz preenchido, e a troca entre vinil e manta armada.
// node src/motor/__tests__/precoBase.test.mjs
import { TAXA, maoDeObra, aplicarMaoDeObra, usarPreco, avisoDePreco } from "../precoBase.js";
import { aplicarItensVinil, PRECO_OBRA } from "../itensVinil.js";
import { editarItem } from "../filtragem.js";
import { itensObra } from "../../data/itensObra.js";

let ok = 0, total = 0;
const eq = (nome, real, esperado) => {
  total++;
  const a = JSON.stringify(real), b = JSON.stringify(esperado);
  if (a === b) ok++;
  console.log(`${a === b ? "PASS" : "FALHOU"}  ${nome.padEnd(62)} → ${a}`);
  if (a !== b) console.log(`        esperado: ${b}`);
};
const pedreiro = (l) => l.find((i) => i.taxa === TAXA.pedreiro);
const completa = (l) => l.find((i) => i.taxa === TAXA.completa);

console.log("— mão de obra pela área —");
eq("pedreiro: 6×3, 7×3, 8×4 e 10×5", [43.2, 49, 65.6, 92].map((a) => maoDeObra(a, TAXA.pedreiro)), [9300, 10550, 14100, 19800]);
eq("completa: 6×3, 7×3, 8×4 e 10×5", [43.2, 49, 65.6, 92].map((a) => maoDeObra(a, TAXA.completa)), [6900, 7850, 10500, 14700]);
const novo = itensObra();
eq("o modelo nasce com a conta da 10×4 (efeito não mexe em nada)", aplicarMaoDeObra(novo, 79.2) === novo, true);
const l63 = aplicarMaoDeObra(novo, 43.2);
eq("mudou para 6×3: os dois acompanham", [pedreiro(l63).c, completa(l63).c], [9300, 6900]);
eq("sem medida não mexe", aplicarMaoDeObra(novo, 0) === novo, true);
eq("as outras linhas não mudam", l63.filter((i, k) => i !== novo[k]).length, 2);

console.log("\n— valor digitado —");
const dig = l63.map((i) => (i.taxa === TAXA.pedreiro ? editarItem(i, "c", 9000) : i));
eq("o digitado fica, mesmo mudando a piscina", pedreiro(aplicarMaoDeObra(dig, 65.6)).c, 9000);
eq("perto da conta: só uma nota", avisoDePreco(pedreiro(dig), 43.2), { tipo: "nota", valor: 9300, texto: "Pela área: R$ 9.300." });
eq("piscina cresceu depois: avisa", avisoDePreco(pedreiro(dig), 65.6), { tipo: "trocar", valor: 14100, texto: "Valor digitado quando eram 43,2 m². Pela área de hoje: R$ 14.100." });
eq("R$ 400 no lugar de 4.000: avisa", avisoDePreco(editarItem(pedreiro(l63), "c", 400), 43.2), { tipo: "trocar", valor: 9300, texto: "Confira: pela área seria R$ 9.300." });
eq("botão Usar volta para o automático", pedreiro(aplicarMaoDeObra(dig.map((i) => (i.taxa === TAXA.pedreiro ? usarPreco(i, 14100) : i)), 43.2)).c, 9300);
eq("automático mostra a conta", avisoDePreco(pedreiro(l63), 43.2).texto, "Automático: 43,2 m² × R$ 215");
const p3d = novo.find((i) => i.n === "Projeto 3D");
eq("projeto 3D de R$ 2.000: avisa", avisoDePreco({ ...p3d, c: 2000 }, 43.2), { tipo: "trocar", valor: 200, texto: "Confira: o normal é R$ 200." });
eq("kit de R$ 350: normal, sem aviso", avisoDePreco({ ...novo.find((i) => i.n.startsWith("Kit asp")), c: 350 }, 43.2), null);
eq("linha desmarcada não avisa", avisoDePreco({ ...p3d, c: 2000, on: false }, 43.2), null);

console.log("\n— lista da construção —");
eq("nada marcado nasce com preço zero", novo.filter((i) => i.on && !(i.c > 0)).map((i) => i.n), []);
eq("o que quase não se usa vem desmarcado", novo.filter((i) => !i.on && !i.pl).map((i) => i.n), ["Kit Flangeamento", "Selante PU", "Areia p/ Filtro", "Remoção da piscina de fibra"]);

console.log("\n— vinil ↔ manta armada —");
const L = (l, re) => l.find((i) => re.test(i.n));
const manta = aplicarItensVinil(novo, true, "1,5mm");
eq("vira manta: R$ 200, não os R$ 70 do vinil", [L(manta, /^Manta Armada/).c, L(manta, /^PVC/).c, L(manta, /^Cola/).c], [PRECO_OBRA.manta, PRECO_OBRA.pvc, PRECO_OBRA.cola]);
eq("sai a manta acrílica e entra o perfil de vulcanização", [!!L(manta, /^Manta Acr/), !!L(manta, /^Perfil de Vulc/), !!L(manta, /^Perfil Ríg/)], [false, true, false]);
const voltou = aplicarItensVinil(manta, false, "0,7mm");
eq("volta para vinil: R$ 70 e os itens de antes", [L(voltou, /^Vinil/).c, voltou.length === novo.length, !!L(voltou, /^PVC/)], [70, true, false]);
const preco60 = novo.map((i) => (i.id === 1 ? { ...i, c: 60 } : i));
eq("de um vinil para outro o preço digitado fica", L(aplicarItensVinil(preco60, false, "0,65mm-locomotiva"), /^Vinil/), { ...preco60[0], n: "Vinil LOCOMOTIVA" });
const clone = novo.map((i, k) => ({ ...i, id: 1.7e12 + k + 0.5 }));
eq("clone também vira manta (antes não mexia em nada)", [L(aplicarItensVinil(clone, true, "1,5mm"), /^Manta Armada/)?.c, !!L(aplicarItensVinil(clone, true, "1,5mm"), /^Manta Acr/)], [200, false]);
const rev = [{ id: 1, n: "Vinil ACQUALINER", q: 1, c: 100, on: true, un: "m²" }, { id: 2, n: "Manta Acrílica 0,6mm", q: 1, c: 20, on: true, un: "chao" }, { id: 3, n: "Perfil Rígido", q: 1, c: 20, on: true, un: "ml" }];
eq("revestimento continua como era: preço digitado não muda", [L(aplicarItensVinil(rev, true, "1,5mm"), /^Manta Armada/).c, L(aplicarItensVinil(rev, true, "1,5mm"), /^Cola/).c], [100, 0]);

console.log(`\n${ok}/${total} casos`);
process.exit(ok === total ? 0 : 1);
