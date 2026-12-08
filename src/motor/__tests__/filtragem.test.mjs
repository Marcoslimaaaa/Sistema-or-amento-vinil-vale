// Filtro e bomba pelo volume.
// node src/motor/__tests__/filtragem.test.mjs
import { readFileSync } from "node:fs";
import { CONJUNTOS, filtragemDaPiscina, usarConjunto, aplicarFiltroAuto, editarItem, filtroNoClone, avisoDoFiltro } from "../filtragem.js";
import { calcA } from "../areas.js";
import { itensObra } from "../../data/itensObra.js";

let ok = 0, total = 0;
const eq = (nome, real, esperado) => {
  total++;
  const a = JSON.stringify(real), b = JSON.stringify(esperado);
  if (a === b) ok++;
  console.log(`${a === b ? "PASS" : "FALHOU"}  ${nome.padEnd(58)} → ${a}`);
  if (a !== b) console.log(`        esperado: ${b}`);
};
const area = (pool, fmt = "Retangular", spa = { on: false }) => calcA(pool, spa, "regular", [], fmt, [], {}, null);
const CAT = [
  { id: "ip20", n: "Filtro Império IP20", p: 890 }, { id: "ip30", n: "Filtro Império IP30", p: 920 },
  { id: "ip40", n: "Filtro Império IP40", p: 990 }, { id: "ip50", n: "Filtro Império IP50", p: 1307 },
  { id: "ip60", n: "Filtro Império IP60", p: 1586 },
];

console.log("— modelo pelo volume —");
const modelo = (vol, chao) => { const f = filtragemDaPiscina({ vol: String(vol), chaoTot: String(chao ?? vol / 1.4) }); return f && f.conjunto.modelo + (f.passou ? "!" : ""); };
eq("28 m³ ainda é IP30", modelo(28), "IP30");
eq("28,1 m³ já é IP40", modelo(28.1), "IP40");
eq("44 m³ ainda é IP40", modelo(44), "IP40");
eq("44,8 m³ (8×4 cheia) é IP60, sem passar pelo IP50", modelo(44.8), "IP60");
eq("104 m³ ainda é IP60", modelo(104), "IP60");
eq("110 m³ avisa que passou do maior conjunto", modelo(110), "IP60!");
eq("rasa (média 0,50 m) filtra em 4 h e pede o dobro", modelo(20, 40), "IP40");
eq("sem volume não escolhe nada", filtragemDaPiscina({ vol: "0.0", chaoTot: "0.0" }), null);
eq("medida inválida não escolhe nada", filtragemDaPiscina({ vol: "44.8", chaoTot: "32", invalido: "falta o diâmetro" }), null);

console.log("\n— com a conta de área de verdade —");
const f63 = filtragemDaPiscina(area({ length: "6", width: "3", depth: "1.40" }));
eq("6×3×1,40: vazão", Math.round(f63.vazao * 100) / 100, 3.15);
eq("6×3×1,40: IP30", f63.conjunto.id, "ip30");
const f84p = filtragemDaPiscina(area({ length: "8", width: "4", depth: "1.40", prainhaComp: "1.50", prainhaProf: "0.40" }, "Com prainha"));
eq("8×4 com prainha cai para IP40", [f84p.volume, f84p.conjunto.id], [38.8, "ip40"]);
const f84s = filtragemDaPiscina(area({ length: "8", width: "4", depth: "1.40" }, "Retangular", { on: true, length: "2", width: "2", depth: "0.8", side: "top" }));
eq("spa ligado soma no volume", f84s.volume, 48);

console.log("\n— linha do orçamento —");
const f84 = filtragemDaPiscina(area({ length: "8", width: "4", depth: "1.40" }));
const linha = { id: 4, n: "Filtro Império IP60", q: 1, c: 1586, m: 10, nt: "com bomba de 1 CV", on: true, un: "un", auto: "filtro", conj: "ip60" };
const outros = [{ id: 5, n: "Dreno Fundo", c: 74.9, on: true }, linha];
eq("mesmo modelo devolve a MESMA lista (não entra em laço)", aplicarFiltroAuto(outros, f84, CAT) === outros, true);
const troca = aplicarFiltroAuto(outros, f63, CAT);
eq("6×3: nome, preço e bomba trocam juntos", [troca[1].n, troca[1].c, troca[1].nt], ["Filtro Império IP30", 920, "com bomba de 1/3 CV"]);
eq("margem, quantidade e caixinha ficam como estavam", [troca[1].m, troca[1].q, troca[1].on, troca[1].id], [10, 1, true, 4]);
eq("as outras linhas não mudam", troca[0] === outros[0], true);
const antigo = [{ id: 4, n: "Filtro Império IP60", q: 1, c: 1586, nt: "1.0CV", on: true, un: "un" }];
eq("orçamento salvo antes (sem a marca) não muda", aplicarFiltroAuto(antigo, f63, CAT) === antigo, true);
eq("sem medida não muda", aplicarFiltroAuto(outros, null, CAT) === outros, true);

console.log("\n— edição à mão —");
const caro = editarItem(linha, "c", 1700);
eq("preço digitado continua no automático", [caro.c, caro.auto], [1700, "filtro"]);
const ida = aplicarFiltroAuto([caro], f63, CAT);
const volta = aplicarFiltroAuto(ida, f84, CAT);
eq("outro modelo usa o preço do catálogo", ida[0].c, 920);
eq("voltou para o IP60: volta o preço digitado", volta[0].c, 1700);
const nautilus = editarItem(linha, "n", "Filtro Nautilus F450P");
eq("trocar o nome sai do automático", ["auto" in nautilus, "conj" in nautilus, "manual" in nautilus], [false, false, false]);
eq("linha comum edita normal", editarItem({ id: 1, n: "a", c: 1 }, "n", "b"), { id: 1, n: "b", c: 1 });
eq("botão Usar volta para o automático", (({ n, c, auto }) => [n, c, auto])(usarConjunto(nautilus, f63, CAT)), ["Filtro Império IP30", 920, "filtro"]);

console.log("\n— clone —");
const c1 = filtroNoClone([{ id: 1, n: "Filtro Império IP60", on: false }, { id: 2, n: "Areia p/ Filtro", on: true }, { id: 3, n: "Filtro Império IP30", c: 1500, on: true }]);
eq("marca o filtro que estava ligado", c1.map((i) => i.conj || "-"), ["-", "-", "ip30"]);
eq("clone do mesmo tamanho mantém o preço", aplicarFiltroAuto(c1, f63, CAT)[2].c, 1500);
eq("nome antigo com kit também vale", filtroNoClone([{ id: 1, n: "kit Filtro IP60 e Bomba  1.0CV", on: true }])[0].conj, "ip60");
const veico = [{ id: 1, n: "Filtro Veico V70", on: true }];
eq("outra marca fica como está", filtroNoClone(veico) === veico, true);

console.log("\n— recado na tela —");
eq("automático mostra a conta", avisoDoFiltro([linha], f84), { id: 4, tipo: "auto", texto: "Automático: 44,8 m³ ÷ 8 h = 5,6 m³/h" });
eq("salvo com IP60 numa 6×3 sugere o IP30", avisoDoFiltro(antigo, f63), { id: 4, tipo: "trocar", texto: "25,2 m³ ÷ 8 h = 3,2 m³/h. Indicado: IP30 com bomba de 1/3 CV." });
eq("salvo com o modelo certo não mostra nada", avisoDoFiltro(antigo, f84), null);
eq("filtro desligado não mostra nada", avisoDoFiltro([{ ...linha, on: false }], f84), null);
eq("areia não é filtro", avisoDoFiltro([{ id: 9, n: "Areia p/ Filtro", on: true }], f84), null);
eq("acima do maior conjunto avisa", avisoDoFiltro([linha], filtragemDaPiscina({ vol: "110", chaoTot: "80" })).tipo, "passou");

console.log("\n— catálogo e itens padrão do App.jsx batem com esta tabela —");
const app = readFileSync(new URL("../../App.jsx", import.meta.url), "utf8");
for (const c of CONJUNTOS) {
  const m = app.match(new RegExp(`\\{id:"${c.id}",c:"Filtros",n:"Filtro Império ${c.modelo}",s:"([^"]+)",p:([\\d.]+)`));
  eq(`${c.modelo}: CV e m³ iguais aos do catálogo`, m && m[1].replace("1.0CV", "1CV"), `${c.cv}CV,${c.ate}m³`);
}
const reforma = app.match(/\{id:4,n:"[^"]+",q:1,c:([\d.]+),m:0,nt:"[^"]+",on:true,un:"un",auto:"filtro",conj:"ip60"\}/);
const obra = itensObra().find((i) => i.auto === "filtro");
const precoIp60 = Number(app.match(/\{id:"ip60"[^}]*?p:([\d.]+)/)?.[1]);
eq("construção e reforma nascem com o IP60 no automático, no preço do catálogo", [obra.conj, obra.c, Number(reforma?.[1])], ["ip60", precoIp60, precoIp60]);

console.log(`\n${ok}/${total} casos`);
process.exit(ok === total ? 0 : 1);
