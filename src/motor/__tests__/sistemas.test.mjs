// Sistemas independentes e planta → custos.
// node src/motor/__tests__/sistemas.test.mjs
import { readFileSync } from "node:fs";
import { itensObra } from "../../data/itensObra.js";
import { SIS_PADRAO, DISPS_OBRA, bombaDaHidro, bombaDoAquecimento, bombasDoPadrao, modos, ralosDoPadrao, demandaNoFiltro, tubosDoPadrao, itensDaPlanta, alternarLinha, quantidadeDaLinha, painelSistemas, paraPadrao } from "../sistemas.js";
import { ramalSistema, totaisHidraulica } from "../hidraulica.js";
import { editarItem, filtragemDaPiscina, avisoDoFiltro } from "../filtragem.js";

let ok = 0, total = 0;
const eq = (nome, real, esperado) => {
  total++;
  const a = JSON.stringify(real), b = JSON.stringify(esperado);
  if (a === b) ok++;
  console.log(`${a === b ? "PASS" : "FALHOU"}  ${nome.padEnd(62)} → ${a}`);
  if (a !== b) console.log(`        esperado: ${b}`);
};
const app = readFileSync(new URL("../../App.jsx", import.meta.url), "utf8");
const CAT = [...app.matchAll(/\{id:"(\w+)",c:"Bombas",n:"([^"]+)",s:"([^"]+)",p:([\d.]+)/g)].map((m) => ({ id: m[1], n: m[2], s: m[3], p: Number(m[4]) }));
// Editor em miniatura: o mesmo que os dois efeitos do App fazem até assentar.
const assenta = (e) => {
  for (let k = 0; k < 5; k++) {
    const d = ralosDoPadrao(e.d, e.sis), items = itensDaPlanta(e.items, d, e.sis, e.area, CAT);
    if (d === e.d && items === e.items) return e;
    e = { ...e, d, items };
  }
  throw new Error("não assentou: efeito em laço");
};
const novo = (d = {}, area = 40) => assenta({ d: { ...DISPS_OBRA, ...d }, sis: SIS_PADRAO, items: itensObra(), area });
const L = (e, pl) => e.items.find((i) => i.pl === pl);
const aplica = (e, r, pl) => assenta({ ...e, d: r.d, sis: r.sis, items: e.items.map((i) => (i.pl === pl ? r.item : i)) });
const caixinha = (e, pl) => aplica(e, alternarLinha(L(e, pl), e.d, e.sis), pl);
const digita = (e, pl, v) => aplica(e, quantidadeDaLinha(L(e, pl), v, e.d, e.sis), pl);
const ligadas = (e) => e.items.filter((i) => i.on && i.pl).map((i) => `${i.pl}${i.q > 1 ? "×" + i.q : ""}`).join(" ");

console.log("— orçamento novo já nasce no padrão —");
const z = { d: DISPS_OBRA, sis: SIS_PADRAO, items: itensObra(), area: 40 };
eq("catálogo tem as 7 bombas", CAT.map((p) => p.id), ["bhgw75", "bhgw100", "bhgw150", "bhgw200", "bmc33", "bmc75", "bmc100"]);
eq("planta e custos nascem iguais (efeito não mexe em nada)", ralosDoPadrao(z.d, z.sis) === z.d && itensDaPlanta(z.items = itensObra(), z.d, z.sis, 40, CAT) === z.items, true);
eq("hidro com 2 ralos próprios e bomba própria", [L(novo(), "hidro").q, L(novo(), "drenoHidro").q, L(novo(), "bombaHidro").n], [4, 2, "Bomba da hidro 1,5 CV"]);
eq("água quente e cascata vêm desmarcadas", itensObra().filter((i) => !i.on && i.pl).map((i) => i.pl), ["retornoQuente", "drenoQuente", "bombaQuente", "cascata", "drenoCascata", "bombaCascata"]);
eq("preço das bombas do modelo = catálogo", itensObra().filter((i) => i.auto === "bomba").every((i) => i.c === CAT.find((p) => p.id === i.conj).p), true);
eq("ids não se repetem nem batem com os da manta armada", (() => { const ids = itensObra().map((i) => i.id); return new Set(ids).size === ids.length && !ids.some((i) => i >= 30 && i <= 32); })(), true);

console.log("\n— bomba da hidro pelos bicos (motor da hidráulica, 07/12/2026) —");
eq("1 a 6 bicos", [1, 2, 3, 4, 5, 6].map((n) => bombaDaHidro(n).cv), ["3/4", "3/4", "1", "1,5", "1,5", "2"]);
eq("10 bicos = 2 de 1,5 CV (obra de 06/08)", (({ qtd, cv, cada }) => [qtd, cv, cada])(bombaDaHidro(10)), [2, "1,5", 5]);
eq("7, 8 e 12 bicos", [7, 8, 12].map((n) => `${bombaDaHidro(n).qtd}x${bombaDaHidro(n).cv}`), ["2x1,5", "2x1,5", "2x2"]);
eq("sem bico não tem bomba", bombaDaHidro(0), null);
eq("aquecimento: 6×3, 8×3, 8×4, 10×5", [18, 24, 32, 50].map((a) => bombaDoAquecimento(a).cv), ["1/3", "1/3", "3/4", "1"]);
eq("tubo da hidro: 4 bicos 60, 6 bicos 75", [tubosDoPadrao({ ...DISPS_OBRA }, SIS_PADRAO), tubosDoPadrao({ ...DISPS_OBRA, hidro: 6 }, SIS_PADRAO)], [{ hidro: 60, drenoHidro: 60 }, { hidro: 75, drenoHidro: 75 }]);

console.log("\n— planta manda nos custos —");
eq("6 bicos na planta: bico, bomba e preço acompanham", (({ q }) => q)(L(novo({ hidro: 6 }), "hidro")) + " " + L(novo({ hidro: 6 }), "bombaHidro").n + " " + L(novo({ hidro: 6 }), "bombaHidro").c, "6 Bomba da hidro 2 CV 1820");
eq("sem hidro: bico, ralo e bomba desmarcam juntos", ["hidro", "drenoHidro", "bombaHidro"].map((k) => L(novo({ hidro: 0 }), k).on), [false, false, false]);
eq("6 LEDs: nicho e caixa acompanham, 1 controladora", ["refletor", "nicho", "caixa", "controladora"].map((k) => L(novo({ refletor: 6 }), k).q), [6, 6, 6, 1]);
eq("sem LED: tudo da iluminação desmarca", ["refletor", "nicho", "caixa", "controladora"].map((k) => L(novo({ refletor: 0 }), k).on), [false, false, false, false]);
eq("retorno quente na planta traz ralos e bomba próprios", ligadas(novo({ hidro: 0, retornoQuente: 2 }, 18)).includes("retornoQuente×2 drenoQuente×2 bombaQuente"), true);

console.log("\n— custos mandam na planta —");
const semSkimmer = caixinha(novo(), "skimmer");
eq("desmarcar o skimmer tira da planta", semSkimmer.d.skimmer, 0);
eq("remarcar devolve", caixinha(semSkimmer, "skimmer").d.skimmer, 1);
eq("marcar a cascata liga cascata, 2 ralos e bomba", ["cascata", "drenoCascata"].map((k) => caixinha(novo(), "cascata").d[k]).concat(L(caixinha(novo(), "cascata"), "bombaCascata").on), [1, 2, true]);
eq("digitar 6 no bico muda a planta", digita(novo(), "hidro", "6").d.hidro, 6);
const zero = digita(novo(), "hidro", "");
eq("apagar o número desliga e mostra 0 (não vira 24)", [zero.d.hidro, L(zero, "hidro").q, L(zero, "hidro").on], [0, 0, false]);
eq("desmarcar só o nicho não mexe nos LEDs", (({ d, items }) => [d.refletor, items.find((i) => i.pl === "nicho").on])(caixinha(novo(), "nicho")), [4, false]);
eq("3 ralos na hidro, se ele quiser", digita(novo(), "drenoHidro", 3).d.drenoHidro, 3);

console.log("\n— opção de dividir a bomba —");
const noFiltro = caixinha(novo(), "bombaHidro");
eq("desmarcar a bomba da hidro = usar a do filtro, sem ralo próprio", [noFiltro.sis.hidro, noFiltro.d.hidro, noFiltro.d.drenoHidro], ["filtro", 4, 0]);
eq("a divisão sai escrita no orçamento e no contrato", [L(noFiltro, "hidro").nt, L(caixinha(noFiltro, "bombaHidro"), "hidro").nt], ["na bomba do filtro", ""]);
eq("observação que ele digitou não é trocada", L(assenta({ ...noFiltro, items: noFiltro.items.map((i) => (i.pl === "hidro" ? { ...i, nt: "jatos inox" } : i)) }), "hidro").nt, "jatos inox");
eq("remarcar volta ao padrão", (({ sis, d }) => [sis.hidro, d.drenoHidro])(caixinha(noFiltro, "bombaHidro")), ["propria", 2]);
eq("4 bicos na bomba do filtro pedem 12 m³/h", demandaNoFiltro(noFiltro.d, noFiltro.sis), { vazao: 12, por: "4 bicos de hidro" });
const ar63 = { vol: "25.2", chaoTot: "18" };
eq("6×3 com a hidro no filtro: sobe de IP30 para IP60", [filtragemDaPiscina(ar63).conjunto.id, filtragemDaPiscina(ar63, demandaNoFiltro(noFiltro.d, noFiltro.sis)).conjunto.id], ["ip30", "ip60"]);
const seis = { ...noFiltro, d: { ...noFiltro.d, hidro: 6 } };
eq("6 bicos no filtro: avisa que não dá", avisoDoFiltro(noFiltro.items, filtragemDaPiscina(ar63, demandaNoFiltro(seis.d, seis.sis))), { id: 4, tipo: "passou", texto: "Com 6 bicos de hidro na bomba do filtro: 18 m³/h. Passa do IP60 (até 13 m³/h): use bomba própria." });
eq("no padrão o filtro só olha o volume", demandaNoFiltro(DISPS_OBRA, SIS_PADRAO), null);
eq("desmarcar só os ralos: bomba própria puxando da filtragem", (({ sis, d, items }) => [sis.hidro, d.drenoHidro, items.find((i) => i.pl === "bombaHidro").on])(caixinha(novo(), "drenoHidro")), ["propria", 0, true]);
const quente = novo({ retornoQuente: 2 });
eq("retorno aquecido: padrão é bomba própria", [quente.d.drenoQuente, L(quente, "bombaQuente").on], [2, true]);
const qh = caixinha(quente, "bombaQuente");
eq("desmarcar usa a bomba da hidro, sem ralo quente", [qh.sis.quente, qh.d.drenoQuente, L(qh, "bombaHidro").nt], ["hidro", 0, "Sodramar BHGW 150, para hidro e água quente"]);
eq("tirou a hidro depois: aquecimento volta a ter bomba própria", (({ d, items }) => [d.drenoQuente, items.find((i) => i.pl === "bombaQuente").on])(digita(qh, "hidro", 0)), [2, true]);
const qe = caixinha(novo({ hidro: 0, retornoQuente: 2 }), "bombaQuente");
eq("sem hidro, desmarcar a bomba deixa só os pontos prontos", [qe.sis.quente, qe.d.drenoQuente, L(qe, "bombaQuente").on], ["espera", 2, false]);
eq("cascata na bomba da hidro: 3 bicos cabe (2 CV), 4 não", [bombasDoPadrao({ hidro: 3, cascata: 1 }, { ...SIS_PADRAO, cascata: "hidro" }, 18).hidro.cv, modos({ ...SIS_PADRAO, cascata: "hidro" }, { hidro: 4, cascata: 1 }).cascata], ["2", "propria"]);

console.log("\n— preço e nome digitados —");
const caro = assenta({ ...novo(), items: novo().items.map((i) => (i.pl === "bombaHidro" ? editarItem(i, "c", 2900) : i)) });
eq("preço da bomba digitado fica", L(caro, "bombaHidro").c, 2900);
const ida = digita(caro, "hidro", 6), volta = digita(ida, "hidro", 4);
eq("mudou o modelo: preço do catálogo; voltou: volta o digitado", [L(ida, "bombaHidro").c, L(volta, "bombaHidro").c], [1820, 2900]);
const outra = assenta({ ...novo(), items: novo().items.map((i) => (i.pl === "bombaHidro" ? editarItem(i, "n", "Bomba Jacuzzi 2cv") : i)) });
eq("bomba renomeada fica com o nome, mas segue ligada ao sistema", [L(digita(outra, "hidro", 6), "bombaHidro").n, L(digita(outra, "hidro", 0), "bombaHidro").on], ["Bomba Jacuzzi 2cv", false]);

console.log("\n— tubo dos ralos próprios —");
const piscina = [{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 6, y: 3 }, { x: 0, y: 3 }];
const par = [{ x: 4.5, y: 1, floor: true }, { x: 4.5, y: 2.5, floor: true }];
const ramal = (reto) => ramalSistema({ tipo: "drenoHidro", devs: par, contorno: piscina, cm: { x: 7, y: 1.5 }, zCasa: 1.1, off: 0.3, reto, diam: 60 });
const fim = (x) => x.tracado[1].at(-1);
eq("sai em ângulo reto com a linha dos ralos, pela parede mais perto", [Math.abs(fim(ramal(true)).y - 1.75) < 0.06, fim(ramal(true)).x > 6], [true, true]);
eq("sem a regra ele sairia por cima de um ralo", fim(ramal(false)).y > 3, true);
eq("total separa o tubo de 60 do de 50", totaisHidraulica({ a: ramal(true), b: { ...ramal(true), diam: 50 } }).agua.map((z) => z.diam), [50, 60]);

console.log("\n— painel da planta —");
eq("texto do padrão", painelSistemas(DISPS_OBRA, SIS_PADRAO, 40).map((x) => x.texto), ["Bomba de 1,5 CV (BHGW 150) e 2 ralos só da hidro. Tubo de 60 mm."]);
eq("dividir aparece como fora do padrão", painelSistemas(noFiltro.d, noFiltro.sis, 40).map((x) => [x.fora, x.texto]), [[true, "Fora do padrão: a hidro fica mais fraca. Pede 12 m³/h da bomba do filtro."]]);

console.log("\n— orçamento antigo passa para o padrão —");
const velho = [
  { id: 1, n: "Vinil ACQUALINER", q: 1, c: 50, on: true, un: "m²" }, { id: 4, n: "Filtro Império IP40", q: 1, c: 1586, nt: "1.0CV", on: true, un: "un" },
  { id: 5, n: "Dreno Fundo", q: 2, c: 74.9, on: true, un: "un" }, { id: 6, n: "Disp. Retorno ", q: 3, c: 22.9, on: true, un: "un" },
  { id: 7, n: "Disp. Aspiração", q: 1, c: 22.9, on: true, un: "un" }, { id: 71, n: "Disp. Aspiração", q: 1, c: 22.9, on: true, un: "un" },
  { id: 8, n: "Skimmer Reto 30cm", q: 1, c: 194.9, on: false, un: "un" }, { id: 9, n: "Hiper LED 9W Brustec", q: 6, c: 119, on: true, un: "un" },
  { id: 90, n: "Disp. Hidro 2pol", q: 6, c: 39.9, nt: "3m³/h", on: true, un: "un" }, { id: 91, n: "Retorno Agua quente", q: 2, c: 50, on: true, un: "un" }, { id: 92, n: "Novo item", q: 1, c: 0, on: true, un: "un" },
];
const p = paraPadrao(velho, { retorno: 2, aspiracao: 1, dreno: 2, skimmer: 1, refletor: 4, nivelador: 1, hidro: 4 }, 18, CAT);
const N = (pl) => p.items.find((i) => i.pl === pl);
eq("nenhuma linha some e a ordem fica", p.items.slice(0, velho.length).map((i) => i.id), velho.map((i) => i.id));
eq("vale o que estava cobrado: 6 bicos, 3 retornos, sem skimmer", [p.disps.hidro, p.disps.retorno, p.disps.skimmer], [6, 3, 0]);
eq("entram a bomba e os ralos da hidro", [N("bombaHidro").n, N("bombaHidro").on, N("drenoHidro").q], ["Bomba da hidro 2 CV", true, 2]);
eq("preço que ele cobrava não muda", [N("refletor").c, N("hidro").c, N("retornoQuente").c], [119, 39.9, 50]);
eq("nicho e caixa que ele não cobrou ficam desmarcados", [N("nicho").on, N("caixa").on], [false, false]);
eq("1 caixa para 2 LEDs continua 1 caixa", paraPadrao([{ id: 1, n: "Refletor Império RGB", q: 2, c: 60, on: true }, { id: 2, n: "Cx Passagem Inox", q: 1, c: 20, on: true }], {}, 18, CAT).items.find((i) => i.pl === "caixa").q, 1);
eq("antigo sem LED: marcar o LED depois traz nicho e caixa", (() => { const x = paraPadrao([{ id: 1, n: "Dreno Fundo", q: 2, c: 75, on: true }], {}, 18, CAT); const e = digita(assenta({ d: x.disps, sis: x.sistemas, items: x.items, area: 18 }), "refletor", 4); return [L(e, "nicho").q, L(e, "caixa").on]; })(), [4, true]);
eq("a segunda aspiração continua como linha solta", p.items.filter((i) => i.n === "Disp. Aspiração").map((i) => i.pl || "-"), ["aspiracao", "-"]);
eq("passar de novo não muda nada", paraPadrao(p.items, p.disps, 18, CAT).items.length, p.items.length);
const obra = paraPadrao([{ id: 1, n: "Bomba BHGW 1.5cv", q: 2, c: 2900, on: true, un: "un" }, { id: 2, n: "Disp. Hidro 2pol", q: 10, c: 100, on: true, un: "un" }, { id: 3, n: "Dreno Fundo", q: 4, c: 74.9, on: true, un: "un" }], {}, 12, CAT);
eq("bomba que ele já tinha cobrado fica como está", obra.items.filter((i) => i.pl === "bombaHidro").map((i) => [i.n, i.q, i.c, i.on]), [["Bomba BHGW 1.5cv", 2, 2900, true]]);

console.log(`\n${ok}/${total} casos`);
process.exit(ok === total ? 0 : 1);
