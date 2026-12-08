import React, { useState, useEffect, useRef, Suspense, lazy } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { MessageCircleIcon, FileTextIcon, CheckIcon, DownloadIcon, SendIcon } from "./AnimatedIcons.jsx";
import { User, Waves, ShoppingCart, ShieldCheck, Wallet, Ruler, FolderOpen, TrendingUp, MessageCircle, Package, FileText, Hammer, Paintbrush, Wrench, Menu, Cloud, RefreshCw, Save, Sun, Moon, Droplets, LogOut } from "lucide-react";
import { getEstampaByNome } from "./data/estampas.js";
import { VOPTS, vinilOpt, vinilNome, vinilDesc, opcoesVinil, nomeItemVinil, VINIL_PADRAO } from "./data/vinil.js";
import FormaEditor, { MiniForma } from "./FormaEditor.jsx";
import { MODELOS } from "./data/modelos.js";
import { calcA } from "./motor/areas.js";
import { bancoCfg, textoBanco, FORMATOS_COM_BANCO } from "./motor/banco.js";
import { pontaCfg, textoPonta } from "./motor/niveis.js";
import { geometriaTriangular, geometriaComBanco } from "./motor/triangular.js";
import { contornoOitavada, medidasCirculo, bancoMaximoRedondo, erroBancoRedondo, desenhoDoFormato, piscinaDaVista } from "./motor/formatos.js";
import { calcDesenho, contornoEfetivo, regioesProfundidade, pontoDentro, offsetPoligono, fracaoMaisProxima, caminhoNoContorno, pontoNaFracao, trechosColetor, ortogonalizar, espelharDesenho, encostarNoContorno } from "./motor/formas.js";
import { ramalSistema, totaisHidraulica, ROTULO_SIS, SEM_TUBO, BARRA_M } from "./motor/hidraulica.js";
import { retanguloPoli, circuloPoli, contornoComSpa, pontoNoContorno, caixaSpaNorm, bicosSpaNorm, ralosSpaNorm } from "./motor/spa.js";
// Aviso de que um arquivo do app não veio do servidor. Quem escuta é o App,
// que salva o rascunho e oferece o recarregamento — nunca recarrega sozinho.
export const EVENTO_CHUNK="vv:chunk-error";
// Ligado durante a busca antecipada, feita assim que a máquina fica ociosa:
// rede ruim logo ao abrir o app é comum demais para virar aviso na tela. O
// handler de `vite:preloadError` do main.jsx respeita esta trava, senão ele
// avisaria por baixo do pano mesmo na tentativa silenciosa.
let chunkSilencioso=false;
export const emPreloadSilencioso=()=>chunkSilencioso;
const avisarChunkQuebrado=(err)=>{if(chunkSilencioso)return;try{window.dispatchEvent(new CustomEvent(EVENTO_CHUNK,{detail:{erro:String(err)}}))}catch{}};

// jspdf/html2canvas (~200KB gz) só carregam quando alguém gera PDF/imagem.
// Guardados depois da primeira carga: o clique em "Baixar PDF" era o único
// momento do sistema que dependia da rede no meio do trabalho.
let pdfLibs=null;
const loadPdfLibs=async({silencioso=false}={})=>{
  if(pdfLibs)return pdfLibs;
  if(silencioso)chunkSilencioso=true;
  try{
    const[h,j]=await Promise.all([import("html2canvas"),import("jspdf")]);
    // Cinto e suspensório: se algum dia um import voltar a resolver sem o
    // conteúdo esperado, isso vira o mesmo aviso de sempre em vez de um
    // TypeError cru na cara de quem está montando o orçamento.
    if(!h?.default||!j?.jsPDF)throw new Error("Módulo do PDF veio incompleto do servidor");
    pdfLibs={html2canvas:h.default,jsPDF:j.jsPDF};
    return pdfLibs;
  }catch(err){
    // Chunk com hash antigo sumiu após um deploy, ou a rede caiu. Antes daqui
    // saía um window.location.reload() que levava junto o orçamento em edição.
    if(!silencioso)avisarChunkQuebrado(err);
    try{err.chunkQuebrado=true}catch{}
    throw err;
  }finally{
    if(silencioso)chunkSilencioso=false;
  }
};
const Pool3DView = lazy(() => import('./Pool3DView'));
import RescueModal from "./components/rescue/RescueModal";
import LostReasonModal from "./components/rescue/LostReasonModal";
import RescueButton, { getRescuePriority } from "./components/rescue/RescueButton";
import { useRescueAutomation } from "./components/rescue/useRescueAutomation";
import LossAnalysis from "./components/dashboard/LossAnalysis";
import OrigemReport from "./components/dashboard/OrigemReport";
import { REGUA, mesmoTelefone, openWaMe } from "./components/crm/regua";
import TodayTasks from "./components/crm/TodayTasks";
import CanalStatus from "./components/crm/CanalStatus";
import RespostasRapidas from "./components/crm/RespostasRapidas";
import LeadNoChat from "./components/crm/LeadNoChat";
import Timeline from "./components/crm/Timeline";
import FichaLead from "./components/crm/FichaLead";
import AnaliseConversa from "./components/crm/AnaliseConversa";
import { conversaDoLead, leadDaConversa, leadsCandidatos } from "./services/vinculo.js";
import { assinatura, salvarRascunho, lerRascunho, limparRascunho, deveOferecer, descricaoRascunho } from "./services/rascunho.js";
import { leadScore, faixaScore, conversasSemResposta } from "./services/score.js";
import AlertaSLA from "./components/crm/AlertaSLA";
import SeloPotencial from "./components/crm/SeloPotencial";
import RascunhosBot from "./components/crm/RascunhosBot";
import Agenda from "./components/crm/Agenda";
import CercaDeErro from "./components/CercaDeErro";
import { metricasFunil, agruparLeads, mapaDuplicados } from "./services/leadUnico.js";
import { estadoDoRascunho, camposEditados } from "./services/rascunhoBot.js";
import RevisaoEtapas from "./components/crm/RevisaoEtapas";
import { classificarBase } from "./services/etapaAuto.js";
import { pedirPermissao, permissaoNotificacao, suportaNotificacao, notificarSLA, notificarResumoDiario } from "./services/notificacoes.js";
import { sendWA, sendWAFile, blobParaBase64, getChannelStatus, dentroDaJanela, horasRestantesDaJanela, botFetch, registrarTokenProvider, marcarOrcamentoEnviado, desfazerOrcamentoEnviado, pausarFollowup, CANAL } from "./services/wa.js";
import { parseMoney } from "./services/dinheiro.js";
import { normalizarConversa } from "./services/conversa.js";
import { angulosDosCantos } from "./motor/quadrilatero.js";
import { planoMantaDoOrcamento, quantidadeEfetiva, totalDoOrcamento, condicoesPagamento, formasPagamento, parcelasDaObra, precoMudou, resumoMedidas, medidasParaEstoque } from "./motor/orcamento.js";
import { itensObra } from "./data/itensObra.js";
import { SIS_PADRAO, DISPS_OBRA, ralosDoPadrao, demandaNoFiltro, tubosDoPadrao, itensDaPlanta, alternarLinha, quantidadeDaLinha, painelSistemas, paraPadrao } from "./motor/sistemas.js";
import { filtragemDaPiscina, aplicarFiltroAuto, usarConjunto, editarItem, filtroNoClone, avisoDoFiltro } from "./motor/filtragem.js";

// Firebase config — chaves públicas (visíveis no browser), segurança via Firestore Rules
const FB_CFG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCER8yKsRuFLh2GDUE3yLscq-pFGZNlrG0",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "sistema-vinil-vale.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "sistema-vinil-vale",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "sistema-vinil-vale.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "847282557064",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:847282557064:web:76502a1a6e5c2711650f3d",
};

// Firebase lazy loader — works on Vercel (npm), falls back to local on artifact
let fb = { ready: false, db: null, auth: null, storage: null };
let fbFns = {};
const initFB = async () => {
  if (fb.ready) return fb.ready;
  try {
    const app = await import("firebase/app");
    const fs = await import("firebase/firestore");
    const au = await import("firebase/auth");
    const st = await import("firebase/storage");
    // Reutiliza app existente se já inicializado (evita erro duplicate-app)
    const fbApp = app.getApps().length ? app.getApp() : app.initializeApp(FB_CFG);
    // Persistência offline: gravações feitas sem internet ficam no IndexedDB e
    // sincronizam sozinhas ao reconectar — mesmo se o app for fechado antes.
    let db;
    try {
      db = fs.initializeFirestore(fbApp, {
        localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }),
      });
    } catch (dbErr) { db = fs.getFirestore(fbApp); }
    // App Check com reCAPTCHA v3 — isolado para não derrubar o Firebase se falhar
    try {
      const ac = await import("firebase/app-check");
      const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
      if (siteKey) {
        ac.initializeAppCheck(fbApp, {
          provider: new ac.ReCaptchaV3Provider(siteKey),
          isTokenAutoRefreshEnabled: true,
        });
      }
    } catch (acErr) { console.warn("App Check não inicializado:", acErr); }
    fb = { ready: true, db, auth: au.getAuth(fbApp), storage: st.getStorage(fbApp), GoogleProvider: au.GoogleAuthProvider };
    fbFns = { ...fs, ...au, ...st };
    return true;
  } catch (e) { console.error("Firebase init erro:", e); return false; }
};

const VER="v4.7";
// Fila de sincronização: ids de orçamentos salvos no aparelho que ainda não foram
// confirmados na nuvem (salvos sem internet ou antes do login carregar no celular)
const getPending=()=>{try{return new Set(JSON.parse(localStorage.getItem("vv_pending")||"[]"))}catch{return new Set()}};
const addPending=(id)=>{const p=getPending();p.add(String(id));try{localStorage.setItem("vv_pending",JSON.stringify([...p]))}catch{}};
const clearPending=(id)=>{const p=getPending();if(p.delete(String(id))){try{localStorage.setItem("vv_pending",JSON.stringify([...p]))}catch{}}};
// Fila de exclusões feitas antes do Firebase conectar (evita orçamento excluído voltar no sync)
const getPendingDel=()=>{try{return new Set(JSON.parse(localStorage.getItem("vv_pending_del")||"[]"))}catch{return new Set()}};
const addPendingDel=(id)=>{const p=getPendingDel();p.add(String(id));try{localStorage.setItem("vv_pending_del",JSON.stringify([...p]))}catch{}};
const clearPendingDel=(id)=>{const p=getPendingDel();if(p.delete(String(id))){try{localStorage.setItem("vv_pending_del",JSON.stringify([...p]))}catch{}}};
// Escapa caracteres HTML para prevenir XSS em templates de documentos
const escHtml=(s)=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#x27;');
if(typeof document!=="undefined"&&!document.getElementById("vv-styles")){const s=document.createElement("style");s.id="vv-styles";s.textContent=`
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
@keyframes vv-spin{to{transform:rotate(360deg)}}
div:hover>.wa-msg-hover{opacity:1!important}
*{box-sizing:border-box}
:root{--navy:#0a1f44;--navy-deep:#071733;--agua:#0e9c8d;--agua-bright:#2dd4bf;--medida:#e8b100}
.vv-layout{display:flex;min-height:100vh;font-family:'Inter','Segoe UI',sans-serif;font-variant-numeric:tabular-nums}
.vv-display{font-family:'Archivo','Inter',sans-serif}
.vv-mono{font-family:'IBM Plex Mono',monospace}
/* régua métrica — assinatura visual: ticks menores a cada 6px, maior a cada 30px */
.vv-ruler{height:7px;background-image:repeating-linear-gradient(90deg,currentColor 0 1px,transparent 1px 30px),repeating-linear-gradient(90deg,currentColor 0 1px,transparent 1px 6px);background-size:100% 7px,100% 4px;background-repeat:no-repeat;background-position:bottom,bottom;opacity:.35}
.vv-sidebar{width:220px;flex-shrink:0;position:fixed;top:0;left:0;bottom:0;z-index:40;display:flex;flex-direction:column;transition:transform .25s ease}
.vv-sidebar-overlay{display:none;position:fixed;inset:0;background:rgba(7,23,51,.55);z-index:39}
.vv-main{margin-left:220px;flex:1;display:flex;flex-direction:column;min-height:100vh;transition:margin .25s ease}
.vv-topbar{position:sticky;top:0;z-index:30;height:54px;display:flex;align-items:center;padding:0 18px;gap:10px;border-bottom:1px solid var(--border)}
.vv-content{flex:1;padding:18px;max-width:960px;width:100%}
.vv-content.pad-taxi{padding-bottom:86px}
/* Telas que sao interface de trabalho, nao leitura: o limite de 960px existe
   pra manter os formularios do orcamento numa linha confortavel, mas sufoca um
   chat de dois paineis num notebook. Aqui o conteudo usa a tela toda. */
.vv-content.vv-wide{max-width:none;padding:12px}
/* Lista de conversas do WhatsApp. No celular ocupa a tela (ou 35% com um chat
   aberto, como era antes). No desktop fica numa faixa fixa de leitura — sem
   isso, com o conteudo liberado pra tela toda, a lista esticaria por 1900px e
   cada conversa viraria uma linha atravessando o monitor. */
.wa-list{width:100%;min-width:300px}
.wa-list.has-chat{width:35%}
@media(min-width:900px){
  .wa-list,.wa-list.has-chat{width:380px;flex:0 0 380px;max-width:420px}
}
.vv-nav-item{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:6px;cursor:pointer;font-size:12.5px;font-weight:500;border:none;width:100%;text-align:left;transition:background .15s;position:relative;font-family:inherit}
.vv-nav-item:hover{opacity:.85}
.vv-nav-item.active{font-weight:700}
.vv-nav-item.active::before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:3px;border-radius:2px;background:var(--agua-bright)}
.vv-nav-group{font-family:'Archivo',sans-serif;font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:1.4px;padding:16px 16px 6px;opacity:.45}
.vv-badge{background:#dc2626;color:#fff;border-radius:9px;padding:0 5px;font-size:9px;font-weight:800;line-height:16px;min-width:16px;text-align:center}
.vv-st{font-family:'Archivo',sans-serif;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:1.1px;color:var(--accent-strong);margin-bottom:14px;display:flex;align-items:center;gap:8px}
.vv-st::before{content:"";width:14px;height:7px;flex-shrink:0;background-image:repeating-linear-gradient(90deg,currentColor 0 1.5px,transparent 1.5px 5px);background-size:100% 100%;opacity:.9}
.vv-sync{display:flex;align-items:center;gap:5px;font-size:10.5px;font-weight:600;padding:4px 9px;border-radius:99px;white-space:nowrap}
.vv-stepper{display:flex;gap:2px;margin-bottom:14px;overflow-x:auto;scrollbar-width:none}
.vv-stepper::-webkit-scrollbar{display:none}
.vv-step{flex:1;min-width:64px;padding:7px 4px 9px;border:none;background:transparent;cursor:pointer;font-family:'Archivo',sans-serif;font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;color:var(--step-fg);border-bottom:2px solid var(--step-bd);transition:color .15s,border-color .15s}
.vv-step.active{color:var(--accent-strong);border-bottom-color:var(--agua-bright)}
.vv-taxi{position:fixed;left:220px;right:0;bottom:0;z-index:35;background:var(--navy-deep);color:#fff;display:flex;align-items:center;gap:14px;padding:10px 18px calc(10px + env(safe-area-inset-bottom))}
.vv-taxi::before{content:"";position:absolute;left:0;right:0;top:0;height:7px;transform:translateY(-100%);background-image:repeating-linear-gradient(90deg,var(--navy-deep) 0 1px,transparent 1px 30px),repeating-linear-gradient(90deg,var(--navy-deep) 0 1px,transparent 1px 6px);background-size:100% 7px,100% 4px;background-repeat:no-repeat;background-position:bottom,bottom}
.vv-bottomnav{display:none;position:fixed;left:0;right:0;bottom:0;z-index:38;background:var(--navy-deep);border-top:1px solid rgba(255,255,255,.08);padding:4px 4px calc(4px + env(safe-area-inset-bottom))}
.vv-bottomnav button{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:none;padding:6px 2px;color:rgba(255,255,255,.55);font-family:'Archivo',sans-serif;font-size:8.5px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;cursor:pointer;position:relative}
.vv-bottomnav button.active{color:var(--agua-bright)}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--agua-bright);outline-offset:1px}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important}}
@media(pointer:coarse){input,select,textarea{font-size:16px!important}}
@media(max-width:768px){
  .vv-sidebar{transform:translateX(-100%)}
  .vv-sidebar.open{transform:translateX(0)}
  .vv-sidebar-overlay.open{display:block}
  .vv-main{margin-left:0!important}
  .vv-content{padding:12px 12px 76px}
  .vv-content.pad-taxi{padding-bottom:142px}
  .vv-bottomnav{display:flex}
  .vv-taxi{left:0;bottom:calc(53px + env(safe-area-inset-bottom));padding-bottom:10px}
  .vv-sync span{display:none}
}
@media(max-width:600px){
  .vv-g2{grid-template-columns:1fr!important}
  .vv-g3{grid-template-columns:1fr 1fr!important}
  .vv-g4{grid-template-columns:1fr 1fr!important}
  .vv-header-actions{flex-direction:column!important;gap:6px!important}
  .vv-card{padding:12px!important}
  .vv-pool-grid{grid-template-columns:1fr 1fr!important}
  .vv-cost-row{grid-template-columns:20px 1fr 40px 55px 36px 65px 20px!important;gap:2px!important}
}
`;document.head.appendChild(s)}
const NAV=[
  {group:"Orçamento",items:[
    {id:"cliente",icon:"👤",lucide:User,label:"Cliente"},
    {id:"piscina",icon:"🏊",lucide:Waves,label:"Piscina"},
    {id:"itens",icon:"🛒",lucide:ShoppingCart,label:"Custos"},
    {id:"garantias",icon:"🛡",lucide:ShieldCheck,label:"Garantias"},
    {id:"pagamento",icon:"💰",lucide:Wallet,label:"Valor"},
    {id:"planta",icon:"📐",lucide:Ruler,label:"Planta"},
  ]},
  {group:"Gestão",items:[
    {id:"historico",icon:"📋",lucide:FolderOpen,label:"Salvos"},
    {id:"crm",icon:"📈",lucide:TrendingUp,label:"Pipeline"},
    {id:"whatsapp",icon:"💬",lucide:MessageCircle,label:"WhatsApp"},
    {id:"estoque",icon:"📦",lucide:Package,label:"Estoque"},
    {id:"contratos",icon:"📝",lucide:FileText,label:"Contratos"},
  ]},
];
const EDITOR_TABS=NAV[0].items.map(i=>i.id);
const PIPE=[
  {id:"lead",label:"Lead",icon:"📊",color:"#f59e0b"},
  {id:"orcamento",label:"Orçamento",icon:"📄",color:"#3b82f6"},
  {id:"negociacao",label:"Negociação",icon:"🤝",color:"#8b5cf6"},
  {id:"fechou",label:"Fechou",icon:"✅",color:"#16a34a"},
  {id:"execucao",label:"Em Execução",icon:"🔨",color:"#f97316"},
  {id:"concluido",label:"Concluído",icon:"🏁",color:"#06b6d4"},
  {id:"perdido",label:"Perdido",icon:"❌",color:"#dc2626"},
];
const CO={name:"Vinil Vale Revestimentos e Capas para Piscinas Ltda",short:"Vinil Vale",addr:"Rodovia SP 139, KM 3, s/n, Jardim Hatori II, Registro-SP",cnpj:"42.749.688/0001-57",ie:"574.128.060.119",ph1:"(13) 99730-5949",ph2:"(13) 99678-1966",email:"vinilvale@hotmail.com",insta:"@vinilvaleoficial"};
// Material hidráulico no PDF: só quando o orçamento marca. Nasce desmarcado em
// qualquer tipo de serviço (Marcos, 28/10/2026).
export const materialNoPdf=(d)=>d?.materialPdf===true;
const SVC=[{id:"construcao",label:"Construção de Piscina",icon:"🏗️",lucide:Hammer},{id:"revestimento",label:"Revestimento em Vinil",icon:"🎨",lucide:Paintbrush},{id:"reforma",label:"Reforma de Piscina",icon:"🔧",lucide:Wrench}];
// Contorno em fracao (0..1) do retangulo que o envolve — e o referencial em
// que as posicoes dos bicos vivem.
const contornoEmFracao=(poly)=>{
  if(!poly||poly.length<3)return null;
  const xs=poly.map(p=>p.x),ys=poly.map(p=>p.y);
  const mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys);
  const dx=mxx-mnx||1,dy=mxy-mny||1;
  return poly.map(p=>({x:(p.x-mnx)/dx,y:(p.y-mny)/dy}));
};

const PFMT=["Retangular","Retangular irregular","Formato L","Oval","Feijão","Oitavada","Com prainha","Com Spa","Triangular","Circular","Personalizado"];
// Cardápio de vinil (espessura, marca, garantia de fábrica e estoque): src/data/vinil.js
const STAMPS=[{c:"Marmo Carrara",i:["Marmo Carrara Azul","Marmo Carrara Verde","Marmo Carrara Cinza"]},{c:"Travertino",i:["Travertino","Travertino Gris","Travertino Verde","Travertino Azul"]},{c:"Bali",i:["Bali Hijau","Bali Blue"]},{c:"Malibu",i:["Malibu Azul","Malibu Verde"]},{c:"Porto Vecchio",i:["Porto Vecchio Azul","Porto Vecchio Verde"]},{c:"Batu",i:["Batu Blue","Batu Vert"]},{c:"Sukabumi",i:["Sukabumi Azul","Sukabumi Verde"]},{c:"Petra Natural",i:["Petra Natural Azul","Petra Natural Verde"]},{c:"Montblanc",i:["Montblanc","Montblanc Block"]},{c:"Liso",i:["Mid Blue Liso"]},{c:"Santorini",i:["Santorini"]},{c:"Punta Cana",i:["Punta Cana"]},{c:"Rock",m:"LOCOMOTIVA",i:["Rock Green","Rock Blue"]},{c:"Cayman",m:"LOCOMOTIVA",i:["Cayman"]},{c:"Maldivas",m:"LOCOMOTIVA",i:["Maldivas Green","Maldivas Blue"]},{c:"Curaçao",m:"LOCOMOTIVA",i:["Curaçao"]},{c:"Bali",m:"LOCOMOTIVA",i:["Bali Green","Bali Blue (Locomotiva)"]},{c:"Azul Celeste",m:"LOCOMOTIVA",i:["Azul Celeste"]},{c:"Ibiza",m:"LOCOMOTIVA",i:["Ibiza Dark","Ibiza Light"]},{c:"Eagle",m:"LOCOMOTIVA",i:["Eagle Green","Eagle Blue"]},{c:"Diamond",m:"LOCOMOTIVA",i:["Diamond Hijau","Diamond Hitam","Diamond Blue"]},{c:"Paradise",m:"LOCOMOTIVA",i:["Paradise Green","Paradise Blue"]},{c:"Lazuri",m:"LOCOMOTIVA",i:["Lazuri Green","Lazuri Cream","Lazuri Blue"]}];
const ALLST=STAMPS.flatMap(s=>s.i);
const SWATCH_SLUG={"Marmo Carrara Azul":"marmo-carrara-azul","Marmo Carrara Verde":"marmo-carrara-verde","Marmo Carrara Cinza":"marmo-carrara-cinza","Travertino":"travertino","Travertino Gris":"travertino-gris","Travertino Verde":"travertino-verde","Travertino Azul":"travertino-azul","Bali Hijau":"bali-hijau","Bali Blue":"bali-blue","Santorini":"santorini","Malibu Azul":"malibu-azul","Malibu Verde":"malibu-verde","Punta Cana":"punta-cana","Porto Vecchio Azul":"porto-vecchio-azul","Porto Vecchio Verde":"porto-vecchio-verde","Batu Blue":"batu-blue","Batu Vert":"batu-vert","Sukabumi Azul":"sukabumi-azul","Sukabumi Verde":"sukabumi-verde","Petra Natural Azul":"petra-natural-azul","Petra Natural Verde":"petra-natural-verde","Montblanc":"montblanc","Montblanc Block":"montblanc-block","Mid Blue Liso":"mid-blue-liso","Aquática Azul":"aquatica-azul","Rock Green":"loc-rock-green","Rock Blue":"loc-rock-blue","Cayman":"loc-cayman","Maldivas Green":"loc-maldivas-green","Maldivas Blue":"loc-maldivas-blue","Curaçao":"loc-curacao","Bali Green":"loc-bali-green","Bali Blue (Locomotiva)":"loc-bali-blue","Azul Celeste":"loc-azul-celeste","Ibiza Dark":"loc-ibiza-dark","Ibiza Light":"loc-ibiza-light","Eagle Green":"loc-eagle-green","Eagle Blue":"loc-eagle-blue","Diamond Hijau":"loc-diamond-hijau","Diamond Hitam":"loc-diamond-hitam","Diamond Blue":"loc-diamond-blue","Paradise Green":"loc-paradise-green","Paradise Blue":"loc-paradise-blue","Lazuri Green":"loc-lazuri-green","Lazuri Cream":"loc-lazuri-cream","Lazuri Blue":"loc-lazuri-blue"};
const SWATCH_SOON=new Set(["Travertino Verde","Travertino Azul"]);
const STAMP_COLOR={"Marmo Carrara Azul":"#a8cce8","Marmo Carrara Verde":"#a8d4c0","Marmo Carrara Cinza":"#b0bcc8","Travertino":"#c8b89a","Travertino Gris":"#b0a898","Travertino Verde":"#98b4a0","Travertino Azul":"#8ab0c8","Bali Hijau":"#5aaa88","Bali Blue":"#5090c0","Santorini":"#6aaccc","Malibu Azul":"#4a98d8","Malibu Verde":"#4aac7a","Porto Vecchio Azul":"#3d8fc0","Porto Vecchio Verde":"#3da878","Batu Blue":"#4a90c0","Batu Vert":"#4aa880","Sukabumi Azul":"#3aa8d0","Sukabumi Verde":"#3ab080","Petra Natural Azul":"#6aa8c0","Petra Natural Verde":"#6ab090","Montblanc":"#7ab8e0","Montblanc Block":"#5aa0c8","Mid Blue Liso":"#3a96d0","Aquática Azul":"#3aacdc","Punta Cana":"#50c0b0","Rock Green":"#8d9fa2","Rock Blue":"#74859a","Cayman":"#779bb6","Maldivas Green":"#bcd0c1","Maldivas Blue":"#aec8da","Curaçao":"#6e7c8f","Bali Green":"#93c3bb","Bali Blue (Locomotiva)":"#7eabcf","Azul Celeste":"#b6d1ea","Ibiza Dark":"#87a1ca","Ibiza Light":"#83c4de","Eagle Green":"#71989c","Eagle Blue":"#85a1c1","Diamond Hijau":"#acb9af","Diamond Hitam":"#aeaeae","Diamond Blue":"#92a7c0","Paradise Green":"#84aeaf","Paradise Blue":"#95a0bc","Lazuri Green":"#8d9fa3","Lazuri Cream":"#bca980","Lazuri Blue":"#83a1c1"};
const CAT=[
  {id:"m06",c:"Mantas",n:"Manta Acrílica 0,6mm",s:"R$20,00/m² (só chão)",p:20,un:"chao"},{id:"m04",c:"Mantas",n:"Manta Acrílica 0,4mm",s:"R$3,50/m² (só chão)",p:3.50,un:"chao"},{id:"eva",c:"Mantas",n:"Bobina EVA 0,30mm",s:"R$11,88/m² (só chão)",p:11.88,un:"chao"},
  {id:"pR",c:"Perfis",n:"Perfil Rígido",s:"R$20,00/ml",p:20,un:"ml"},{id:"pF",c:"Perfis",n:"Perfil Flangeamento",s:"R$119/3m = R$39,67/m",p:39.67,un:"ml"},
  {id:"ip20",c:"Filtros",n:"Filtro Império IP20",s:"1/3CV,28m³",p:890,un:"un"},{id:"ip30",c:"Filtros",n:"Filtro Império IP30",s:"1/3CV,28m³",p:920,un:"un"},{id:"ip40",c:"Filtros",n:"Filtro Império IP40",s:"1/2CV,44m³",p:990,un:"un"},{id:"ip50",c:"Filtros",n:"Filtro Império IP50",s:"3/4CV,68m³",p:1307,un:"un"},{id:"ip60",c:"Filtros",n:"Filtro Império IP60",s:"1.0CV,104m³",p:1586,un:"un"},
  {id:"f35",c:"Filtros",n:"Filtro Nautilus F350P",s:"1/3CV,29m³",p:1298.47,un:"un"},{id:"f45",c:"Filtros",n:"Filtro Nautilus F450P",s:"1/2CV,52m³",p:1388.07,un:"un"},{id:"f55",c:"Filtros",n:"Filtro Nautilus F550P",s:"3/4CV,76m³",p:1689.99,un:"un"},{id:"f65",c:"Filtros",n:"Filtro Nautilus F650P",s:"1.0CV,100m³",p:1990.41,un:"un"},{id:"v70",c:"Filtros",n:"Filtro Veico V70",s:"1.25CV,112m³",p:2298,un:"un"},
  // Base de 07/12/2026: mediana da 1ª página do Mercado Livre (novo, mono, sem kit), conferida na Shopee. O mais barato fica 5 a 27% abaixo.
  {id:"bhgw75",c:"Bombas",n:"Bomba Hidro Sodramar BHGW 75",s:"3/4CV, até 2 bicos",p:1160,un:"un"},{id:"bhgw100",c:"Bombas",n:"Bomba Hidro Sodramar BHGW 100",s:"1CV, até 3 bicos",p:1340,un:"un"},{id:"bhgw150",c:"Bombas",n:"Bomba Hidro Sodramar BHGW 150",s:"1,5CV, até 5 bicos",p:1780,un:"un"},{id:"bhgw200",c:"Bombas",n:"Bomba Hidro Sodramar BHGW 200",s:"2CV, até 6 bicos",p:1820,un:"un"},
  {id:"bmc33",c:"Bombas",n:"Bomba Sodramar BMC-33",s:"1/3CV c/ pré-filtro",p:750,un:"un"},{id:"bmc75",c:"Bombas",n:"Bomba Sodramar BMC-75",s:"3/4CV c/ pré-filtro",p:950,un:"un"},{id:"bmc100",c:"Bombas",n:"Bomba Sodramar BMC-100",s:"1CV c/ pré-filtro",p:990,un:"un"},
  {id:"asp",c:"Dispositivos",n:"Disp. Aspiração 2pol",s:"50/60mm",p:22.90,un:"un"},{id:"niv",c:"Dispositivos",n:"Disp. Nível 2pol",s:"50/60mm",p:22.90,un:"un"},{id:"ret",c:"Dispositivos",n:"Disp. Retorno 2pol",s:"6m³/h",p:22.90,un:"un"},{id:"hid",c:"Dispositivos",n:"Disp. Hidro 2pol",s:"3m³/h",p:39.90,un:"un"},
  {id:"nP",c:"Dispositivos",n:"Nicho LED Premium",s:"50/60mm",p:17.90,un:"un"},{id:"nS",c:"Dispositivos",n:"Nicho LED Summer's",s:"50/60mm",p:21.90,un:"un"},
  {id:"dS",c:"Dispositivos",n:"Dreno Fundo Sibrape",s:"Sucção",p:74.90,un:"un"},{id:"dF",c:"Dispositivos",n:"Dreno Fundo Fluidra",s:"Sucção",p:69.90,un:"un"},
  {id:"cx",c:"Dispositivos",n:"Cx Passagem Inox",s:"Proteção",p:19.90,un:"un"},{id:"cxR",c:"Dispositivos",n:"Cx Passagem Reg. Inox",s:"Ajustável",p:19.90,un:"un"},
  {id:"rI",c:"Iluminação",n:"Refletor Império RGB 9W",s:"12m²",p:59.99,un:"un"},{id:"rL",c:"Iluminação",n:"Refletor LuxPool 4W",s:"12m²",p:74.90,un:"un"},{id:"rS",c:"Iluminação",n:"Refletor Cristal 13W",s:"18m²",p:69.99,un:"un"},{id:"rB",c:"Iluminação",n:"Hiper LED 9W Brustec",s:"20m²",p:119,un:"un"},
  {id:"cL",c:"Iluminação",n:"Controladora LuxPool",s:"90W",p:199,un:"un"},{id:"cL2",c:"Iluminação",n:"Controladora LuxPool 2S",s:"90W, 2 aux",p:249,un:"un"},
  {id:"sk30",c:"Skimmers",n:"Skimmer Reto Boca Estreita 30cm",s:"Sibrape",p:194.90,un:"un"},{id:"sk38",c:"Skimmers",n:"Skimmer Reto Boca Estreita 38cm",s:"Sibrape",p:229.90,un:"un"},{id:"skVE",c:"Skimmers",n:"Skimmer Boca Estreita Veico",s:"Veico",p:249.90,un:"un"},{id:"skVL",c:"Skimmers",n:"Skimmer Reto Boca Larga Veico",s:"Veico",p:299.00,un:"un"},
  {id:"mca7",c:"Vinil 0,7mm",n:"Marmo Carrara Azul 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"mca8",c:"Vinil 0,8mm",n:"Marmo Carrara Azul 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"mcv7",c:"Vinil 0,7mm",n:"Marmo Carrara Verde 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"mcv8",c:"Vinil 0,8mm",n:"Marmo Carrara Verde 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"mcc7",c:"Vinil 0,7mm",n:"Marmo Carrara Cinza 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"mcc8",c:"Vinil 0,8mm",n:"Marmo Carrara Cinza 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"tr7",c:"Vinil 0,7mm",n:"Travertino 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"tr8",c:"Vinil 0,8mm",n:"Travertino 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"trg7",c:"Vinil 0,7mm",n:"Travertino Gris 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"trg8",c:"Vinil 0,8mm",n:"Travertino Gris 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"trv7",c:"Vinil 0,7mm",n:"Travertino Verde 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"trv8",c:"Vinil 0,8mm",n:"Travertino Verde 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"tra7",c:"Vinil 0,7mm",n:"Travertino Azul 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"tra8",c:"Vinil 0,8mm",n:"Travertino Azul 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"bh7",c:"Vinil 0,7mm",n:"Bali Hijau 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"bh8",c:"Vinil 0,8mm",n:"Bali Hijau 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"bb7",c:"Vinil 0,7mm",n:"Bali Blue 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"bb8",c:"Vinil 0,8mm",n:"Bali Blue 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"mla7",c:"Vinil 0,7mm",n:"Malibu Azul 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"mla8",c:"Vinil 0,8mm",n:"Malibu Azul 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"mlv7",c:"Vinil 0,7mm",n:"Malibu Verde 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"mlv8",c:"Vinil 0,8mm",n:"Malibu Verde 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"pva7",c:"Vinil 0,7mm",n:"Porto Vecchio Azul 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"pva8",c:"Vinil 0,8mm",n:"Porto Vecchio Azul 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"pvv7",c:"Vinil 0,7mm",n:"Porto Vecchio Verde 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"pvv8",c:"Vinil 0,8mm",n:"Porto Vecchio Verde 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"btb7",c:"Vinil 0,7mm",n:"Batu Blue 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"btb8",c:"Vinil 0,8mm",n:"Batu Blue 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"btv7",c:"Vinil 0,7mm",n:"Batu Vert 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"btv8",c:"Vinil 0,8mm",n:"Batu Vert 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"ska7",c:"Vinil 0,7mm",n:"Sukabumi Azul 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"ska8",c:"Vinil 0,8mm",n:"Sukabumi Azul 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"skv7",c:"Vinil 0,7mm",n:"Sukabumi Verde 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"skv8",c:"Vinil 0,8mm",n:"Sukabumi Verde 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"pna7",c:"Vinil 0,7mm",n:"Petra Natural Azul 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"pna8",c:"Vinil 0,8mm",n:"Petra Natural Azul 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"pnv7",c:"Vinil 0,7mm",n:"Petra Natural Verde 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"pnv8",c:"Vinil 0,8mm",n:"Petra Natural Verde 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"mb7",c:"Vinil 0,7mm",n:"Montblanc 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"mb8",c:"Vinil 0,8mm",n:"Montblanc 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"mbb7",c:"Vinil 0,7mm",n:"Montblanc Block 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"mbb8",c:"Vinil 0,8mm",n:"Montblanc Block 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"mbl7",c:"Vinil 0,7mm",n:"Mid Blue Liso 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"mbl8",c:"Vinil 0,8mm",n:"Mid Blue Liso 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"aqa7",c:"Vinil 0,7mm",n:"Aquatica Azul 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"aqa8",c:"Vinil 0,8mm",n:"Aquatica Azul 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"san7",c:"Vinil 0,7mm",n:"Santorini 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"san8",c:"Vinil 0,8mm",n:"Santorini 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"pc7",c:"Vinil 0,7mm",n:"Punta Cana 0,7mm",s:"ACQUALINER",p:45,un:"m2"},{id:"pc8",c:"Vinil 0,8mm",n:"Punta Cana 0,8mm",s:"ACQUALINER",p:55,un:"m2"},{id:"sold",c:"Acessorios Vinil",n:"Solda Vinil (cola)",s:"Frasco 500ml",p:35,un:"un"},{id:"cantn",c:"Acessorios Vinil",n:"Cantoneira PVC",s:"Barra 3m",p:18,un:"un"},{id:"tubo50",c:"Hidraulica",n:"Tubo PVC 50mm",s:"Barra 6m",p:32,un:"un"},{id:"tubo60",c:"Hidraulica",n:"Tubo PVC 60mm",s:"Barra 6m",p:45,un:"un"},{id:"cola",c:"Hidraulica",n:"Cola PVC",s:"Frasco 175g",p:12,un:"un"},{id:"veda",c:"Hidraulica",n:"Veda Rosca",s:"Rolo 18mm",p:5,un:"un"},{id:"areia",c:"Filtros",n:"Areia p/ Filtro",s:"Saco 25kg",p:35,un:"un"},{id:"bomba",c:"Equipamentos",n:"Motobomba 1/3CV",s:"Dancor/Weg",p:450,un:"un"},
  {id:"lona14",c:"Lona Aquatica",n:"Lona Aquatica 14 Azul",s:"1,40m larg.",p:14.83,un:"m2"},{id:"lona10",c:"Lona Aquatica",n:"Lona Aquatica 10 Azul",s:"1,00m larg.",p:12,un:"m2"},
];
// un: "m²" = custo por m² (usa área total), "ml" = custo por metro linear (usa perímetro), "un" = custo unitário

const SYSTEMS=["dreno","aspiracao","skimmer","retorno","hidro","drenoHidro","drenoQuente","retornoQuente","cascata","drenoCascata","refletor"];
// Aquecimento: circuito próprio, com anel de tubulação separado dos sistemas frios.
// Por padrão os dois ficam a 30 cm acima do chão da piscina.
const ALTURA_QUENTE=0.30;
const DISPS_PADRAO={retorno:2,aspiracao:1,dreno:2,skimmer:1,refletor:6,nivelador:1,hidro:4,drenoQuente:0,retornoQuente:0};
// Prefixo da chave de posição de cada tipo de bico (ver autoPositions). O +/−
// limpava as posições arrastadas por `tipo.substring(0,3)`, que não casa com
// dreno ("dre" x "drn_"), skimmer ("ski" x "skm_") nem ralo quente — e no
// retorno quente ("ret") apagava as posições do retorno COMUM.
const PREFIXO_BICO={retorno:"ret_",aspiracao:"asp_",dreno:"drn_",skimmer:"skm_",refletor:"ref_",nivelador:"niv_",hidro:"hid_",drenoQuente:"drq_",retornoQuente:"rtq_",drenoHidro:"drh_",cascata:"cas_",drenoCascata:"drc_"};
const semPosicoesDe=(pos,tipo)=>{const pre=PREFIXO_BICO[tipo];if(!pre)return pos;const n={...pos};Object.keys(n).forEach(k=>{if(k.startsWith(pre))delete n[k]});return n};
// ═══ ESPELHO DA PISCINA (virar de lado) ═══
// A casa de máquinas é fixa no terreno; quem vira é a piscina. flipH espelha
// esquerda↔direita, flipV espelha frente↔fundo. Contorno, prainha, spa,
// dispositivos e tubulação acompanham; a casa de máquinas fica parada.
const espelhaCanto=(c,flipH,flipV)=>{let s=String(c||"");if(flipH)s=s.replace("left","§").replace("right","left").replace("§","right");if(flipV)s=s.replace("top","§").replace("bottom","top").replace("§","bottom");return s};
const espelhaLado=(side,flipH,flipV)=>{if(flipH&&side==="left")return"right";if(flipH&&side==="right")return"left";if(flipV&&side==="top")return"bottom";if(flipV&&side==="bottom")return"top";return side};
// Espelha a posição (0..1) do spa externo ao longo da parede em que ele corre
const espelhaPos=(side,pos,flipH,flipV)=>((side==="top"||side==="bottom")?(flipH?1-pos:pos):(flipV?1-pos:pos));

// ═══ PRAINHA DO FORMATO "Com prainha" ═══
// comp = quanto a prainha avança da borda rasa até cair para a parte funda (m)
// prof = lâmina d'água sobre a prainha (m). Vazio = comportamento antigo (25% do
// comprimento, só ilustrativo, sem entrar no cálculo de área/volume).
const prainhaCfg=(pool,L,D)=>{
  const pf=v=>parseFloat(String(v??"").replace(",","."))||0;
  const comp=pf(pool?.prainhaComp),prof=pf(pool?.prainhaProf);
  const medida=comp>0;
  return{
    medida,
    comp:Math.min(medida?comp:L*0.25,Math.max(L-0.1,0.1)),
    prof:Math.min(prof>0?prof:D*0.25,Math.max(D-0.05,0.05)),
  };
};

// ═══ PRAINHA DO DESENHO LIVRE (formato "Personalizado") ═══
// No desenho livre a prainha é uma FormaComposta interna: fica encostada numa
// parede e é aparada pelo contorno — por isso funciona igual em ponta reta ou
// arredondada (Romana, Feijão, cantos curvos). Convenção do motor com giro 0:
// larguraM = extensão em x, comprimentoM = extensão em y.
// O layout padrão dos bicos nasceu supondo prainha à ESQUERDA (retorno/hidro na
// parede rasa, skimmer/nivelador na oposta, ralo de fundo na ponta funda). Quando
// a prainha está noutra parede, gira o layout inteiro para acompanhá-la — ralo de
// fundo do lado da praia não faz sentido. Tudo continua arrastável por cima.
const ROT_PRAINHA={esquerda:0,cima:90,direita:180,baixo:270};
const giraPos=(p,rot)=>{
  if(rot===90) return{...p,x:1-p.y,y:p.x};
  if(rot===180)return{...p,x:1-p.x,y:1-p.y};
  if(rot===270)return{...p,x:p.y,y:1-p.x};
  return p;
};

// Altura do bico medida do FUNDO da piscina. Uma definição só para planta,
// isométrica e 3D não divergirem.
const alturaBico=(type,isFloor,D,dh={})=>{
  if(isFloor)return 0;
  if(type==='skimmer'||type==='cascata')return D;
  if(type==='drenoCascata')return Math.min(ALTURA_QUENTE,D); // na parede, a 30 cm do fundo (curso 15.11)
  if(type==='nivelador')return D*0.88;
  if(type==='refletor'||type==='aspiracao')return D*0.5;
  if(type==='retorno'&&dh?.retorno)return Math.min(parseFloat(dh.retorno)||D*0.55,D);
  if(type==='hidro'&&dh?.hidro)return Math.min(parseFloat(dh.hidro)||D*0.55,D);
  if(type==='retornoQuente')return Math.min(parseFloat(dh?.retornoQuente)||ALTURA_QUENTE,D);
  if(type==='drenoQuente')return Math.min(parseFloat(dh?.drenoQuente)||ALTURA_QUENTE,D);
  return D*0.55;
};

const PRAINHA_FOLGA=0.6; // sobra que garante encostar rente na parede curva
// Campo numérico que guarda o texto digitado: sem isso "1,5" vira "1" no meio da
// digitação, porque o valor exibido vem do número já convertido.
// O estado nasce do valor atual e daí em diante é do usuário; quem troca a peça
// (remover/readicionar, carregar outro orçamento) troca a key e remonta o campo.
const NumIn=({label,valor,onCommit,placeholder,t})=>{
  const [txt,setTxt]=React.useState(String(valor??""));
  return <Inp label={label} placeholder={placeholder} t={t} value={txt}
    onChange={v=>{setTxt(v);const n=parseFloat(String(v).replace(",","."));if(Number.isFinite(n)&&n>0)onCommit(n)}}/>;
};
const bboxDesenho=d=>{const v=d?.vertices||[];if(v.length<3)return null;const xs=v.map(p=>p.x),ys=v.map(p=>p.y);return{minX:Math.min(...xs),maxX:Math.max(...xs),minY:Math.min(...ys),maxY:Math.max(...ys)}};
const achaPrainha=d=>(d?.formas||[]).find(f=>f.tipo==="prainha")||null;
// Lê de volta lado e avanço de uma prainha já existente
const lePrainha=(d,f)=>{
  const bb=bboxDesenho(d);
  if(!f||!bb)return{lado:"baixo",avanco:1.5};
  const horizontal=(f.larguraM||0)>=(f.comprimentoM||0);
  if(horizontal)return{lado:Math.abs(f.cyM-bb.maxY)<=Math.abs(f.cyM-bb.minY)?"baixo":"cima",avanco:Math.round((f.comprimentoM/2)*100)/100};
  return{lado:Math.abs(f.cxM-bb.maxX)<=Math.abs(f.cxM-bb.minX)?"direita":"esquerda",avanco:Math.round((f.larguraM/2)*100)/100};
};
// Monta a prainha encostada na parede escolhida, com o avanço pedido.
// Metade do retângulo fica para fora e é aparada — é assim que ela acompanha
// a curva da parede em vez de deixar um vão.
const montaPrainha=(d,lado,avanco,prof)=>{
  const bb=bboxDesenho(d);if(!bb)return null;
  const lx=bb.maxX-bb.minX+2*PRAINHA_FOLGA,ly=bb.maxY-bb.minY+2*PRAINHA_FOLGA;
  const cx=(bb.minX+bb.maxX)/2,cy=(bb.minY+bb.maxY)/2;
  const a=Math.max(0.1,avanco)*2;
  const base={tipo:"prainha",operacao:"uniao",rotacaoGraus:0,profundidadeM:Math.max(0.05,prof)};
  if(lado==="cima")   return{...base,larguraM:lx,comprimentoM:a,cxM:cx,cyM:bb.minY};
  if(lado==="baixo")  return{...base,larguraM:lx,comprimentoM:a,cxM:cx,cyM:bb.maxY};
  if(lado==="esquerda")return{...base,larguraM:a,comprimentoM:ly,cxM:bb.minX,cyM:cy};
  return{...base,larguraM:a,comprimentoM:ly,cxM:bb.maxX,cyM:cy}; // direita
};

// Onde está a prainha, no referencial ORIGINAL (antes do espelho) — é nesse
// referencial que autoPositions monta os bicos.
const ladoDaPrainha=(desenho,poolFmt,extras)=>{
  if(desenho&&(desenho.vertices||[]).length>=3){const f=achaPrainha(desenho);return f?lePrainha(desenho,f).lado:null;}
  if(poolFmt==="Com prainha")return"esquerda";
  const pf=v=>parseFloat(String(v||"").replace(",","."))||0;
  if((extras||[]).some(e=>String(e.desc||"").toLowerCase().includes("prainha")&&pf(e.l)>0&&pf(e.w)>0))return"esquerda";
  return null;
};

export const PlantaView=({pool,spa,disps,customPos,setCustomPos,dragging,setDragging,dark,poolFmt,ar,autoPositions,blue,t,tubeOffsets={},setTubeOffsets=()=>{},invertSide=false,wMode="regular",walls=[],stamp="",spaType={redondo:false,quadrado:true},extras=[],desenho=null,flipH=false,flipV=false,ladoPrainha=null,raloQuenteParede=false,devHeights={},mostrarMaterial=true,dn={}})=>{
    // const SYSTEMS=["retorno","hidro","aspiracao","dreno","skimmer","nivelador"];
  const L=parseFloat(pool.length)||6,W=parseFloat(pool.width)||3,D=parseFloat(pool.depth)||1.4;
  const svgW=700,svgH=420,pad=50;
  let spaExL=0,spaExR=0,spaExT=0,spaExB=0;
  if(poolFmt==="Com Spa"){
    if(spaType.quadrado){const ql=parseFloat(spaType.qLarg)||2;const c=spaType.qCanto;if(c==="top-left"||c==="top-right")spaExT=Math.max(spaExT,ql);else spaExB=Math.max(spaExB,ql)}
    if(spaType.redondo){const isRSq=spaType.rFormato==="quadrado";const rdX=isRSq?(parseFloat(spaType.rComp)||2)/2:(parseFloat(spaType.rDiam)||2)/2;const rdY=isRSq?(parseFloat(spaType.rLarg)||2)/2:(parseFloat(spaType.rDiam)||2)/2;const c=spaType.rCanto;if(c==="top-left"){spaExL=Math.max(spaExL,rdX);spaExT=Math.max(spaExT,rdY)}else if(c==="top-right"){spaExR=Math.max(spaExR,rdX);spaExT=Math.max(spaExT,rdY)}else if(c==="bottom-left"){spaExL=Math.max(spaExL,rdX);spaExB=Math.max(spaExB,rdY)}else{spaExR=Math.max(spaExR,rdX);spaExB=Math.max(spaExB,rdY)}}
  }
  // Spa externo (toggle) — incluir na área total
  if(spa?.on){const sw2=parseFloat(spa.width||2),sd=espelhaLado(customPos?.spaExt?.side||spa.side||"top",flipH,flipV);if(sd==="top")spaExT=Math.max(spaExT,sw2);else if(sd==="bottom")spaExB=Math.max(spaExB,sw2);else if(sd==="left")spaExL=Math.max(spaExL,sw2);else spaExR=Math.max(spaExR,sw2)}
  const cmExtra=L*0.3;
  const totalW=L+spaExL+spaExR+cmExtra,totalH=W+spaExT+spaExB;
  const scale=Math.min((svgW-pad*2)/totalW,(svgH-pad*2)/totalH);
  const totalPxH=totalH*scale;
  const pw=L*scale,ph=W*scale;
  const ox=pad+spaExL*scale+cmExtra*scale*0.5,oy=(svgH-totalPxH)/2+spaExT*scale;
  const cmW=pw*0.1,cmH=ph*0.5;
  // Desenho livre: contorno efetivo + regiões rasas mapeados (escala uniforme) no box da piscina
  const efPoly=desenho&&desenho.vertices&&desenho.vertices.length>=3?contornoEfetivo(desenho):null;
  const efInfo=efPoly?(()=>{const exs=efPoly.map(p=>p.x),eys=efPoly.map(p=>p.y);const eMinX=Math.min(...exs),eMaxX=Math.max(...exs),eMinY=Math.min(...eys),eMaxY=Math.max(...eys);const esc2=Math.min(pw/Math.max(eMaxX-eMinX,.01),ph/Math.max(eMaxY-eMinY,.01));const ox2=ox+(pw-(eMaxX-eMinX)*esc2)/2,oy2=oy+(ph-(eMaxY-eMinY)*esc2)/2;return{map:p=>({x:ox2+(p.x-eMinX)*esc2,y:oy2+(p.y-eMinY)*esc2}),esc:esc2}})():null;
  const efMap=efInfo?efInfo.map:null;
  const efEsc=efInfo?efInfo.esc:1;
  const efRegs=efPoly?regioesProfundidade(desenho,parseFloat(pool.depth)||1.4).filter(r=>r.profundidadeM!==null):[];
  const casaP=customPos["casa"]||(invertSide?{x:-0.15,y:0.5}:{x:1.12,y:0.5});
  const cmX=ox+casaP.x*pw,cmY=oy+casaP.y*ph-cmH/2;
  const hasSpa2=spa?.on,sL=parseFloat(spa?.length||2)*scale,sW=parseFloat(spa?.width||2)*scale;
  // Espelho: reflete o pixel em torno do eixo central da piscina (a casa de máquinas NÃO entra)
  const MX=x=>flipH?2*(ox+pw/2)-x:x;
  const MY=y=>flipV?2*(oy+ph/2)-y:y;
  const PU=(u,v)=>({x:MX(ox+u*pw),y:MY(oy+v*ph)});          // normalizado (0..1) → pixel espelhado
  const S=(u,v)=>{const q=PU(u,v);return`${q.x},${q.y}`};    // idem, já como "x,y" de <polygon>
  const L_NORM=[[0,0],[1,0],[1,.6],[.6,.6],[.6,1],[0,1]];    // contorno do Formato L em 0..1
  const lPts=L_NORM.map(([u,v])=>S(u,v)).join(" ");
  const prai=prainhaCfg(pool,L,D);
  // Profundidade da CONTA (média de raso e fundo quando os dois existem): é com
  // ela que a ponta em níveis e a escada são conferidas no calcA. Com a padrão
  // de 1,40 da tela, uma piscina inclinada podia desenhar o que a conta recusa.
  const Dn=(parseFloat(pool.depthMin)>0&&parseFloat(pool.depthMax)>0)?(parseFloat(pool.depthMin)+parseFloat(pool.depthMax))/2:D;
  const banco=bancoCfg(pool,poolFmt,L,W,Dn);
  // com desenho livre o contorno é o do desenho (a conta também ignora a ponta)
  const pontaN=efPoly?null:pontaCfg(pool,poolFmt,L,W,Dn);
  const pontaOk=pontaN&&!pontaN.erro?pontaN:null;
  // O corte também mostra a prainha antiga (um nível só) descendo em degrau —
  // antes ele saía liso, como se a prainha não existisse. Só desenho: a conta
  // dela continua a de sempre.
  const pontaCorte=pontaOk||(poolFmt==="Com prainha"&&prai.medida&&prai.comp<L
    ?{niveis:[{tipo:"prainha",rotulo:"Prainha",x0:0,x1:prai.comp,avanco:prai.comp,prof:prai.prof}],fim:prai.comp,prainha:null}:null);
  // dRef: bico dentro do spa mede a altura pela profundidade DO SPA, não da piscina
  const alturaBicoP=(t,f,dRef)=>alturaBico(t,f,dRef||D,devHeights);
  const caixaSpa=caixaSpaNorm(L,W,spa,customPos?.spaExt);
  const optsAuto={contornoNorm:contornoEmFracao(efPoly),flipH,flipV,ladoPrainha,raloQuenteParede,spaBox:caixaSpa};
  const positions={...autoPositions(L,W,disps,invertSide,poolFmt,optsAuto),...customPos};
  // ── Spa em pixel: uma conta só para o desenho, o contorno do tubo e o arrasto ──
  const spaExtBox=hasSpa2?(()=>{
    const sp=customPos["spaExt"];const side0=sp?.side||spa.side||"top";const pos0=sp?.pos??1;
    const side=espelhaLado(side0,flipH,flipV),pos=espelhaPos(side0,pos0,flipH,flipV);
    if(side==="bottom")return{x:ox+pos*(pw-sL),y:oy+ph,w:sL,h:sW};
    if(side==="left")return{x:ox-sW,y:oy+pos*(ph-sL),w:sW,h:sL};
    if(side==="right")return{x:ox+pw,y:oy+pos*(ph-sL),w:sW,h:sL};
    return{x:ox+pos*(pw-sL),y:oy-sW,w:sL,h:sW};
  })():null;
  // Spa do formato "Com Spa": o quadrado colado na parede e o de canto (redondo ou quadrado)
  const spaFmtPolis=poolFmt==="Com Spa"?(()=>{
    const out=[];
    if(spaType.quadrado){
      const w2=(parseFloat(spaType.qComp)||2)*scale,h2=(parseFloat(spaType.qLarg)||2)*scale,c=spaType.qCanto;
      const x=c==="top-left"||c==="bottom-left"?ox:ox+pw-w2;
      const y=c==="top-left"||c==="top-right"?oy-h2:oy+ph;
      out.push(retanguloPoli({x,y,w:w2,h:h2}));
    }
    if(spaType.redondo){
      const c=spaType.rCanto;
      const cx=c==="top-left"||c==="bottom-left"?ox:ox+pw;
      const cy=c==="top-left"||c==="top-right"?oy:oy+ph;
      if(spaType.rFormato==="quadrado"){
        const w2=(parseFloat(spaType.rComp)||2)*scale,h2=(parseFloat(spaType.rLarg)||2)*scale;
        out.push(retanguloPoli({x:cx-w2/2,y:cy-h2/2,w:w2,h:h2}));
      }else out.push(circuloPoli(cx,cy,((parseFloat(spaType.rDiam)||2)/2)*scale));
    }
    return out;
  })():[];
  // Contorno de roteamento = piscina ∪ spa. É por ele que o tubo corre e é dentro
  // dele que o bico pode ser solto — daí o contorno ter de nascer antes do arrasto.
  const contornoBasePx=efMap?efPoly.map(efMap):(()=>{
    if(poolFmt==="Formato L")return L_NORM.map(([u,v])=>PU(u,v));
    if(poolFmt==="Oval"||poolFmt==="Feijão"){const a=[];for(let i2=0;i2<32;i2++){const th=i2/32*2*Math.PI;a.push({x:ox+pw/2+pw/2*Math.cos(th),y:oy+ph/2+ph/2*Math.sin(th)})}return a;}
    if(poolFmt==="Oitavada"){const c=(parseFloat(pool.chanfro)||1)/L*pw,cY=(parseFloat(pool.chanfro)||1)/W*ph;return[{x:ox+c,y:oy},{x:ox+pw-c,y:oy},{x:ox+pw,y:oy+cY},{x:ox+pw,y:oy+ph-cY},{x:ox+pw-c,y:oy+ph},{x:ox+c,y:oy+ph},{x:ox,y:oy+ph-cY},{x:ox,y:oy+cY}];}
    return[{x:ox,y:oy},{x:ox+pw,y:oy},{x:ox+pw,y:oy+ph},{x:ox,y:oy+ph}];
  })();
  // No desenho livre o spa já é uma forma composta do próprio contorno — não soma de novo.
  const contornoPx=efMap?contornoBasePx:contornoComSpa(contornoBasePx,[...(spaExtBox?[retanguloPoli(spaExtBox)]:[]),...spaFmtPolis]);
  const tubeColors={retorno:"#ef4444",aspiracao:"#ec4899",dreno:"#8b5cf6",skimmer:"#f59e0b",refletor:"#f97316",nivelador:"#06b6d4",hidro:"#14b8a6",drenoQuente:"#7f1d1d",retornoQuente:"#e11d48",drenoHidro:"#059669",cascata:"#65a30d",drenoCascata:"#a16207"};
  const onDown=(key,e)=>{e.preventDefault();setDragging(key)};
  const onMove=(e)=>{if(!dragging)return;const svg=e.currentTarget;const r=svg.getBoundingClientRect();const scX=svgW/r.width,scY=svgH/r.height;const mx=((e.clientX||e.touches?.[0]?.clientX||0)-r.left)*scX;const my=((e.clientY||e.touches?.[0]?.clientY||0)-r.top)*scY;const rx=(mx-ox)/pw,ry=(my-oy)/ph;if(dragging==="casa"){setCustomPos(p=>({...p,casa:{x:Math.max(0.3,Math.min(1.8,rx)),y:Math.max(-0.3,Math.min(1.3,ry)),label:"CM",type:"casa",special:true}}))}else if(dragging==="spaExt"){
    const curSide=customPos?.spaExt?.side||spa.side||"top";
    const isH=curSide==="top"||curSide==="bottom";let side,pos;
    if(isH){if(rx<-0.2){side="left";pos=Math.max(0,Math.min(1,ry));}
      else if(rx>1.2){side="right";pos=Math.max(0,Math.min(1,ry));}
      else if(curSide==="top"&&ry>0.6){side="bottom";pos=Math.max(0,Math.min(1,rx));}
      else if(curSide==="bottom"&&ry<0.4){side="top";pos=Math.max(0,Math.min(1,rx));}
      else{side=curSide;pos=Math.max(0,Math.min(1,rx));}
    }else{if(ry<-0.2){side="top";pos=Math.max(0,Math.min(1,rx));}
      else if(ry>1.2){side="bottom";pos=Math.max(0,Math.min(1,rx));}
      else if(curSide==="left"&&rx>0.6){side="right";pos=Math.max(0,Math.min(1,ry));}
      else if(curSide==="right"&&rx<0.4){side="left";pos=Math.max(0,Math.min(1,ry));}
      else{side=curSide;pos=Math.max(0,Math.min(1,ry));}
    }
    setCustomPos(p=>({...p,spaExt:{side,pos,special:true}}));
  }else{
    // Trava no CONTORNO EFETIVO (piscina ∪ spa), não no retângulo da piscina: é o que
    // permite levar um bico para dentro do spa. Fora do contorno, gruda na parede mais perto.
    const q=pontoNoContorno({x:mx,y:my},contornoPx,{x:ox+pw/2,y:oy+ph/2});
    let nx=(q.x-ox)/pw,ny=(q.y-oy)/ph;
    // Soltou dentro do spa? Então a altura do bico passa a ser medida pela profundidade
    // do spa. spaExtBox já vem espelhado, igual ao desenho — comparar em pixel evita
    // repetir a conta do espelho e sair diferente do que está na tela.
    const dentroSpa=!!spaExtBox&&q.x>=spaExtBox.x&&q.x<=spaExtBox.x+spaExtBox.w&&q.y>=spaExtBox.y&&q.y<=spaExtBox.y+spaExtBox.h;
    const profSpa=parseFloat(String(spa?.depth??"").replace(",","."))||0;
    setCustomPos(p=>({...p,[dragging]:{...positions[dragging],x:nx,y:ny,noSpa:dentroSpa||undefined,profRef:dentroSpa&&profSpa?profSpa:undefined}}))
  }};
  const onUp=()=>setDragging(null);
  // (a estimativa antiga de tubo/barras/joelhos que vivia aqui foi removida:
  //  era código morto e concorria com o motor de material real)
  const dMin=parseFloat(pool.depthMin)||D,dMax=parseFloat(pool.depthMax)||D;
  const sloped=parseFloat(pool.depthMin)>0&&parseFloat(pool.depthMax)>0&&pool.depthMin!==pool.depthMax;
  const cutH=120,cutScale=Math.min((svgW-80)/L,(cutH-30)/Math.max(D,dMax));
  const cpw2=L*cutScale,cph2=D*cutScale,cox2=30,coy2=12;
  const hMin2=dMin*cutScale,hMax2=dMax*cutScale;
  return <div style={{display:"flex",flexDirection:"column",alignItems:"stretch",width:"100%"}}>
    <div style={{fontSize:"9px",fontWeight:"600",color:t.textMuted,marginBottom:"4px",textAlign:"center"}}>Planta Baixa</div>
    <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{width:"100%",height:"auto",display:"block",background:dark?"#0f172a":"#f8fafc",borderRadius:"6px",border:"1px solid "+(dark?"#334155":"#e2e8f0"),cursor:dragging?"grabbing":"default",touchAction:"none"}} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp} onTouchMove={e=>{onMove({currentTarget:e.currentTarget,clientX:e.touches[0].clientX,clientY:e.touches[0].clientY})}} onTouchEnd={onUp}>
      <defs><pattern id="grd" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M 10 0 L 0 0 0 10" fill="none" stroke={dark?"#1e293b":"#e2e8f0"} strokeWidth="0.3"/></pattern>{stamp&&SWATCH_SLUG[stamp]&&<clipPath id="poolClip2d">{efMap?<polygon points={efPoly.map(p=>{const q=efMap(p);return`${q.x},${q.y}`}).join(" ")}/>:poolFmt==="Oval"||poolFmt==="Feijão"?<ellipse cx={ox+pw/2} cy={oy+ph/2} rx={pw/2} ry={ph/2}/>:poolFmt==="Formato L"?<polygon points={lPts}/>:poolFmt==="Oitavada"?(()=>{const c=(parseFloat(pool.chanfro)||1)/L*pw;const cY=(parseFloat(pool.chanfro)||1)/W*ph;return<polygon points={`${ox+c},${oy} ${ox+pw-c},${oy} ${ox+pw},${oy+cY} ${ox+pw},${oy+ph-cY} ${ox+pw-c},${oy+ph} ${ox+c},${oy+ph} ${ox},${oy+ph-cY} ${ox},${oy+cY}`}/>})():<rect x={ox} y={oy} width={pw} height={ph}/>}</clipPath>}</defs>
      <rect width={svgW} height={svgH} fill="url(#grd)"/>
      {(()=>{const fill=dark?"#1e3a5f":"#dbeafe";const stroke="#2563eb";
        if(efMap)return<>
          <polygon points={efPoly.map(p=>{const q=efMap(p);return`${q.x},${q.y}`}).join(" ")} fill={fill} stroke={stroke} strokeWidth="2" strokeLinejoin="round"/>
          {efRegs.map((r,i)=>{const c=r.poligono.reduce((s,p)=>({x:s.x+p.x/r.poligono.length,y:s.y+p.y/r.poligono.length}),{x:0,y:0});const cq=efMap(c);return<g key={`reg${i}`}><polygon points={r.poligono.map(p=>{const q=efMap(p);return`${q.x},${q.y}`}).join(" ")} fill={dark?"#1e4d7a":"#bfdbfe"} stroke="#3b82f6" strokeWidth="0.8" strokeDasharray="3,2" opacity="0.85"/>{r.tipo!=="escada"&&<text x={cq.x} y={cq.y+2} textAnchor="middle" fontSize="5.5" fill={dark?"#93c5fd":"#1d4ed8"} fontWeight="700">{r.tipo==="prainha"?"PRAINHA":r.tipo==="spa"?"SPA":r.tipo==="banco"?"BANCO":""} {r.profundidadeM}m</text>}</g>})}
        </>;
        if(poolFmt==="Formato L")return<polygon points={lPts} fill={fill} stroke={stroke} strokeWidth="2"/>;
        if(poolFmt==="Oval"||poolFmt==="Feijão")return<ellipse cx={ox+pw/2} cy={oy+ph/2} rx={pw/2} ry={ph/2} fill={fill} stroke={stroke} strokeWidth="2"/>;
        if(poolFmt==="Oitavada"){const c=(parseFloat(pool.chanfro)||1)/L*pw;const cY=(parseFloat(pool.chanfro)||1)/W*ph;return<polygon points={`${ox+c},${oy} ${ox+pw-c},${oy} ${ox+pw},${oy+cY} ${ox+pw},${oy+ph-cY} ${ox+pw-c},${oy+ph} ${ox+c},${oy+ph} ${ox},${oy+ph-cY} ${ox},${oy+cY}`} fill={fill} stroke={stroke} strokeWidth="2"/>}
        if(poolFmt==="Com Spa"){const hasQ=spaType.quadrado,hasR=spaType.redondo;const spaFill=dark?"#1e3a5f":"#93c5fd";const spaStroke="#3b82f6";
          const sqW2=(parseFloat(spaType.qComp)||2)*scale,sqH2=(parseFloat(spaType.qLarg)||2)*scale;
          const rRad=((parseFloat(spaType.rDiam)||2)/2)*scale;
          const rqW=(parseFloat(spaType.rComp)||2)*scale,rqH=(parseFloat(spaType.rLarg)||2)*scale;
          const isRndSquare=spaType.rFormato==="quadrado";
          // Spa Quadrado: retângulo colado na parede
          const wallPos=(canto,w,h)=>{if(canto==="top-left")return{x:ox,y:oy-h};if(canto==="top-right")return{x:ox+pw-w,y:oy-h};if(canto==="bottom-left")return{x:ox,y:oy+ph};return{x:ox+pw-w,y:oy+ph}};
          // Spa de Canto: centrado no canto
          const cornerCenter=(canto)=>{if(canto==="top-left")return{cx:ox,cy:oy,tx:-0.45,ty:-0.45};if(canto==="top-right")return{cx:ox+pw,cy:oy,tx:0.45,ty:-0.45};if(canto==="bottom-left")return{cx:ox,cy:oy+ph,tx:-0.45,ty:0.45};return{cx:ox+pw,cy:oy+ph,tx:0.45,ty:0.45}};
          return<>{hasR&&(()=>{const c=cornerCenter(spaType.rCanto);if(isRndSquare)return<><rect x={c.cx-rqW/2} y={c.cy-rqH/2} width={rqW} height={rqH} rx="2" fill={spaFill} stroke={spaStroke} strokeWidth="1.5" strokeDasharray="4,2"/><text x={c.cx+rqW/2*c.tx} y={c.cy+rqH/2*c.ty+2} textAnchor="middle" fontSize="6" fill="#1d4ed8" fontWeight="700">SPA</text></>;return<><circle cx={c.cx} cy={c.cy} r={rRad} fill={spaFill} stroke={spaStroke} strokeWidth="1.5" strokeDasharray="4,2"/><text x={c.cx+rRad*c.tx} y={c.cy+rRad*c.ty+2} textAnchor="middle" fontSize="6" fill="#1d4ed8" fontWeight="700">SPA</text></>})()}{hasQ&&(()=>{const p=wallPos(spaType.qCanto,sqW2,sqH2);return<><rect x={p.x} y={p.y} width={sqW2} height={sqH2} rx="2" fill={spaFill} stroke={spaStroke} strokeWidth="1.5" strokeDasharray="4,2"/><text x={p.x+sqW2/2} y={p.y+sqH2/2+3} textAnchor="middle" fontSize="6" fill="#1d4ed8" fontWeight="700">SPA Q</text></>})()}<rect x={ox} y={oy} width={pw} height={ph} rx="1" fill={fill} stroke={stroke} strokeWidth="2"/></>};
        // FORA DE ESQUADRO COM DIAGONAL (26/10/2026): a forma REAL, montada
        // pelos lados e pela diagonal (motor/quadrilatero.js), na mesma escala
        // da planta. Sem diagonal segue o trapézio de antes, só ilustrativo.
        const qd=wMode==="irregular"&&ar?.quadrilatero?.vertices?.length===4?ar.quadrilatero:null;
        if(qd){
          const vs=qd.vertices,mx=Math.min(...vs.map(v=>v.x)),my=Math.min(...vs.map(v=>v.y));
          const P=v=>({x:ox+(v.x-mx)*scale,y:oy+(v.y-my)*scale});
          const ps=vs.map(P),nomes=["A","B","C","D"];
          const cx=ps.reduce((s2,q)=>s2+q.x,0)/4,cy=ps.reduce((s2,q)=>s2+q.y,0)/4;
          return<><polygon points={ps.map(q=>`${q.x},${q.y}`).join(" ")} fill={fill} stroke={stroke} strokeWidth="2"/>
            <line x1={ps[0].x} y1={ps[0].y} x2={ps[2].x} y2={ps[2].y} stroke="#f59e0b" strokeWidth="0.8" strokeDasharray="4,3"/>
            <line x1={ps[1].x} y1={ps[1].y} x2={ps[3].x} y2={ps[3].y} stroke="#f59e0b" strokeWidth="0.8" strokeDasharray="4,3"/>
            {ps.map((q,i)=><text key={"qv"+i} x={q.x+(q.x<cx?-7:4)} y={q.y+(q.y<cy?-3:8)} fontSize="7" fontWeight="800" fill="#b45309">{nomes[i]}</text>)}
            <text x={cx} y={oy-7} textAnchor="middle" fontSize="7" fill="#b45309" fontWeight="700">Fora de esquadro · forma medida pelas diagonais</text></>;
        }
        if(wMode==="irregular"&&walls.length>=2){const w0=parseFloat(walls[0]?.l)||L,w1=parseFloat(walls[1]?.l)||W,w2=parseFloat(walls[2]?.l)||L,w3=parseFloat(walls[3]?.l)||W;const topW=Math.min(w0/L,1.2)*pw,botW=Math.min(w2/L,1.2)*pw,leftH=Math.min(w3/W,1.2)*ph,rightH=Math.min(w1/W,1.2)*ph;const offT=(pw-topW)/2,offB=(pw-botW)/2;const pts=`${ox+offT},${oy} ${ox+offT+topW},${oy} ${ox+offB+botW},${oy+Math.max(leftH,rightH)} ${ox+offB},${oy+Math.max(leftH,rightH)}`;return<><polygon points={pts} fill={fill} stroke={stroke} strokeWidth="2" strokeDasharray="6,2"/><text x={ox+pw/2} y={oy-7} textAnchor="middle" fontSize="7" fill="#f59e0b" fontWeight="700">⚠ Fora de esquadro</text></>;};
        return<rect x={ox} y={oy} width={pw} height={ph} rx="1" fill={fill} stroke={stroke} strokeWidth="2"/>;
      })()}
      {stamp&&SWATCH_SLUG[stamp]&&<image href={`/swatches/${SWATCH_SLUG[stamp]}.png`} x={ox} y={oy} width={pw} height={ph} preserveAspectRatio="xMidYMid slice" clipPath="url(#poolClip2d)" opacity="0.85"/>}
      {poolFmt==="Com prainha"&&!pontaOk&&(()=>{const a=PU(0,0),b=PU(Math.min(prai.comp/L,1),1);const x0=Math.min(a.x,b.x),y0=Math.min(a.y,b.y),wq=Math.abs(b.x-a.x),hq=Math.abs(b.y-a.y);return<g><rect x={x0} y={y0} width={wq} height={hq} rx="1" fill={dark?"#1e4d7a":"#bfdbfe"} stroke="#2563eb" strokeWidth="0.5"/>{prai.medida&&<text x={x0+wq/2} y={y0+hq/2+3} textAnchor="middle" fontSize="5.5" fontWeight="700" fill={dark?"#93c5fd":"#1d4ed8"}>{prai.comp}m · {prai.prof}m</text>}</g>})()}
      {/* PONTA EM NÍVEIS (24/10/2026) — cada nível da largura toda é um
          retângulo, do mais raso (mais claro) ao mais fundo. Rótulo deitado
          quando o degrau é estreito. */}
      {pontaOk&&(()=>{
        const tons=dark?["#2f6aa6","#2a5f96","#245485","#1f4a76"]:["#e8f1ff","#d6e7fe","#c4dcfd","#b2d1fc"];
        const caixa=(u0,v0,u1,v1)=>{const a=PU(u0,v0),b=PU(u1,v1);return{x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(b.x-a.x),h:Math.abs(b.y-a.y)}};
        const f2=v=>v.toFixed(2).replace(".",",");
        const rotulo=(r,txt,curto,key,cor)=>{const deitado=r.w<r.h&&r.w<38;const cx=r.x+r.w/2,cy=r.y+r.h/2;return<text key={key} x={cx} y={cy+2} textAnchor="middle" fontSize={deitado?"6":"5.2"} fontWeight="700" fill={cor} transform={deitado?`rotate(-90 ${cx} ${cy})`:undefined}>{deitado?curto:txt}</text>};
        const els=[];
        pontaOk.niveis.forEach((nv,i)=>{
          const r=caixa(nv.x0/L,0,nv.x1/L,1);
          els.push(<rect key={"nv"+i} x={r.x} y={r.y} width={r.w} height={r.h} fill={tons[Math.min(i,tons.length-1)]} stroke="#2563eb" strokeWidth="0.6"/>);
          els.push(rotulo(r,`${nv.tipo==="prainha"?"PRAINHA":nv.rotulo} ${f2(nv.avanco)} · prof. ${f2(nv.prof)}m`,`${nv.tipo==="prainha"?"PRAINHA":nv.rotulo} · ${f2(nv.prof)}m`,"nt"+i,dark?"#bfdbfe":"#1d4ed8"));
        });
        return<g>{els}</g>;
      })()}
      {/* BANCO LATERAL — faixa encostada na lateral escolhida, de ponta a
          ponta. Usa o mesmo PU()/espelho do resto: virar a piscina vira o
          banco junto. Com prainha de medida ele para no degrau. */}
      {banco&&(banco.niveis||[]).length<=1&&(()=>{
        const v0=banco.lado==="cima"?0:1-banco.larg/W;
        const u0=Math.min((banco.x0||0)/L,1);
        const a0=PU(u0,v0),b0=PU(1,v0+banco.larg/W);
        const x0=Math.min(a0.x,b0.x),y0=Math.min(a0.y,b0.y);
        const wq=Math.abs(b0.x-a0.x),hq=Math.abs(b0.y-a0.y);
        const rot=hq<14;   // faixa estreita: o texto so cabe deitado
        return<g>
          <rect x={x0} y={y0} width={wq} height={hq} rx="1" fill={dark?"#2d3a4a":"#c7d2fe"} stroke="#6366f1" strokeWidth="0.8" strokeDasharray="3,2" opacity="0.75"/>
          {banco.medida&&<text x={x0+wq/2} y={y0+hq/2+2} textAnchor="middle" fontSize={rot?"5":"5.5"} fontWeight="700" fill={dark?"#a5b4fc":"#4338ca"}>
            BANCO {banco.larg.toFixed(2).replace(".",",")}m · prof. {banco.prof.toFixed(2).replace(".",",")}m
          </text>}
        </g>;
      })()}
      {/* ESCADA LATERAL (24/10/2026) — uma faixa por degrau, da parede para
          dentro, do mais raso ao mais fundo. Mesmo PU()/espelho do banco. */}
      {banco&&(banco.niveis||[]).length>1&&(()=>{
        const f2=v=>v.toFixed(2).replace(".",",");
        const u0=Math.min((banco.x0||0)/L,1);
        let acc=0;
        return<g>{banco.niveis.map((nv,i)=>{
          const a=acc,b=acc+nv.larg;acc=b;
          const v0=banco.lado==="cima"?a/W:1-b/W,v1=banco.lado==="cima"?b/W:1-a/W;
          const p=PU(u0,v0),q=PU(1,v1);
          const x0=Math.min(p.x,q.x),y0=Math.min(p.y,q.y),wq=Math.abs(q.x-p.x),hq=Math.abs(q.y-p.y);
          return<g key={"esc"+i}>
            <rect x={x0} y={y0} width={wq} height={hq} fill={dark?["#3a4766","#334060","#2c3858"][Math.min(i,2)]:["#e0e7ff","#c7d2fe","#b4c0fc"][Math.min(i,2)]} stroke="#6366f1" strokeWidth="0.8"/>
            <text x={x0+wq/2} y={y0+hq/2+2} textAnchor="middle" fontSize={hq<10?"4.6":"5.2"} fontWeight="700" fill={dark?"#c7d2fe":"#4338ca"}>D{i+1} {f2(nv.larg)} · prof. {f2(nv.prof)}m</text>
          </g>;
        })}</g>;
      })()}
      {extras.length>0&&extras.map((e,i)=>{const pf=v=>parseFloat(String(v||"").replace(",","."))||0;const el=pf(e.l),ew=pf(e.w);if(el<=0||ew<=0)return null;const ePw=el*scale,ePh=ew*scale;const desc=(e.desc||"").toLowerCase();const isBank=desc.includes("banco");const isPrainha=desc.includes("prainha");const isDegrau=desc.includes("degrau");const eColor=isPrainha?(dark?"#1e4d7a":"#bfdbfe"):isBank?(dark?"#2d3a4a":"#c7d2fe"):(dark?"#1e3a5f":"#ddd6fe");const eX=isPrainha?ox:isBank?ox:(ox+pw-ePw);const eY=isPrainha?oy:(oy+ph-ePh);const m1={x:MX(eX),y:MY(eY)},m2={x:MX(eX+ePw),y:MY(eY+ePh)};const rx0=Math.min(m1.x,m2.x),ry0=Math.min(m1.y,m2.y);return<g key={`ext${i}`}><rect x={rx0} y={ry0} width={ePw} height={ePh} rx="2" fill={eColor} stroke={dark?"#475569":"#6366f1"} strokeWidth="0.8" strokeDasharray="3,2" opacity="0.7"/><text x={rx0+ePw/2} y={ry0+ePh/2+3} textAnchor="middle" fontSize="5.5" fill={dark?"#94a3b8":"#4f46e5"} fontWeight="600">{e.desc||"Extra"}</text></g>})}
      {spaExtBox&&(()=>{const {x:sx,y:sy,w:sw2,h:sh}=spaExtBox;return<g style={{cursor:"grab"}} onMouseDown={e=>{e.preventDefault();setDragging("spaExt")}} onTouchStart={e=>{e.preventDefault();setDragging("spaExt")}}><rect x={sx} y={sy} width={sw2} height={sh} rx="3" fill={dark?"#1e3a5f":"#93c5fd"} stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="4,2"/><text x={sx+sw2/2} y={sy+sh/2+3} textAnchor="middle" fontSize="7" fill="#1d4ed8" fontWeight="700">SPA</text></g>;})()}
      <text x={ox+pw/2} y={oy+ph/2-3} textAnchor="middle" fontSize="8" fill={dark?"#94a3b8":"#64748b"} fontWeight="600">PISCINA</text>
      <text x={ox+pw/2} y={oy+ph/2+7} textAnchor="middle" fontSize="7" fill={dark?"#94a3b8":"#64748b"}>A= {ar.tot}m2</text>
      <text x={ox+pw/2} y={oy-10} textAnchor="middle" fontSize="7" fontWeight="600" fill="#64748b">{L}m</text>
      <text x={ox+pw+16} y={oy+ph/2+3} textAnchor="middle" fontSize="7" fontWeight="600" fill="#64748b">{W}m</text>
      <rect x={cmX} y={cmY} width={cmW+8} height={cmH} rx="2" fill={dark?"#1e293b":"#f1f5f9"} stroke="#475569" strokeWidth="1.5" style={{cursor:"grab"}} onMouseDown={e=>{e.preventDefault();setDragging("casa")}} onTouchStart={e=>{e.preventDefault();setDragging("casa")}}/>
      <text x={cmX+(cmW+8)/2} y={cmY+cmH/2} textAnchor="middle" fontSize="5" fontWeight="700" fill="#475569">CM</text>
      {(() => {
        // ROTEAMENTO INTELIGENTE UNIFICADO (padrão do motor da hidráulica):
        // todo formato roteia pelo CONTORNO real da piscina — cada sistema corre
        // num anel externo próprio (bandas paralelas, não se cruzam), cada bico
        // entra pelo ponto mais próximo (caminho mais curto), um RAMAL COLETOR
        // único interliga todos os bicos + a casa pelos menores arcos, e um tronco
        // ortogonal fecha na casa de máquinas. Sem casos hardcoded → nunca trava.
        // Tudo em METROS num referencial único (px → m pela mesma conversão),
        // para o motor medir tubo de verdade em vez de estimar.
        const pxPerM0=efMap?efEsc:scale;
        const p2m=q=>({x:(q.x-ox)/pxPerM0,y:(q.y-oy)/pxPerM0});
        const m2p=q=>({x:ox+q.x*pxPerM0,y:oy+q.y*pxPerM0});
        const contornoM=contornoPx.map(p2m);
        const casaM=p2m({x:cmX,y:cmY+cmH/2});
        const zCasa=Math.max(0,D-0.30); // linha de tubo na chegada da casa de máquinas
        // ângulos retos (padrão prancha) só em lados retos; oval/feijão/desenho livre ficam suaves
        const ortho=!efMap&&["Retangular","Retangular irregular","Formato L","Com prainha","Com Spa","Personalizado"].includes(poolFmt);
        const autoP=autoPositions(L,W,disps,invertSide,poolFmt,optsAuto);
        const pipes=[];
        const sysData={};
        let sysIdx=0;
        SYSTEMS.forEach(sysType=>{
          const devs=Object.entries(positions).filter(([k,p])=>p.type===sysType&&!p.special&&autoP[k]);
          if(devs.length===0||SEM_TUBO.includes(sysType))return;
          const col=tubeColors[sysType]||"#999";
          const devsM=devs.map(([k,p2])=>({...p2m({x:ox+p2.x*pw,y:oy+p2.y*ph}),key:k,label:p2.label,floor:!!p2.floor,z:alturaBicoP(sysType,p2.floor,p2.profRef),zBorda:p2.profRef||D}));
          const r=ramalSistema({tipo:sysType,devs:devsM,contorno:contornoM,cm:casaM,zCasa,off:0.25+sysIdx*0.09,ortho,diam:dn[sysType]||50,reto:disps.drenoHidro!==undefined&&sysType!=="dreno"});
          sysData[sysType]={...r,col,devs};
          // desenho a partir do MESMO traçado que foi medido
          r.stubs.forEach(([d,q],i2)=>{const a=m2p(d),b=m2p(q);pipes.push(<line key={"st_"+sysType+i2} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={col} strokeWidth="2" strokeLinecap="round" opacity="0.6"/>)});
          r.tracado.forEach((trecho,ti)=>{const d=trecho.map(m2p).map((q,i2)=>(i2?"L":"M")+q.x.toFixed(1)+","+q.y.toFixed(1)).join(" ");pipes.push(<path key={"tr_"+sysType+ti} d={d} fill="none" stroke={col} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7"/>)});
          pipes.push(<rect key={"cm_"+sysType} x={cmX-1} y={cmY+cmH/2-3} width="6" height="6" rx="1" fill={col} opacity="0.9"/>);
          sysIdx++;
        });
        window._sysData=sysData;
        return pipes;
      })()}
      {Object.entries(positions).filter(([k,p])=>!p.special&&autoPositions(L,W,disps,invertSide,poolFmt,optsAuto)[k]).map(([key,p])=>{const cx2=ox+p.x*pw,cy2=oy+p.y*ph,col=tubeColors[p.type]||"#666";return <g key={key} onMouseDown={e=>onDown(key,e)} onTouchStart={e=>{e.preventDefault();setDragging(key)}} style={{cursor:"grab"}}>{p.floor?<><circle cx={cx2} cy={cy2} r="6" fill="none" stroke={col} strokeWidth="1.5"/><line x1={cx2-3} y1={cy2-3} x2={cx2+3} y2={cy2+3} stroke={col} strokeWidth="1"/><line x1={cx2+3} y1={cy2-3} x2={cx2-3} y2={cy2+3} stroke={col} strokeWidth="1"/></>:p.type==="skimmer"?<rect x={cx2-3} y={cy2-6} width="6" height="12" rx="1" fill="none" stroke={col} strokeWidth="1.5"/>:(p.type==="retorno"||p.type==="hidro")?<rect x={cx2-3} y={cy2-5} width="6" height="10" rx="5" fill={col} opacity="0.3" stroke={col} strokeWidth="1.5"/>:p.type==="aspiracao"?<rect x={cx2-5} y={cy2-3} width="10" height="6" rx="5" fill={col} opacity="0.3" stroke={col} strokeWidth="1.5"/>:<circle cx={cx2} cy={cy2} r="5" fill={col} opacity="0.3" stroke={col} strokeWidth="1.5"/>}<text x={cx2} y={cy2+(p.floor?12:p.type==="skimmer"?10:12)} textAnchor="middle" fontSize="5" fontWeight="700" fill={col}>{p.label}</text></g>})}
    </svg>
    <div style={{display:"flex",gap:"6px",marginTop:"6px",flexWrap:"wrap"}}>
      {[["R","Retorno","#ef4444"],["A","Asp.","#ec4899"],["D","Dreno","#8b5cf6"],["SK","Skim.","#f59e0b"],["L","LED","#f97316"],["N","Niv.","#06b6d4"],["H","Hidro","#14b8a6"],...(disps.drenoHidro>0?[["RH","Ralo Hidro","#059669"]]:[]),["DQ","Ralo Q.","#7f1d1d"],["RQ","Ret. Q.","#e11d48"],...(disps.cascata>0?[["C","Cascata","#65a30d"]]:[]),...(disps.drenoCascata>0?[["RC","Ralo Casc.","#a16207"]]:[]),["CM","Casa M.","#475569"]].map(([s,lb,c])=><div key={s} style={{display:"flex",alignItems:"center",gap:"2px"}}><div style={{width:"8px",height:"3px",borderRadius:"1px",background:c}}/><span style={{fontSize:"6px",color:t.textMuted}}>{lb}</span></div>)}
      <button className="no-pdf" onClick={()=>{setCustomPos({});setTubeOffsets({})}} style={{fontSize:"6px",padding:"1px 4px",borderRadius:"3px",border:"1px solid "+(dark?"#334155":"#e2e8f0"),background:"transparent",color:t.textMuted,cursor:"pointer",marginLeft:"auto"}}>Reset</button>
    </div>
    <div style={{fontSize:"9px",fontWeight:"600",color:t.textMuted,marginTop:"10px",marginBottom:"4px",textAlign:"center"}}>Corte Lateral</div>
    <svg viewBox={`0 0 ${svgW} ${cutH}`} style={{width:"100%",height:"auto",display:"block",background:dark?"#0f172a":"#f8fafc",borderRadius:"6px",border:"1px solid "+(dark?"#334155":"#e2e8f0")}}>
      {/* PONTA EM NÍVEIS (24/10/2026): o perfil desce em escada — borda,
          cada degrau/prainha na sua profundidade, depois o fundo. Sem
          degrau, o perfil de sempre. */}
      {(()=>{
        const dF=x=>sloped?dMin+(dMax-dMin)*(x/L):D;
        const P=([x,d])=>`${(cox2+x*cutScale).toFixed(1)},${(coy2+d*cutScale).toFixed(1)}`;
        if(!pontaCorte)return<polygon points={sloped?(cox2+","+coy2+" "+(cox2+cpw2)+","+coy2+" "+(cox2+cpw2)+","+(coy2+hMax2)+" "+cox2+","+(coy2+hMin2)):(cox2+","+coy2+" "+(cox2+cpw2)+","+coy2+" "+(cox2+cpw2)+","+(coy2+cph2)+" "+cox2+","+(coy2+cph2))} fill={dark?"#1e3a5f":"#dbeafe"} stroke="#2563eb" strokeWidth="2"/>;
        const degs=pontaCorte.niveis;
        const pts=[[0,0]];
        degs.forEach(n=>pts.push([n.x0,n.prof],[n.x1,n.prof]));
        const xf=pontaCorte.fim;
        pts.push([xf,dF(xf)],[L,dF(L)],[L,0]);
        const f2=v=>v.toFixed(2).replace(".",",");
        return<g>
          <polygon points={pts.map(P).join(" ")} fill={dark?"#1e3a5f":"#dbeafe"} stroke="#2563eb" strokeWidth="2" strokeLinejoin="round"/>
          {degs.map((n,i)=><text key={"cp"+i} x={cox2+(n.x0+n.x1)/2*cutScale} y={coy2+n.prof*cutScale-2.5} textAnchor="middle" fontSize="5" fontWeight="700" fill={dark?"#93c5fd":"#1d4ed8"}>{f2(n.prof)}</text>)}
        </g>;
      })()}
      <line x1={cox2+2} y1={coy2+3} x2={cox2+cpw2-2} y2={coy2+3} stroke="#0ea5e9" strokeWidth="0.6" strokeDasharray="4,2"/>
      <text x={cox2+cpw2/2} y={coy2+13} textAnchor="middle" fontSize="6" fill="#0ea5e9">N.A.</text>
      <text x={cox2+cpw2/2} y={(sloped?Math.max(coy2+hMax2,coy2+hMin2):coy2+cph2)+14} textAnchor="middle" fontSize="7" fontWeight="600" fill="#64748b">{L}m</text>
      {!pontaCorte&&<text x={cox2-14} y={coy2+(sloped?hMin2:cph2)/2+3} textAnchor="middle" fontSize="7" fontWeight="600" fill="#64748b">{sloped?dMin:D}m</text>}
      {/* O banco corre PARALELO a este corte, entao nao e cortado: aparece
          tracejado, como o que esta atras do plano — convencao de desenho. */}
      {banco&&banco.medida&&(banco.niveis||[]).length>1&&(()=>{
        // ESCADA LATERAL: um tracejado por degrau, todos atrás do corte
        const x0=cox2+cpw2*Math.min((banco.x0||0)/L,1);
        return<g>{banco.niveis.map((nv,i)=>{const yb=coy2+nv.prof*cutScale;return<g key={"ce"+i}>
          <line x1={x0+2} y1={yb} x2={cox2+cpw2-2} y2={yb} stroke="#6366f1" strokeWidth="1" strokeDasharray="5,3"/>
          <text x={x0+6+i*70} y={yb-2.5} fontSize="5" fontWeight="700" fill="#6366f1">escada D{i+1} (atrás do corte) −{nv.prof.toFixed(2).replace(".",",")}m</text>
        </g>})}</g>;
      })()}
      {banco&&banco.medida&&(banco.niveis||[]).length<=1&&(()=>{
        const escY=(sloped?hMin2:cph2)/Math.max(D,0.01);
        const yb=coy2+banco.prof*escY;
        const x0=cox2+cpw2*Math.min((banco.x0||0)/L,1);
        return<g>
          <line x1={x0+2} y1={yb} x2={cox2+cpw2-2} y2={yb} stroke="#6366f1" strokeWidth="1.2" strokeDasharray="5,3"/>
          <text x={x0+6} y={yb-3} fontSize="5.4" fontWeight="700" fill="#6366f1">banco (atrás do corte) −{banco.prof.toFixed(2).replace(".",",")}m</text>
        </g>;
      })()}
      {sloped&&<text x={cox2+cpw2+16} y={coy2+hMax2/2+3} textAnchor="middle" fontSize="7" fontWeight="600" fill="#64748b">{dMax}m</text>}
    </svg>
    {/* No PDF a lista de tubo/curva/te só vai quando o orçamento marca
        "Material hidráulico no PDF" (Marcos, 28/10/2026) — a tela segue
        mostrando sempre. */}
    {mostrarMaterial&&<div style={{marginTop:"8px",background:dark?"#1e293b":"#fff",borderRadius:"6px",padding:"8px",border:"1px solid "+(dark?"#334155":"#e2e8f0")}}>
      <div style={{fontSize:"9px",fontWeight:"700",color:blue,marginBottom:"6px"}}>MATERIAL HIDRAULICO</div>
      {SYSTEMS.filter(s2=>window._sysData?.[s2]).map(sysType=>{const sd=window._sysData[sysType];const col=tubeColors[sysType];return <div key={"mat_"+sysType} style={{marginBottom:"6px",padding:"4px 6px",background:dark?"#0f172a":"#f8fafc",borderRadius:"4px",borderLeft:"3px solid "+col}}>
        <div style={{fontSize:"8px",fontWeight:"700",color:col,marginBottom:"2px"}}>{ROTULO_SIS[sysType]||sysType} ({sd.bicos}x) · {sd.diam===34?'Ø3/4"':`Ø${sd.diam}mm`}</div>
        <div style={{display:"flex",gap:"8px",fontSize:"8px",color:t.text,flexWrap:"wrap"}}>
          <span>Tubo: <b>{sd.tuboM.toFixed(1)}m</b></span>
          <span>Curva Longa: <b>{sd.curvas}</b></span>
          {sd.tes>0&&<span>Te: <b>{sd.tes}</b></span>}
          {sd.desnivel>0.05&&<span style={{color:t.textMuted}}>(inclui {sd.desnivel.toFixed(2)}m de subida)</span>}
        </div>
      </div>})}
      <div style={{borderTop:"1px solid "+(dark?"#334155":"#e2e8f0"),marginTop:"4px",paddingTop:"4px",fontSize:"8px",color:t.text}}>
        {(()=>{const tt=totaisHidraulica(window._sysData||{});return <>
          {tt.agua.map(a=><div key={a.diam} style={{marginTop:"2px"}}><b>PVC {a.diam}mm: </b>Tubo: <b>{a.tubo.toFixed(1)}m</b> ({a.barras} barras de {BARRA_M}m) | Curva Longa: <b>{a.curvas}</b> | Te: <b>{a.tes}</b></div>)}
          {tt.led.tubo>0&&<div style={{marginTop:"2px"}}><b>Eletroduto 3/4": </b>Tubo: <b>{tt.led.tubo.toFixed(1)}m</b> ({tt.led.barras} barras de {BARRA_M}m) | Curva: <b>{tt.led.curvas}</b></div>}
          {(disps.nivelador||0)>0&&<div style={{marginTop:"2px",color:t.textMuted}}>Nivelador ({disps.nivelador}x): sem canamento</div>}
        </>})()}
      </div>
    </div>}
    <div style={{display:"flex",gap:"8px",marginTop:"6px",flexWrap:"wrap",fontSize:"7px",color:t.textMuted}}>
      <span>Area: {ar.tot}m2</span><span>Chao: {ar.chaoTot}m2</span><span>Paredes: {ar.par}m2</span><span>Perim: {ar.perim}m</span><span>Vol: {ar.vol}m3</span>
    </div>
  </div>;
};

// ═══ ISOMETRIC VIEW ═══
const IsometricView=React.forwardRef(({pool,spa,disps,dark,t,poolFmt,clientName,autoPositions,customPos={},invertSide=false,devHeights={},stamp="",spaType={redondo:false,quadrado:true},extras=[],desenho=null,flipH=false,flipV=false,ladoPrainha=null,raloQuenteParede=false,dn={}},ref)=>{
  let L=parseFloat(pool.length)||6,W=parseFloat(pool.width)||3;
  const D=parseFloat(pool.depth)||1.4;
  // Desenho livre: projeta o contorno efetivo real; L/W viram o bounding box do desenho
  const efPoly0=desenho&&desenho.vertices&&desenho.vertices.length>=3?contornoEfetivo(desenho):null;
  let efPoly=null,efRegs=[];
  if(efPoly0){
    const exs=efPoly0.map(p=>p.x),eys=efPoly0.map(p=>p.y);
    const mnX=Math.min(...exs),mnY=Math.min(...eys);
    L=Math.max(0.5,Math.max(...exs)-mnX);W=Math.max(0.5,Math.max(...eys)-mnY);
    efPoly=efPoly0.map(p=>({x:p.x-mnX,y:p.y-mnY}));
    efRegs=regioesProfundidade(desenho,D).filter(r=>r.profundidadeM!==null).map(r=>({...r,poligono:r.poligono.map(p=>({x:p.x-mnX,y:p.y-mnY}))}));
  }
  const svgW=640,svgH=440,cos30=Math.cos(Math.PI/6),sin30=0.5;
  const mX=28,mYt=54,mYb=90;
  const totalX=L+2.9;
  const s=Math.min((svgW-2*mX)/((totalX+W)*cos30),(svgH-mYt-mYb)/(D+(totalX+W)*sin30));
  const ox=mX+W*cos30*s,oy=mYt+D*s;
  // Espelho da piscina em METROS (a casa de máquinas fica fora do espelho)
  const FX=x=>flipH?L-x:x, FY=y=>flipV?W-y:y;
  const iso=(x,y,z)=>({x:ox+(x-y)*cos30*s,y:oy+(x+y)*sin30*s-z*s});
  const pt=(x,y,z)=>{const p=iso(x,y,z);return`${p.x.toFixed(1)},${p.y.toFixed(1)}`};
  const pts=arr=>arr.map(([x,y,z])=>pt(x,y,z)).join(' ');
  const pth=arr=>arr.map(([x,y,z],i)=>{const p=iso(x,y,z);return(i?'L':'M')+`${p.x.toFixed(1)} ${p.y.toFixed(1)}`}).join(' ');
  const retQ=disps.retorno||0,aspQ=disps.aspiracao||0,drQ=disps.dreno||0;
  const skQ=disps.skimmer||0,ledQ=disps.refletor||0,nivQ=disps.nivelador||0,hidQ=disps.hidro||0;
  const dqQ=disps.drenoQuente||0,rqQ=disps.retornoQuente||0;
  const C={retorno:"#3b82f6",aspiracao:"#ec4899",dreno:"#8b5cf6",skimmer:"#f97316",refletor:"#eab308",nivelador:"#06b6d4",hidro:"#10b981",drenoQuente:"#7f1d1d",retornoQuente:"#e11d48",drenoHidro:"#059669",cascata:"#65a30d",drenoCascata:"#a16207"};
  const dk=dark;const els=[];
  const swSlug=stamp?SWATCH_SLUG[stamp]:null;
  const floorFill=dk?"#1e3a5f":"#bfdbfe";
  const isoImg=(key,p0,pX,pY,clip,op)=>{const ta=(pX.x-p0.x).toFixed(2),tb=(pX.y-p0.y).toFixed(2),tc=(pY.x-p0.x).toFixed(2),td=(pY.y-p0.y).toFixed(2);return<image key={key} href={`/swatches/${swSlug}.png`} x="0" y="0" width="1" height="1" transform={`matrix(${ta},${tb},${tc},${td},${p0.x.toFixed(2)},${p0.y.toFixed(2)})`} clipPath={`url(#${clip})`} opacity={op} preserveAspectRatio="none"/>;};
  // Background
  els.push(<rect key="bg" x="0" y="0" width={svgW} height={svgH} fill={dk?"#0f172a":"#f8fafc"}/>);
  const wZ=D*0.91;
  const isOval=poolFmt==="Oval"||poolFmt==="Feijão";
  const isLFmt=poolFmt==="Formato L";
  const isOitavada=poolFmt==="Oitavada";
  const N=24;
  if(efPoly){
    // ── Forma livre: chão, pisos rasos, paredes, água e borda do contorno real ──
    const v=efPoly.map(p=>[p.x,p.y]);
    const nv=v.length;
    // classifica cada aresta como frente (voltada ao observador) ou fundo, pela normal externa
    const ehFrente=[];
    for(let i=0;i<nv;i++){
      const [x1,y1]=v[i],[x2,y2]=v[(i+1)%nv];
      const len=Math.hypot(x2-x1,y2-y1)||1;
      let nx=(y2-y1)/len,ny=-(x2-x1)/len;
      const mid={x:(x1+x2)/2+nx*0.06,y:(y1+y2)/2+ny*0.06};
      if(pontoDentro(mid,efPoly)){nx=-nx;ny=-ny;} // garante normal para FORA
      ehFrente.push(nx+ny>0); // no iso, +x/+y apontam para o observador
    }
    // Chão do corpo (profundidade total)
    const flPts=v.map(([x,y])=>pt(x,y,0)).join(' ');
    els.push(<polygon key="fl" points={flPts} fill={floorFill} opacity="0.7"/>);
    if(swSlug){const p00=iso(0,0,0),pL0=iso(L,0,0),p0W=iso(0,W,0);els.push(<defs key="defsLivre"><clipPath id="isoFlClip"><polygon points={flPts}/></clipPath></defs>);els.push(isoImg("flImg",p00,pL0,p0W,"isoFlClip","0.85"));}
    // Pisos rasos (prainha/spa/degraus da escada) na profundidade própria
    efRegs.forEach((r,i)=>{
      const z=Math.max(0,D-r.profundidadeM);
      els.push(<polygon key={`reg${i}`} points={r.poligono.map(p=>pt(p.x,p.y,z)).join(' ')} fill={dk?"#2a5a8f":"#93c5fd"} stroke="#2563eb" strokeWidth="0.6" opacity="0.9"/>);
    });
    // Paredes do fundo (atrás da água, esmaecidas)
    for(let i=0;i<nv;i++){if(ehFrente[i])continue;const [x1,y1]=v[i],[x2,y2]=v[(i+1)%nv];els.push(<polygon key={`wl${i}`} points={pts([[x1,y1,0],[x2,y2,0],[x2,y2,D],[x1,y1,D]])} fill={dk?"#1a3060":"#7dd3fc"} opacity="0.25"/>);}
    // Água
    els.push(<polygon key="wtr" points={v.map(([x,y])=>pt(x,y,wZ)).join(' ')} fill={dk?"#1d4ed8":"#3b82f6"} opacity="0.22"/>);
    [0.25,0.5,0.75].forEach((f,i)=>els.push(<line key={`sh${i}`} x1={iso(L*0.12,W*f,wZ).x} y1={iso(L*0.12,W*f,wZ).y} x2={iso(L*0.88,W*f,wZ).x} y2={iso(L*0.88,W*f,wZ).y} stroke="#93c5fd" strokeWidth="0.5" opacity="0.4" strokeDasharray="5,4"/>));
    // Paredes da frente
    for(let i=0;i<nv;i++){if(!ehFrente[i])continue;const [x1,y1]=v[i],[x2,y2]=v[(i+1)%nv];els.push(<polygon key={`wf${i}`} points={pts([[x1,y1,0],[x2,y2,0],[x2,y2,D],[x1,y1,D]])} fill={dk?"#1e4080":"#93c5fd"} stroke="#2563eb" strokeWidth="1"/>);}
    // Borda + verticais dos cantos
    els.push(<polygon key="rim" points={v.map(([x,y])=>pt(x,y,D)).join(' ')} fill="none" stroke="#2563eb" strokeWidth="2.5"/>);
    if(nv<=16)v.forEach(([x,y],i)=>{const a2=iso(x,y,0),b2=iso(x,y,D);els.push(<line key={`cv${i}`} x1={a2.x} y1={a2.y} x2={b2.x} y2={b2.y} stroke="#2563eb" strokeWidth="1" opacity="0.35"/>);});
    // Rótulos das regiões (prainha/spa)
    efRegs.forEach((r,i)=>{
      if(r.tipo==="escada")return;
      const c=r.poligono.reduce((s,p)=>({x:s.x+p.x/r.poligono.length,y:s.y+p.y/r.poligono.length}),{x:0,y:0});
      const q=iso(c.x,c.y,D-r.profundidadeM);
      els.push(<text key={`regL${i}`} x={q.x} y={q.y+3} textAnchor="middle" fontSize="7.5" fill={dk?"#bfdbfe":"#1d4ed8"} fontWeight="700">{r.tipo==="prainha"?"PRAINHA":"SPA"} {r.profundidadeM}m</text>);
    });
  } else if(isOitavada){
    const ch=parseFloat(pool.chanfro)||1;
    // 8 vértices do octógono (sentido horário visto de cima)
    const v=[[ch,0],[L-ch,0],[L,ch],[L,W-ch],[L-ch,W],[ch,W],[0,W-ch],[0,ch]];
    // Chão
    const flPts=v.map(([x,y])=>pt(x,y,0)).join(' ');
    els.push(<polygon key="fl" points={flPts} fill={floorFill} opacity="0.7"/>);
    if(swSlug){const p00=iso(0,0,0),pL0=iso(L,0,0),p0W=iso(0,W,0);els.push(<defs key="defsOit"><clipPath id="isoFlClip"><polygon points={flPts}/></clipPath></defs>);els.push(isoImg("flImg",p00,pL0,p0W,"isoFlClip","0.85"));}
    // Paredes traseiras (índices 5,6,7 — faces de trás)
    for(let i=4;i<8;i++){const j=(i+1)%8;const[x1,y1]=v[i],[x2,y2]=v[j];els.push(<polygon key={`wl${i}`} points={pts([[x1,y1,0],[x2,y2,0],[x2,y2,D],[x1,y1,D]])} fill={dk?"#1a3060":"#7dd3fc"} opacity="0.25"/>);}
    // Água
    const wtPts=v.map(([x,y])=>pt(x,y,wZ)).join(' ');
    els.push(<polygon key="wtr" points={wtPts} fill={dk?"#1d4ed8":"#3b82f6"} opacity="0.22"/>);
    [0.25,0.5,0.75].forEach((f,i)=>els.push(<line key={`sh${i}`} x1={iso(L*0.1,W*f,wZ).x} y1={iso(L*0.1,W*f,wZ).y} x2={iso(L*0.9,W*f,wZ).x} y2={iso(L*0.9,W*f,wZ).y} stroke="#93c5fd" strokeWidth="0.5" opacity="0.45" strokeDasharray="5,4"/>));
    // Paredes da frente (índices 0,1,2,3)
    for(let i=0;i<4;i++){const j=(i+1)%8;const[x1,y1]=v[i],[x2,y2]=v[j];els.push(<polygon key={`wf${i}`} points={pts([[x1,y1,0],[x2,y2,0],[x2,y2,D],[x1,y1,D]])} fill={dk?"#1e4080":"#93c5fd"} stroke="#2563eb" strokeWidth="1"/>);}
    // Borda
    const rimPts=v.map(([x,y])=>pt(x,y,D)).join(' ');
    els.push(<polygon key="rim" points={rimPts} fill="none" stroke="#2563eb" strokeWidth="2.5"/>);
    v.forEach(([x,y],i)=>{const a2=iso(x,y,0),b2=iso(x,y,D);els.push(<line key={`cv${i}`} x1={a2.x} y1={a2.y} x2={b2.x} y2={b2.y} stroke="#2563eb" strokeWidth="1" opacity="0.35"/>);});
  } else if(isOval){
    // Elipse: chão, paredes, água e borda como fatias triangulares
    for(let i=0;i<N;i++){const a1=i/N*2*Math.PI,a2=(i+1)/N*2*Math.PI;const x1=L/2+L/2*Math.cos(a1),y1=W/2+W/2*Math.sin(a1),x2=L/2+L/2*Math.cos(a2),y2=W/2+W/2*Math.sin(a2);
      els.push(<polygon key={`fl${i}`} points={pts([[L/2,W/2,0],[x1,y1,0],[x2,y2,0]])} fill={floorFill} opacity="0.7"/>);
      const wallFill=a1>Math.PI&&a1<2*Math.PI?(dk?"#1a3060":"#7dd3fc"):(dk?"#1e4080":"#93c5fd");
      els.push(<polygon key={`wl${i}`} points={pts([[x1,y1,0],[x2,y2,0],[x2,y2,D],[x1,y1,D]])} fill={wallFill} stroke="#2563eb" strokeWidth="0.5" opacity="0.75"/>);
      els.push(<polygon key={`wt${i}`} points={pts([[L/2,W/2,wZ],[x1,y1,wZ],[x2,y2,wZ]])} fill={dk?"#1d4ed8":"#3b82f6"} opacity="0.22"/>);
      const r1=iso(x1,y1,D),r2=iso(x2,y2,D);els.push(<line key={`rim${i}`} x1={r1.x} y1={r1.y} x2={r2.x} y2={r2.y} stroke="#2563eb" strokeWidth="2.5"/>);
    }
    [0.25,0.5,0.75].forEach((f,i)=>els.push(<line key={`sh${i}`} x1={iso(L/2-L/2*0.8,W/2+W/2*f*0.6,wZ).x} y1={iso(L/2-L/2*0.8,W/2+W/2*f*0.6,wZ).y} x2={iso(L/2+L/2*0.8,W/2+W/2*f*0.6,wZ).x} y2={iso(L/2+L/2*0.8,W/2+W/2*f*0.6,wZ).y} stroke="#93c5fd" strokeWidth="0.5" opacity="0.4" strokeDasharray="5,4"/>));
    if(swSlug){const ovalPts=Array.from({length:N},(_,i)=>{const a=i/N*2*Math.PI;return pt(L/2+L/2*Math.cos(a),W/2+W/2*Math.sin(a),0);}).join(' ');const p00=iso(0,0,0),pL0=iso(L,0,0),p0W=iso(0,W,0);els.push(<defs key="defsOval"><clipPath id="isoFlClip"><polygon points={ovalPts}/></clipPath></defs>);els.push(isoImg("flImg",p00,pL0,p0W,"isoFlClip","0.85"));}
  } else if(isLFmt){
    const W1=W*0.6,W2=W-W1,L2=L*0.6;
    const X=FX,Y=FY; // espelho da piscina (casa de máquinas fica parada)
    // Chão (2 retângulos)
    els.push(<polygon key="fl1" points={pts([[X(0),Y(0),0],[X(L),Y(0),0],[X(L),Y(W1),0],[X(0),Y(W1),0]])} fill={floorFill} opacity="0.7"/>);
    els.push(<polygon key="fl2" points={pts([[X(0),Y(W1),0],[X(L2),Y(W1),0],[X(L2),Y(W),0],[X(0),Y(W),0]])} fill={floorFill} opacity="0.7"/>);
    if(swSlug){const p00=iso(X(0),Y(0),0),pL0=iso(X(L),Y(0),0),p0W1=iso(X(0),Y(W1),0),pW1=iso(X(0),Y(W1),0),pL2W1=iso(X(L2),Y(W1),0),p0W=iso(X(0),Y(W),0);els.push(<defs key="defsLfmt"><clipPath id="isoFl1Clip"><polygon points={pts([[X(0),Y(0),0],[X(L),Y(0),0],[X(L),Y(W1),0],[X(0),Y(W1),0]])}/></clipPath><clipPath id="isoFl2Clip"><polygon points={pts([[X(0),Y(W1),0],[X(L2),Y(W1),0],[X(L2),Y(W),0],[X(0),Y(W),0]])}/></clipPath></defs>);els.push(isoImg("fl1Img",p00,pL0,p0W1,"isoFl1Clip","0.85"));els.push(isoImg("fl2Img",pW1,pL2W1,p0W,"isoFl2Clip","0.85"));}
    // Paredes traseiras
    els.push(<polygon key="wL" points={pts([[X(0),Y(0),0],[X(0),Y(W),0],[X(0),Y(W),D],[X(0),Y(0),D]])} fill={dk?"#1a3060":"#7dd3fc"} opacity="0.25"/>);
    els.push(<polygon key="wB" points={pts([[X(0),Y(W),0],[X(L2),Y(W),0],[X(L2),Y(W),D],[X(0),Y(W),D]])} fill={dk?"#1a3060":"#7dd3fc"} opacity="0.25"/>);
    // Água
    els.push(<polygon key="wt1" points={pts([[X(0),Y(0),wZ],[X(L),Y(0),wZ],[X(L),Y(W1),wZ],[X(0),Y(W1),wZ]])} fill={dk?"#1d4ed8":"#3b82f6"} opacity="0.22"/>);
    els.push(<polygon key="wt2" points={pts([[X(0),Y(W1),wZ],[X(L2),Y(W1),wZ],[X(L2),Y(W),wZ],[X(0),Y(W),wZ]])} fill={dk?"#1d4ed8":"#3b82f6"} opacity="0.22"/>);
    [0.25,0.5,0.75].forEach((f,i)=>els.push(<line key={`sh${i}`} x1={iso(X(L*0.1),Y(W1*f),wZ).x} y1={iso(X(L*0.1),Y(W1*f),wZ).y} x2={iso(X(L*0.9),Y(W1*f),wZ).x} y2={iso(X(L*0.9),Y(W1*f),wZ).y} stroke="#93c5fd" strokeWidth="0.5" opacity="0.4" strokeDasharray="5,4"/>));
    // Paredes da frente
    els.push(<polygon key="wF" points={pts([[X(0),Y(0),0],[X(L),Y(0),0],[X(L),Y(0),D],[X(0),Y(0),D]])} fill={dk?"#1e4080":"#93c5fd"} stroke="#2563eb" strokeWidth="1"/>);
    els.push(<polygon key="wR1" points={pts([[X(L),Y(0),0],[X(L),Y(W1),0],[X(L),Y(W1),D],[X(L),Y(0),D]])} fill={dk?"#1a3570":"#7dd3fc"} stroke="#2563eb" strokeWidth="1"/>);
    els.push(<polygon key="wRi" points={pts([[X(L2),Y(W1),0],[X(L),Y(W1),0],[X(L),Y(W1),D],[X(L2),Y(W1),D]])} fill={dk?"#1a3570":"#7dd3fc"} stroke="#2563eb" strokeWidth="1"/>);
    els.push(<polygon key="wR2" points={pts([[X(L2),Y(W1),0],[X(L2),Y(W),0],[X(L2),Y(W),D],[X(L2),Y(W1),D]])} fill={dk?"#1a3570":"#7dd3fc"} stroke="#2563eb" strokeWidth="1"/>);
    // Borda
    els.push(<polygon key="rim" points={pts([[X(0),Y(0),D],[X(L),Y(0),D],[X(L),Y(W1),D],[X(L2),Y(W1),D],[X(L2),Y(W),D],[X(0),Y(W),D]])} fill="none" stroke="#2563eb" strokeWidth="2.5"/>);
    [[0,0],[L,0],[L,W1],[L2,W1],[L2,W],[0,W]].forEach(([x,y],i)=>{const a=iso(X(x),Y(y),0),b=iso(X(x),Y(y),D);els.push(<line key={`cv${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#2563eb" strokeWidth="1" opacity="0.35"/>);});
  } else {
    // Retangular (padrão)
    if(swSlug)els.push(<defs key="defsRect"><clipPath id="isoFlClip"><polygon points={pts([[0,0,0],[L,0,0],[L,W,0],[0,W,0]])}/></clipPath><clipPath id="isoFwClip"><polygon points={pts([[0,0,0],[L,0,0],[L,0,D],[0,0,D]])}/></clipPath><clipPath id="isoRwClip"><polygon points={pts([[L,0,0],[L,W,0],[L,W,D],[L,0,D]])}/></clipPath></defs>);
    els.push(<polygon key="fl" points={pts([[0,0,0],[L,0,0],[L,W,0],[0,W,0]])} fill={floorFill} opacity="0.7"/>);
    if(swSlug){const p00=iso(0,0,0),pL0=iso(L,0,0),p0W=iso(0,W,0);els.push(isoImg("flImg",p00,pL0,p0W,"isoFlClip","0.88"));}
    els.push(<polygon key="wL" points={pts([[0,0,0],[0,W,0],[0,W,D],[0,0,D]])} fill={dk?"#1a3060":"#7dd3fc"} opacity="0.25"/>);
    els.push(<polygon key="wB" points={pts([[0,W,0],[L,W,0],[L,W,D],[0,W,D]])} fill={dk?"#1a3060":"#7dd3fc"} opacity="0.25"/>);
    els.push(<polygon key="wtr" points={pts([[0,0,wZ],[L,0,wZ],[L,W,wZ],[0,W,wZ]])} fill={dk?"#1d4ed8":"#3b82f6"} opacity="0.22" stroke={dk?"#3b82f6":"#2563eb"} strokeWidth="0.5"/>);
    [0.25,0.5,0.75].forEach((f,i)=>els.push(<line key={`sh${i}`} x1={iso(L*0.1,W*f,wZ).x} y1={iso(L*0.1,W*f,wZ).y} x2={iso(L*0.9,W*f,wZ).x} y2={iso(L*0.9,W*f,wZ).y} stroke="#93c5fd" strokeWidth="0.5" opacity="0.45" strokeDasharray="5,4"/>));
    els.push(<polygon key="wF" points={pts([[0,0,0],[L,0,0],[L,0,D],[0,0,D]])} fill={dk?"#1e4080":"#93c5fd"} stroke="#2563eb" strokeWidth="1"/>);
    if(swSlug){const p00=iso(0,0,0),pL0=iso(L,0,0),p0D=iso(0,0,D);els.push(isoImg("fwImg",p00,pL0,p0D,"isoFwClip","0.75"));}
    els.push(<polygon key="wR" points={pts([[L,0,0],[L,W,0],[L,W,D],[L,0,D]])} fill={dk?"#1a3570":"#7dd3fc"} stroke="#2563eb" strokeWidth="1"/>);
    if(swSlug){const pL0=iso(L,0,0),pLW=iso(L,W,0),pLD=iso(L,0,D);els.push(isoImg("rwImg",pL0,pLW,pLD,"isoRwClip","0.70"));}
    els.push(<polygon key="rim" points={pts([[0,0,D],[L,0,D],[L,W,D],[0,W,D]])} fill="none" stroke="#2563eb" strokeWidth="2.5"/>);
    [[0,0],[L,0],[L,W],[0,W]].forEach(([x,y],i)=>{const a=iso(x,y,0),b=iso(x,y,D);els.push(<line key={`cv${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#2563eb" strokeWidth="1" opacity="0.35"/>);});
  }
  // Profundidade da conta para conferir degraus (média de raso e fundo), igual à planta
  const DnIso=(parseFloat(pool.depthMin)>0&&parseFloat(pool.depthMax)>0)?(parseFloat(pool.depthMin)+parseFloat(pool.depthMax))/2:D;
  const pontaIso=(()=>{const pc=desenho?null:pontaCfg(pool,poolFmt,L,W,DnIso);return pc&&!pc.erro?pc:null})();
  // PONTA EM NÍVEIS (24/10/2026) — cada nível uma plataforma na sua altura, do
  // raso para o fundo.
  if(pontaIso){
    const X=FX,Y=FY;
    const zDe=prof=>Math.max(0,D-prof);
    const f2=v=>v.toFixed(2).replace(".",",");
    const nv=pontaIso.niveis;
    nv.forEach((n,i)=>{
      const z=zDe(n.prof),zN=i<nv.length-1?zDe(nv[i+1].prof):0;
      els.push(<polygon key={"pn_t"+i} points={pts([[X(n.x0),Y(0),z],[X(n.x1),Y(0),z],[X(n.x1),Y(W),z],[X(n.x0),Y(W),z]])} fill={dk?"#1e4d7a":"#bfdbfe"} opacity="0.6"/>);
      els.push(<polygon key={"pn_f"+i} points={pts([[X(n.x0),Y(0),0],[X(n.x1),Y(0),0],[X(n.x1),Y(0),z],[X(n.x0),Y(0),z]])} fill={dk?"#2563a0":"#93c5fd"} stroke="#2563eb" strokeWidth="0.5" opacity="0.5"/>);
      els.push(<polygon key={"pn_r"+i} points={pts([[X(n.x1),Y(0),zN],[X(n.x1),Y(W),zN],[X(n.x1),Y(W),z],[X(n.x1),Y(0),z]])} fill={dk?"#1e4080":"#7dd3fc"} stroke="#2563eb" strokeWidth="0.5" opacity="0.55"/>);
      const pp=iso(X((n.x0+n.x1)/2),Y(W/2),z);
      els.push(<text key={"pn_l"+i} x={pp.x} y={pp.y-3} textAnchor="middle" fontSize="5.5" fontWeight="700" fill={dk?"#93c5fd":"#1d4ed8"} opacity="0.85">{n.tipo==="prainha"?"PRAINHA":n.rotulo} {f2(n.prof)}m</text>);
    });
  }
  // "Com prainha" — plataforma rasa na ponta rasa (acompanha o espelho da piscina)
  if(poolFmt==="Com prainha"&&!pontaIso){
    const prai=prainhaCfg(pool,L,D);
  const alturaBicoP=(t,f)=>alturaBico(t,f,D,devHeights);
    const pW=prai.comp,pH=prai.medida?Math.max(0,D-prai.prof):D*0.4; // pH = altura do platô a partir do fundo
    const X=FX,Y=FY;
    els.push(<polygon key="prainha_top" points={pts([[X(0),Y(0),pH],[X(pW),Y(0),pH],[X(pW),Y(W),pH],[X(0),Y(W),pH]])} fill={dk?"#1e4d7a":"#bfdbfe"} opacity="0.6"/>);
    els.push(<polygon key="prainha_f" points={pts([[X(0),Y(0),0],[X(pW),Y(0),0],[X(pW),Y(0),pH],[X(0),Y(0),pH]])} fill={dk?"#2563a0":"#93c5fd"} stroke="#2563eb" strokeWidth="0.5" opacity="0.5"/>);
    els.push(<polygon key="prainha_r" points={pts([[X(pW),Y(0),0],[X(pW),Y(W),0],[X(pW),Y(W),pH],[X(pW),Y(0),pH]])} fill={dk?"#1e4080":"#7dd3fc"} stroke="#2563eb" strokeWidth="0.5" opacity="0.5"/>);
    const pp=iso(X(pW/2),Y(W/2),pH);els.push(<text key="prainha_lbl" x={pp.x} y={pp.y-3} textAnchor="middle" fontSize="6" fontWeight="700" fill={dk?"#93c5fd":"#1d4ed8"} opacity="0.8">PRAINHA{prai.medida?` ${prai.comp}m · ${prai.prof}m`:""}</text>);
  }
  // BANCO LATERAL na isometrica — bloco encostado na lateral escolhida, do
  // fundo ate a altura do assento. Mesmo FX/FY do resto: espelhar a piscina
  // espelha o banco.
  // try/catch pelo mesmo motivo da uniao com o spa: medida estranha e problema,
  // tela branca e pior. Sem banco, o resto da isometrica continua de pe.
  try{
    const bc=bancoCfg(pool,poolFmt,L,W,DnIso);
    if(!bc)throw new Error("sem banco");
    // ESCADA LATERAL (24/10/2026): um bloco por degrau, do mais raso (junto
    // da parede) ao mais fundo; a face de cada um vai do degrau de baixo ao seu.
    if((bc.niveis||[]).length>1){
      const X=FX,Y=FY;
      const x0=bc.x0||0;
      let acc=0;
      bc.niveis.forEach((n,i)=>{
        const a=acc,b=acc+n.larg;acc=b;
        const y0=bc.lado==="cima"?a:W-b,y1=bc.lado==="cima"?b:W-a;
        const z=Math.max(0,D-n.prof),zN=i<bc.niveis.length-1?Math.max(0,D-bc.niveis[i+1].prof):0;
        const yIn=bc.lado==="cima"?y1:y0;
        els.push(<polygon key={"es_t"+i} points={pts([[X(x0),Y(y0),z],[X(L),Y(y0),z],[X(L),Y(y1),z],[X(x0),Y(y1),z]])} fill={dk?"#3b4763":"#c7d2fe"} opacity="0.75"/>);
        els.push(<polygon key={"es_f"+i} points={pts([[X(x0),Y(yIn),zN],[X(L),Y(yIn),zN],[X(L),Y(yIn),z],[X(x0),Y(yIn),z]])} fill={dk?"#2f3a52":"#a5b4fc"} stroke="#6366f1" strokeWidth="0.5" opacity="0.65"/>);
        const pb=iso(X((x0+L)/2),Y((y0+y1)/2),z);
        els.push(<text key={"es_l"+i} x={pb.x} y={pb.y-2} textAnchor="middle" fontSize="5.2" fontWeight="700" fill={dk?"#a5b4fc":"#4338ca"} opacity="0.9">D{i+1}</text>);
      });
    }else{
    const alt=Math.max(0,D-bc.prof);           // altura do bloco a partir do fundo
    const y0=bc.lado==="cima"?0:W-bc.larg, y1=y0+bc.larg;
    const x0=bc.x0||0;
    const X=FX,Y=FY;
    els.push(<polygon key="banco_top" points={pts([[X(x0),Y(y0),alt],[X(L),Y(y0),alt],[X(L),Y(y1),alt],[X(x0),Y(y1),alt]])} fill={dk?"#3b4763":"#c7d2fe"} opacity="0.75"/>);
    els.push(<polygon key="banco_face" points={pts([[X(x0),Y(bc.lado==="cima"?y1:y0),0],[X(L),Y(bc.lado==="cima"?y1:y0),0],[X(L),Y(bc.lado==="cima"?y1:y0),alt],[X(x0),Y(bc.lado==="cima"?y1:y0),alt]])} fill={dk?"#2f3a52":"#a5b4fc"} stroke="#6366f1" strokeWidth="0.5" opacity="0.65"/>);
    const pb=iso(X((x0+L)/2),Y((y0+y1)/2),alt);
    els.push(<text key="banco_lbl" x={pb.x} y={pb.y-3} textAnchor="middle" fontSize="6" fontWeight="700" fill={dk?"#a5b4fc":"#4338ca"} opacity="0.85">BANCO{bc.medida?` ${bc.larg.toFixed(2).replace(".",",")}m`:""}</text>);
    }
  }catch{/* sem banco no desenho; a conta e a planta nao dependem disto */}
  // "Com Spa" — spa(s) nos cantos da piscina
  if(poolFmt==="Com Spa"){
    const spaFill=dk?"#1e3a5f":"#93c5fd",spaStroke="#3b82f6";
    if(spaType.quadrado){
      const sc=parseFloat(spaType.qComp)||2,sl=parseFloat(spaType.qLarg)||2,sp=parseFloat(spaType.qProf)||D;
      const c=spaType.qCanto||"bottom-right";
      const sx=c.includes("left")?0:(L-sc),sy=c.includes("top")?-sl:W;
      els.push(<polygon key="spaq_top" points={pts([[sx,sy,sp],[sx+sc,sy,sp],[sx+sc,sy+sl,sp],[sx,sy+sl,sp]])} fill={spaFill} opacity="0.5" stroke={spaStroke} strokeWidth="1" strokeDasharray="4,2"/>);
      els.push(<polygon key="spaq_f" points={pts([[sx,sy,0],[sx+sc,sy,0],[sx+sc,sy,sp],[sx,sy,sp]])} fill={spaFill} opacity="0.35" stroke={spaStroke} strokeWidth="0.5"/>);
      els.push(<polygon key="spaq_r" points={pts([[sx+sc,sy,0],[sx+sc,sy+sl,0],[sx+sc,sy+sl,sp],[sx+sc,sy,sp]])} fill={spaFill} opacity="0.3" stroke={spaStroke} strokeWidth="0.5"/>);
      const slbl=iso(sx+sc/2,sy+sl/2,sp);els.push(<text key="spaq_lbl" x={slbl.x} y={slbl.y-2} textAnchor="middle" fontSize="6" fontWeight="700" fill="#1d4ed8">SPA Q</text>);
    }
    if(spaType.redondo){
      const isRSq=spaType.rFormato==="quadrado";
      const rc=isRSq?(parseFloat(spaType.rComp)||2):parseFloat(spaType.rDiam)||2;
      const rl=isRSq?(parseFloat(spaType.rLarg)||2):rc;
      const rp=parseFloat(spaType.rProf)||D;
      const c=spaType.rCanto||"bottom-right";
      const sx=c.includes("left")?-rc/2:L-rc/2,sy=c.includes("top")?-rl/2:W-rl/2;
      if(isRSq){
        els.push(<polygon key="spar_top" points={pts([[sx,sy,rp],[sx+rc,sy,rp],[sx+rc,sy+rl,rp],[sx,sy+rl,rp]])} fill={spaFill} opacity="0.5" stroke={spaStroke} strokeWidth="1" strokeDasharray="4,2"/>);
        els.push(<polygon key="spar_f" points={pts([[sx,sy,0],[sx+rc,sy,0],[sx+rc,sy,rp],[sx,sy,rp]])} fill={spaFill} opacity="0.35" stroke={spaStroke} strokeWidth="0.5"/>);
      }else{
        const N2=16;for(let i=0;i<N2;i++){const a1=i/N2*2*Math.PI,a2=(i+1)/N2*2*Math.PI;const cx=sx+rc/2,cy=sy+rl/2;
          els.push(<polygon key={`spar${i}`} points={pts([[cx,cy,rp],[cx+rc/2*Math.cos(a1),cy+rl/2*Math.sin(a1),rp],[cx+rc/2*Math.cos(a2),cy+rl/2*Math.sin(a2),rp]])} fill={spaFill} opacity="0.5" stroke={spaStroke} strokeWidth="0.3"/>);
        }
      }
      const slbl=iso(sx+rc/2,sy+rl/2,rp);els.push(<text key="spar_lbl" x={slbl.x} y={slbl.y-2} textAnchor="middle" fontSize="6" fontWeight="700" fill="#1d4ed8">SPA</text>);
    }
  }
  // SPA Externo (sistema antigo via spa.on, independente do formato)
  if(spa?.on){
    const sL2=parseFloat(spa.length||2),sW2=parseFloat(spa.width||2),sD2=parseFloat(spa.depth||0.8);
    const sp=customPos?.spaExt;const side0=sp?.side||spa.side||"top";const spos0=sp?.pos??1;
    const side=espelhaLado(side0,flipH,flipV),spos=espelhaPos(side0,spos0,flipH,flipV);
    let sx,sy;
    if(side==="bottom"){sx=spos*(L-sL2);sy=W;}
    else if(side==="left"){sx=-sW2;sy=spos*(W-sL2);}
    else if(side==="right"){sx=L;sy=spos*(W-sL2);}
    else{sx=spos*(L-sL2);sy=-sW2;} // top
    const sw=side==="left"||side==="right"?sW2:sL2;
    const sh=side==="left"||side==="right"?sL2:sW2;
    const sFill=dk?"#1e3a5f":"#93c5fd",sStr="#3b82f6";
    els.push(<polygon key="spaExt_top" points={pts([[sx,sy,sD2],[sx+sw,sy,sD2],[sx+sw,sy+sh,sD2],[sx,sy+sh,sD2]])} fill={sFill} opacity="0.5" stroke={sStr} strokeWidth="1.5" strokeDasharray="4,2"/>);
    els.push(<polygon key="spaExt_f" points={pts([[sx,sy,0],[sx+sw,sy,0],[sx+sw,sy,sD2],[sx,sy,sD2]])} fill={sFill} opacity="0.35" stroke={sStr} strokeWidth="0.5"/>);
    els.push(<polygon key="spaExt_r" points={pts([[sx+sw,sy,0],[sx+sw,sy+sh,0],[sx+sw,sy+sh,sD2],[sx+sw,sy,sD2]])} fill={sFill} opacity="0.3" stroke={sStr} strokeWidth="0.5"/>);
    const slbl2=iso(sx+sw/2,sy+sh/2,sD2);els.push(<text key="spaExt_lbl" x={slbl2.x} y={slbl2.y-2} textAnchor="middle" fontSize="7" fontWeight="700" fill="#1d4ed8">SPA</text>);
  }
  // Extras (prainha, banco, degrau) como plataformas dentro da piscina
  if(extras.length>0){
    extras.forEach((e,i)=>{
      const pf=v=>parseFloat(String(v||"").replace(",","."))||0;
      const el=pf(e.l),ew=pf(e.w),eh=pf(e.h);
      if(el<=0||ew<=0)return;
      const desc=(e.desc||"").toLowerCase();
      const isPrainha=desc.includes("prainha"),isBank=desc.includes("banco"),isDegrau=desc.includes("degrau");
      const eColor=isPrainha?(dk?"#1e4d7a":"#bfdbfe"):isBank?(dk?"#2d3a4a":"#c7d2fe"):(dk?"#1e3a5f":"#ddd6fe");
      // Posicionar: prainha no canto esquerdo, banco na parede traseira, degrau no canto direito
      const ex=isPrainha?0:isBank?0:(L-el),ey=isPrainha?0:isBank?(W-ew):0;
      const eH=eh>0?eh:D*0.4;
      const X=FX,Y=FY;
      els.push(<polygon key={`ext_top${i}`} points={pts([[X(ex),Y(ey),eH],[X(ex+el),Y(ey),eH],[X(ex+el),Y(ey+ew),eH],[X(ex),Y(ey+ew),eH]])} fill={eColor} opacity="0.55" stroke="#6366f1" strokeWidth="0.5" strokeDasharray="3,2"/>);
      els.push(<polygon key={`ext_f${i}`} points={pts([[X(ex),Y(ey),0],[X(ex+el),Y(ey),0],[X(ex+el),Y(ey),eH],[X(ex),Y(ey),eH]])} fill={eColor} opacity="0.35" stroke="#6366f1" strokeWidth="0.3"/>);
      els.push(<polygon key={`ext_r${i}`} points={pts([[X(ex+el),Y(ey),0],[X(ex+el),Y(ey+ew),0],[X(ex+el),Y(ey+ew),eH],[X(ex+el),Y(ey),eH]])} fill={eColor} opacity="0.3" stroke="#6366f1" strokeWidth="0.3"/>);
      const lp=iso(X(ex+el/2),Y(ey+ew/2),eH);els.push(<text key={`ext_lbl${i}`} x={lp.x} y={lp.y-2} textAnchor="middle" fontSize="5.5" fontWeight="700" fill={dk?"#a5b4fc":"#4f46e5"}>{e.desc||"Extra"}</text>);
    });
  }
  // Pool labels
  const pm=iso(L/2,W/2,wZ*0.5);els.push(<text key="plbl" x={pm.x} y={pm.y} textAnchor="middle" fontSize="9" fontWeight="700" fill={dk?"#93c5fd":"#1d4ed8"} opacity="0.85">PISCINA</text>);
  const pd=iso(L/2,W/2,wZ*0.2);els.push(<text key="pdim" x={pd.x} y={pd.y} textAnchor="middle" fontSize="7" fill={dk?"#60a5fa":"#3b82f6"} opacity="0.8">{L}×{W}m · {D}m prof.</text>);
  // Dimension lines
  const dA=iso(-0.15,-0.4,D),dB=iso(L+0.15,-0.4,D);
  els.push(<line key="dL" x1={dA.x} y1={dA.y} x2={dB.x} y2={dB.y} stroke="#64748b" strokeWidth="0.8" strokeDasharray="3,2"/>);
  const dM=iso(L/2,-0.4,D);els.push(<text key="dLt" x={dM.x} y={dM.y-4} textAnchor="middle" fontSize="8" fontWeight="700" fill="#64748b">{L}m</text>);
  const dC=iso(L+0.4,0,D),dDp=iso(L+0.4,W,D);
  els.push(<line key="dW" x1={dC.x} y1={dC.y} x2={dDp.x} y2={dDp.y} stroke="#64748b" strokeWidth="0.8" strokeDasharray="3,2"/>);
  const dWm=iso(L+0.4,W/2,D);els.push(<text key="dWt" x={dWm.x+6} y={dWm.y+3} textAnchor="start" fontSize="8" fontWeight="700" fill="#64748b">{W}m</text>);
  const depA=iso(L,0,0),depB=iso(L,0,D);
  els.push(<line key="dD" x1={depA.x+7} y1={depA.y} x2={depB.x+7} y2={depB.y} stroke="#64748b" strokeWidth="0.8" strokeDasharray="3,2"/>);
  const depM=iso(L,0,D/2);els.push(<text key="dDt" x={depM.x+11} y={depM.y+3} textAnchor="start" fontSize="8" fontWeight="700" fill="#64748b">{D}m</text>);
  // Device & pipe helpers
  const dev=(key,x,y,z,lbl,col,isFloor)=>{
    const p=iso(x,y,z);const out=[];
    if(isFloor){
      out.push(<circle key={`${key}c`} cx={p.x} cy={p.y} r="5" fill={col} opacity="0.25" stroke={col} strokeWidth="1.5"/>);
      out.push(<line key={`${key}h`} x1={p.x-3.5} y1={p.y} x2={p.x+3.5} y2={p.y} stroke={col} strokeWidth="1.5"/>);
      out.push(<line key={`${key}v`} x1={p.x} y1={p.y-3.5} x2={p.x} y2={p.y+3.5} stroke={col} strokeWidth="1.5"/>);
    }else{out.push(<circle key={`${key}c`} cx={p.x} cy={p.y} r="5" fill={col} opacity="0.25" stroke={col} strokeWidth="1.5"/>);}
    out.push(<text key={`${key}t`} x={p.x} y={p.y+13} textAnchor="middle" fontSize="7" fontWeight="800" fill={col}>{lbl}</text>);
    return out;
  };
  const pip=(key,arr,col,sw=2.5,dash=false)=><path key={key} d={pth(arr)} fill="none" stroke={col} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash?"6,3":undefined} opacity="0.85"/>;
  const lo=0.32;
  // Pipe run height: always 30cm below top of wall
  const pZ=Math.max(0,D-0.30);
  // Z height per device type
  const typeZ=(type,isFloor,dRef)=>alturaBico(type,isFloor,dRef||D,devHeights);
  // CM position (same as 2D autoPositions default)
  const casaFrac=customPos?.casa||(invertSide?{x:-0.15,y:0.5}:{x:1.12,y:0.5});
  const cmX0=casaFrac.x*L,cmBY0=W*0.1,cmWw=Math.min(1.4,W*0.5),cmWd=W*0.8,cmBoxH=0.45;
  // Lane offsets per system to avoid overlapping pipes
  // nivelador fica de fora: dreno lateral de nível não tem canamento
  const sysOrder=['retorno','hidro','dreno','aspiracao','skimmer','refletor','drenoQuente','retornoQuente','drenoHidro','cascata','drenoCascata'];
  // CM entry y per system
  const cmEntryY=(sysType,idx)=>cmBY0+cmWd*Math.min(0.1+idx*0.12,0.98);
  // Get actual device positions from autoPositions (same as 2D PlantaView)
  const optsAutoIso={contornoNorm:contornoEmFracao((desenho?.vertices||[]).length>=3?contornoEfetivo(desenho):null),flipH,flipV,ladoPrainha,raloQuenteParede,spaBox:caixaSpaNorm(L,W,spa,customPos?.spaExt)};
  const allPos=autoPositions?{...autoPositions(L,W,disps,invertSide,poolFmt,optsAutoIso),...(customPos||{})}:{};
  const activeDevs=Object.entries(allPos).filter(([k,p])=>!p.special&&autoPositions&&autoPositions(L,W,disps,invertSide,poolFmt,optsAutoIso)[k]);
  // Group by system type
  const byType={};
  activeDevs.forEach(([key,p])=>{if(!byType[p.type])byType[p.type]=[];byType[p.type].push([key,p]);});
  // Com ralo da hidro ou cascata são mais sistemas: as faixas contam só os que
  // existem e ficam mais juntas, senão o tubo sai do desenho. Sem eles, como sempre.
  const presentes=['drenoHidro','cascata','drenoCascata'].some(k=>byType[k])?sysOrder.filter(k=>byType[k]):sysOrder;
  const passoFaixa=presentes===sysOrder?0.16:Math.min(0.16,1.1/presentes.length);
  // Draw each system
  sysOrder.forEach(sysType=>{
    const devs=byType[sysType];if(!devs||devs.length===0)return;
    const col=C[sysType]||'#999',sysIdx=presentes.indexOf(sysType);
    const laneOff=lo+sysIdx*passoFaixa; // unique lane per system
    const cmEY=cmEntryY(sysType,sysIdx);
    const exitPts=[];
    devs.forEach(([key,p])=>{
      const ix=p.x*L,iy=p.y*W,iz=typeZ(sysType,p.floor,p.profRef);
      els.push(...dev(key,ix,iy,iz,p.label,col,p.floor));
      // Route pipe from device to a ground-level exit point
      let route;
      if(p.floor){
        // Dreno de fundo → segue pelo chão até a parede, depois sobe até pZ fora da piscina
        route=[[ix,iy,0],[L,iy,0],[L+laneOff,iy,0],[L+laneOff,iy,pZ]];
        exitPts.push([L+laneOff,iy,pZ]);
      } else if(p.x<0.12){
        // Parede curta esquerda (retorno, hidro) → sai horizontal no mesmo nível iz
        route=[[0,iy,iz],[-laneOff,iy,iz]];
        exitPts.push([-laneOff,iy,iz]);
      } else if(p.x>0.88){
        // Parede curta direita (skimmer, nivelador) → sai horizontal no mesmo nível iz
        route=[[L,iy,iz],[L+laneOff,iy,iz]];
        exitPts.push([L+laneOff,iy,iz]);
      } else if(p.y<0.08){
        // Parede longa frontal (refletor) → sai horizontal no mesmo nível iz
        route=[[ix,0,iz],[ix,-laneOff,iz]];
        exitPts.push([ix,-laneOff,iz]);
      } else if(p.y>0.88){
        // Parede longa traseira (aspiracao, refletor) → sai horizontal no mesmo nível iz
        route=[[ix,W,iz],[ix,W+laneOff,iz]];
        exitPts.push([ix,W+laneOff,iz]);
      } else {
        // Parede oval/intermediária: usa a mesma saída do tipo de dispositivo para manter collector unificado
        if(sysType==='retorno'||sysType==='hidro'){
          route=[[ix,iy,iz],[0,iy,iz],[-laneOff,iy,iz]];exitPts.push([-laneOff,iy,iz]);
        } else if(sysType==='skimmer'||sysType==='nivelador'){
          route=[[ix,iy,iz],[L,iy,iz],[L+laneOff,iy,iz]];exitPts.push([L+laneOff,iy,iz]);
        } else if(sysType==='aspiracao'||sysType==='drenoQuente'||sysType==='drenoCascata'){
          route=[[ix,iy,iz],[ix,W,iz],[ix,W+laneOff,iz]];exitPts.push([ix,W+laneOff,iz]);
        } else if(sysType==='retornoQuente'||sysType==='cascata'){
          route=[[ix,iy,iz],[ix,0,iz],[ix,-laneOff,iz]];exitPts.push([ix,-laneOff,iz]);
        } else if(iy<W/2){
          route=[[ix,iy,iz],[ix,0,iz],[ix,-laneOff,iz]];exitPts.push([ix,-laneOff,iz]);
        } else {
          route=[[ix,iy,iz],[ix,W,iz],[ix,W+laneOff,iz]];exitPts.push([ix,W+laneOff,iz]);
        }
      }
      els.push(pip(`${key}-pipe`,route,col));
    });
    // Collector pipe: connect all exits → to CM no mesmo nível (eZ)
    if(exitPts.length===0)return;
    const eZ=exitPts[0][2]; // todos dispositivos do mesmo tipo têm mesmo iz
    const isLeftExit=exitPts[0][0]<0;
    const isFrontExit=exitPts[0][1]<0;
    const isBackExit=exitPts[0][1]>W;
    if(isLeftExit){
      if(exitPts.length>1){const ys=exitPts.map(p=>p[1]).sort((a,b)=>a-b);els.push(pip(`${sysType}-col`,[[-laneOff,ys[0],eZ],[-laneOff,ys[ys.length-1],eZ]],col,3));}
      const midY=exitPts.reduce((s,p)=>s+p[1],0)/exitPts.length;
      // Rota pela frente da piscina (y<0) para evitar cruzar estrutura no isométrico
      els.push(pip(`${sysType}-tocm`,[[-laneOff,midY,eZ],[-laneOff,-laneOff,eZ],[cmX0,-laneOff,eZ],[cmX0,cmEY,eZ]],col,3));
    } else if(isFrontExit){
      if(exitPts.length>1){const xs=exitPts.map(p=>p[0]).sort((a,b)=>a-b);els.push(pip(`${sysType}-col`,[[xs[0],-laneOff,eZ],[xs[xs.length-1],-laneOff,eZ]],col,3));}
      const midX=exitPts.reduce((s,p)=>s+p[0],0)/exitPts.length;
      els.push(pip(`${sysType}-tocm`,[[midX,-laneOff,eZ],[cmX0,-laneOff,eZ],[cmX0,cmEY,eZ]],col,3));
    } else if(isBackExit){
      if(exitPts.length>1){const xs=exitPts.map(p=>p[0]).sort((a,b)=>a-b);els.push(pip(`${sysType}-col`,[[xs[0],W+laneOff,eZ],[xs[xs.length-1],W+laneOff,eZ]],col,3));}
      const midX=exitPts.reduce((s,p)=>s+p[0],0)/exitPts.length;
      // Rota pela parede direita para evitar cruzar estrutura no isométrico
      els.push(pip(`${sysType}-tocm`,[[midX,W+laneOff,eZ],[L+laneOff,W+laneOff,eZ],[L+laneOff,cmEY,eZ],[cmX0,cmEY,eZ]],col,3));
    } else {
      if(exitPts.length>1){const ys=exitPts.map(p=>p[1]).sort((a,b)=>a-b);els.push(pip(`${sysType}-col`,[[L+laneOff,ys[0],eZ],[L+laneOff,ys[ys.length-1],eZ]],col,3));}
      const midY=exitPts.reduce((s,p)=>s+p[1],0)/exitPts.length;
      els.push(pip(`${sysType}-tocm`,[[L+laneOff,midY,eZ],[cmX0,midY,eZ],[cmX0,cmEY,eZ]],col,3));
    }
    // Diameter label mid-route
    if(exitPts.length>0){const ep=exitPts[0];const mp=iso(ep[0]+(cmX0-ep[0])*0.4,ep[1],eZ);const diam=sysType==='refletor'?'Ø3/4"':'Ø'+(dn[sysType]||50);els.push(<text key={`${sysType}-diam`} x={mp.x} y={mp.y-5} textAnchor="middle" fontSize="6" fontWeight="700" fill={col} opacity="0.9">{diam}</text>);}
  });
  // CASA DE MÁQUINAS (posicionada na altura pZ das tubulações)
  els.push(<polygon key="cmt" points={pts([[cmX0,cmBY0,pZ],[cmX0+cmWw,cmBY0,pZ],[cmX0+cmWw,cmBY0+cmWd,pZ],[cmX0,cmBY0+cmWd,pZ]])} fill={dk?"#334155":"#e2e8f0"} stroke="#475569" strokeWidth="1.5"/>);
  els.push(<polygon key="cmf" points={pts([[cmX0,cmBY0,pZ-cmBoxH],[cmX0+cmWw,cmBY0,pZ-cmBoxH],[cmX0+cmWw,cmBY0,pZ],[cmX0,cmBY0,pZ]])} fill={dk?"#1e293b":"#f1f5f9"} stroke="#475569" strokeWidth="1.5"/>);
  els.push(<polygon key="cmr" points={pts([[cmX0+cmWw,cmBY0,pZ-cmBoxH],[cmX0+cmWw,cmBY0+cmWd,pZ-cmBoxH],[cmX0+cmWw,cmBY0+cmWd,pZ],[cmX0+cmWw,cmBY0,pZ]])} fill={dk?"#334155":"#cbd5e1"} stroke="#475569" strokeWidth="1.5"/>);
  const cmCtr=iso(cmX0+cmWw/2,cmBY0+cmWd/2,pZ+0.08);
  els.push(<text key="cmlbl" x={cmCtr.x} y={cmCtr.y} textAnchor="middle" fontSize="7" fontWeight="800" fill="#475569">CASA DE</text>);
  els.push(<text key="cmlbl2" x={cmCtr.x} y={cmCtr.y+9} textAnchor="middle" fontSize="7" fontWeight="800" fill="#475569">MÁQUINAS</text>);
  const fp=iso(cmX0+0.22,cmBY0+cmWd*0.25,pZ+0.06);
  els.push(<ellipse key="filt" cx={fp.x} cy={fp.y} rx="8" ry="4.5" fill={dk?"#064e3b":"#86efac"} stroke="#15803d" strokeWidth="1.5"/>);
  els.push(<text key="ftlbl" x={fp.x} y={fp.y+13} textAnchor="middle" fontSize="6" fontWeight="700" fill="#15803d">Filtro</text>);
  const pp=iso(cmX0+0.22,cmBY0+cmWd*0.72,pZ+0.06);
  els.push(<circle key="pump" cx={pp.x} cy={pp.y} r="7" fill={dk?"#1e3a5f":"#dbeafe"} stroke="#2563eb" strokeWidth="1.5"/>);
  els.push(<line key="pumpL" x1={pp.x-4} y1={pp.y} x2={pp.x+4} y2={pp.y} stroke="#2563eb" strokeWidth="1.5"/>);
  els.push(<line key="pumpV" x1={pp.x} y1={pp.y-4} x2={pp.x} y2={pp.y+4} stroke="#2563eb" strokeWidth="1.5"/>);
  els.push(<text key="pumplbl" x={pp.x} y={pp.y+16} textAnchor="middle" fontSize="6" fontWeight="700" fill="#2563eb">Bomba</text>);
  // Title
  els.push(<text key="ttl" x={svgW/2} y={22} textAnchor="middle" fontSize="14" fontWeight="800" fill={dk?"#e2e8f0":"#0a1f44"}>IMPLANTAÇÃO HIDRÁULICA</text>);
  if(clientName)els.push(<text key="cli" x={svgW/2} y={37} textAnchor="middle" fontSize="9" fill={dk?"#94a3b8":"#64748b"}>Cliente: {clientName}</text>);
  els.push(<text key="co" x={svgW-10} y={svgH-5} textAnchor="end" fontSize="7" fill={dk?"#475569":"#94a3b8"}>{CO.short} · {CO.ph1}</text>);
  // Legend
  const lgSys=[[retQ,'Retorno',C.retorno],[aspQ,'Aspiração',C.aspiracao],[drQ,'Dreno Fundo',C.dreno],[skQ,'Skimmer',C.skimmer],[ledQ,'Refletor LED',C.refletor],[nivQ,'Nivelador',C.nivelador],[hidQ,'Hidrojet',C.hidro,dn.hidro],[disps.drenoHidro||0,'Ralo da Hidro',C.drenoHidro,dn.drenoHidro],[dqQ,'Ralo Fundo Á. Quente',C.drenoQuente],[rqQ,'Retorno Á. Quente',C.retornoQuente],[disps.cascata||0,'Cascata',C.cascata,dn.cascata],[disps.drenoCascata||0,'Ralo da Cascata',C.drenoCascata,dn.drenoCascata]].filter(x=>x[0]>0);
  // Até 6 por coluna: com 7 ou mais sistemas a lista passava do fim do desenho
  const lx=12,ly=svgH-mYb+4,POR_COL=6,LARG=196,cols=Math.ceil(lgSys.length/POR_COL);
  els.push(<rect key="lgbg" x={lx-4} y={ly-14} width={cols*LARG+9} height={Math.min(lgSys.length,POR_COL)*13+20} rx="4" fill={dk?"#1e293b":"#fff"} stroke={dk?"#334155":"#e2e8f0"} strokeWidth="1" opacity="0.92"/>);
  els.push(<text key="lgtit" x={lx+98} y={ly} textAnchor="middle" fontSize="8" fontWeight="800" fill={dk?"#e2e8f0":"#0a1f44"}>LEGENDA HIDRÁULICA</text>);
  lgSys.forEach(([qty,lbl,col,mm],i)=>{const lyi=ly+12+(i%POR_COL)*13,lxi=lx+Math.floor(i/POR_COL)*LARG;els.push(<line key={`lg${i}`} x1={lxi} y1={lyi} x2={lxi+18} y2={lyi} stroke={col} strokeWidth="3" strokeLinecap="round"/>);els.push(<text key={`lgt${i}`} x={lxi+23} y={lyi+4} fontSize="8" fill={dk?"#e2e8f0":"#334155"} fontWeight="600">{lbl} ({qty}x) — {lbl.includes('Refletor')?'Ø3/4"':`Ø${mm||50}mm`}</text>);});
  // Scale bar
  const sb1=iso(0,W+0.4,D),sb2=iso(1,W+0.4,D);
  els.push(<line key="sb" x1={sb1.x} y1={sb1.y} x2={sb2.x} y2={sb2.y} stroke="#64748b" strokeWidth="2" strokeLinecap="round"/>);
  els.push(<line key="sb1" x1={sb1.x} y1={sb1.y-3} x2={sb1.x} y2={sb1.y+3} stroke="#64748b" strokeWidth="1.5"/>);
  els.push(<line key="sb2" x1={sb2.x} y1={sb2.y-3} x2={sb2.x} y2={sb2.y+3} stroke="#64748b" strokeWidth="1.5"/>);
  els.push(<text key="sbt" x={(sb1.x+sb2.x)/2} y={sb1.y+12} textAnchor="middle" fontSize="7" fill="#64748b">1m</text>);
  return <svg ref={ref} width={svgW} height={svgH} viewBox={`0 0 ${svgW} ${svgH}`} style={{maxWidth:"100%",height:"auto",display:"block",borderRadius:"8px",border:`1px solid ${dk?"#334155":"#e2e8f0"}`}}>{els}</svg>;
});

const mkItems=(tipo)=>{
  if(tipo==="revestimento")return[
    {id:1,n:"Vinil ACQUALINER",q:1,c:0,m:0,nt:"Resistência até 32°C · Estampa à escolha",on:true,un:"m²"},
    {id:2,n:"Manta Acrílica 0,6mm",q:1,c:20,m:0,nt:"só chão",on:true,un:"chao"},
    {id:3,n:"Perfil Rígido",q:1,c:20,m:0,nt:"",on:true,un:"ml"},
    {id:15,n:"Kit Flangeamento",q:1,c:39.67,m:0,nt:"Perfil p/ dispositivos",on:true,un:"un"},
    {id:14,n:"Mão de obra completa",q:1,c:0,m:0,nt:"Revestimento vinílico",on:true,un:"un"},
  ];
  if(tipo==="reforma")return[
    {id:1,n:"Vinil ACQUALINER",q:1,c:0,m:0,nt:"Resistência até 32°C · Estampa à escolha",on:true,un:"m²"},
    {id:2,n:"Manta Acrílica 0,6mm",q:1,c:20,m:0,nt:"só chão",on:true,un:"chao"},
    {id:3,n:"Perfil Rígido",q:1,c:20,m:0,nt:"",on:true,un:"ml"},
    {id:15,n:"Kit Flangeamento",q:1,c:39.67,m:0,nt:"Perfil p/ dispositivos",on:true,un:"un"},
    {id:4,n:"Filtro Império IP60",q:1,c:1586,m:0,nt:"com bomba de 1 CV",on:true,un:"un",auto:"filtro",conj:"ip60"},
    {id:5,n:"Dreno Fundo",q:2,c:74.90,m:0,nt:"Sibrape",on:true,un:"un"},
    {id:6,n:"Disp. Retorno 2pol",q:2,c:22.90,m:0,nt:"",on:true,un:"un"},
    {id:7,n:"Disp. Aspiração 2pol",q:1,c:22.90,m:0,nt:"",on:true,un:"un"},
    {id:14,n:"Mão de obra completa",q:1,c:0,m:0,nt:"Reforma completa",on:true,un:"un"},
  ];
  return itensObra(); // construção: data/itensObra.js
};
// ═══ ITENS QUE MUDAM COM A MANTA ARMADA 1,5 mm ═══
// A manta armada não usa manta acrílica (é forrada no chão sob o vinil comum) e
// não usa perfil rígido — vai perfil de vulcanização, porque a fixação é soldada.
// Em compensação entram PVC líquido e cola de contato, que o bolsão não leva.
const ITENS_ARMADA={
  // o item do revestimento troca de nome: ACQUALINER e LOCOMOTIVA são marcas do vinil
  // de bolsão, não da manta armada, e não podem aparecer num orçamento de manta
  renomeia:{1:{n:"Manta Armada 1,5mm",nt:"Alto padrão · reforçada com trama de poliéster · Estampa à escolha"}},
  volta:{1:{n:"Vinil ACQUALINER",nt:"Resistência até 32°C · Estampa à escolha"}},
  remove:[2],                       // Manta Acrílica 0,6mm
  troca:{3:{id:30,n:"Perfil de Vulcanização",un:"ml",nt:"toda a borda da parede — mesma regra do perfil rígido"}},
  entram:[
    {id:31,n:"PVC Líquido",q:1,c:0,m:0,nt:"vedação e acabamento de toda a solda",on:true,un:"solda"},
    {id:32,n:"Cola de Contato",q:1,c:0,m:0,nt:"",on:true,un:"un"},
  ],
};
/**
 * Ajusta a lista de itens quando o vinil vira manta armada (e desfaz quando volta).
 * Mexe SÓ nos itens afetados — preço e quantidade que o usuário editou nas outras
 * linhas continuam de pé. `vinilT` dá o nome do item do vinil: "Vinil ACQUALINER" ou
 * "Vinil LOCOMOTIVA", conforme a linha escolhida (src/data/vinil.js).
 */
const aplicarItensVinil=(items,armada,vinilT)=>{
  const lista=(items||[]).slice();
  const acha=id=>lista.findIndex(i=>i.id===id);
  if(armada){
    for(const [id,novo] of Object.entries(ITENS_ARMADA.renomeia)){
      const k=acha(Number(id));if(k>=0)lista[k]={...lista[k],...novo};
    }
    for(const id of ITENS_ARMADA.remove){const k=acha(id);if(k>=0)lista.splice(k,1);}
    for(const [de,para] of Object.entries(ITENS_ARMADA.troca)){
      const k=acha(Number(de));
      if(k>=0)lista[k]={...lista[k],...para,c:0}; // produto diferente: preço volta a zero
    }
    for(const novo of ITENS_ARMADA.entram){
      if(acha(novo.id)<0){
        const ref=acha(30);
        lista.splice(ref>=0?ref+1:lista.length,0,{...novo});
      }
    }
  }else{
    for(const [id,volta] of Object.entries(ITENS_ARMADA.volta)){
      const k=acha(Number(id));if(k>=0)lista[k]={...lista[k],...volta,...(Number(id)===1?{n:nomeItemVinil(vinilT)}:{})};
    }
    for(const novo of ITENS_ARMADA.entram){const k=acha(novo.id);if(k>=0)lista.splice(k,1);}
    for(const [de,para] of Object.entries(ITENS_ARMADA.troca)){
      const k=acha(para.id);
      if(k>=0)lista[k]={...lista[k],id:Number(de),n:"Perfil Rígido",un:"ml",nt:"",c:20};
    }
    if(acha(2)<0){
      const k=acha(1);
      lista.splice(k>=0?k+1:0,0,{id:2,n:"Manta Acrílica 0,6mm",q:1,c:20,m:0,nt:"só chão",on:true,un:"chao"});
    }
  }
  return lista;
};

const mkCI=(tipo)=>{
  if(tipo==="revestimento")return["Água para enchimento / Caminhão pipa"];
  if(tipo==="reforma")return["Materiais de alvenaria e hidráulico","Água para enchimento / Caminhão pipa","Remoção de entulho"];
  return["Materiais de alvenaria e hidráulico","Pedra de borda de acabamento","Água para enchimento","Remoção de entulho"];
};
const mkG=t=>{if(t==="revestimento")return[{id:2,it:"Mão de obra/Soldas",y:3,on:true},{id:3,it:"Vinil (fabricação)",y:3,on:true}];if(t==="reforma")return[{id:2,it:"Mão de obra/Soldas",y:3,on:true},{id:3,it:"Vinil (fabricação)",y:3,on:true},{id:4,it:"Kit Filtrante",y:1,on:true}];return[{id:1,it:"Alvenaria",y:5,on:true},{id:2,it:"Mão de obra/Soldas",y:3,on:true},{id:3,it:"Vinil (fabricação)",y:3,on:true},{id:4,it:"Kit Filtrante",y:1,on:true}]};
const IPAY={pixD:5,entPct:50,balPct:50,noFee:5,wFee:12,btcD:15};
// Parcelado por serviço: construção em 50% entrada + 30% durante a execução + 20% na entrega
const parcDe=svc=>svc==="construcao"?{entPct:50,midPct:30,balPct:20}:{entPct:50,midPct:0,balPct:50};
const fmt=v=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(v);
// parseMoney mora em services/dinheiro.js: lê o padrão BR digitado E o número
// de JS que os orçamentos antigos gravaram — confundir os dois multiplicava o total.

// ═══ AREA CALCULATION ═══ (motor em src/motor/areas.js — testado em areas.test.mjs)

// ═══ CRM CONSTANTS ═══
const TIPOS_LABEL={visita:"Visita/medição",instalacao:"Instalação",entrega:"Entrega de material",manutencao:"Manutenção"};
const TAGS_OPTS=["Interessado","Aguardando","Sem resposta","Retornar","Urgente","Visita agendada"];
const TIPO_ICONS={
  whatsapp:{icon:"📱",color:"#25d366",label:"WhatsApp"},
  ligacao:{icon:"📞",color:"#3b82f6",label:"Ligação"},
  visita:{icon:"🏠",color:"#8b5cf6",label:"Visita"},
  email:{icon:"📧",color:"#f59e0b",label:"Email"},
  nota:{icon:"📝",color:"#64748b",label:"Nota"},
  orcamento:{icon:"📄",color:"#0055a4",label:"Orçamento"},
};

// ═══ COMPONENTS ═══
const navy="#0a1f44",blue="#0055a4",gold="#e8b100",goldL="#fdf3d1",lBg="#f4f7fc";
// Tokens do redesign "ferramenta de bancada" — água = ação; navy = estrutura; gold = medida/total
const agua="#0e9c8d",aguaBright="#2dd4bf",navyDeep="#071733";

// ═══ THEME ═══
const themes={
  light:{bg:"#eef3f6",card:"#fff",cardBorder:"#d7e0e7",text:"#14263e",textSec:"#51657a",textMuted:"#8399ad",inputBg:"#fff",inputBorder:"#c9d6df",lBg:"#f4f7fc",tabBg:"#fff",tabActive:"rgba(14,156,141,.08)",sectionBg:"#f6f9fb",stampBg:"#edf2ff",stampBorder:"#c7d2fe",areaBg:"linear-gradient(135deg,#e8f4f2,#eef3f6)",costRed:"#fef2f2",costGreen:"#f0fdf4",costBlue:"#eff6ff",shadow:"0 1px 2px rgba(10,31,68,.06)",accentStrong:"#0b7a6e",stepFg:"#8399ad",stepBd:"#d7e0e7",btnBg:"#f2f6f8",btnFg:"#3d5268",btnBd:"#cfdae2"},
  dark:{bg:"#0b1524",card:"#101f38",cardBorder:"#23375c",text:"#dce7f2",textSec:"#93a8c4",textMuted:"#64789a",inputBg:"#0b1524",inputBorder:"#2c4368",lBg:"#101f38",tabBg:"#101f38",tabActive:"rgba(45,212,191,.12)",sectionBg:"#0e1a2f",stampBg:"#1e3a5f",stampBorder:"#2563eb",areaBg:"linear-gradient(135deg,#102a3a,#0b1524)",costRed:"#2d1b1b",costGreen:"#1b2d1b",costBlue:"#1b1b2d",shadow:"0 1px 3px rgba(0,0,0,.35)",accentStrong:"#2dd4bf",stepFg:"#64789a",stepBd:"#23375c",btnBg:"#16294a",btnFg:"#b9c9de",btnBd:"#2c4368"}
};

const Tab=({a,onClick,children,icon,badge,t:th})=>{const t=th||themes.light;return <button onClick={onClick} style={{padding:"8px 12px",border:"none",borderBottom:a?"2px solid "+aguaBright:"2px solid transparent",background:a?t.tabActive:"transparent",color:a?t.accentStrong:t.textSec,fontWeight:a?"700":"500",fontSize:"12px",cursor:"pointer",display:"flex",alignItems:"center",gap:"4px",borderRadius:"6px 6px 0 0",whiteSpace:"nowrap",fontFamily:"inherit"}}><span style={{fontSize:"13px"}}>{icon}</span>{children}{badge>0&&<span style={{background:"#dc2626",color:"#fff",borderRadius:"9px",padding:"0 4px",fontSize:"9px",fontWeight:"800",lineHeight:"15px",minWidth:"15px",textAlign:"center",marginLeft:"1px"}}>{badge}</span>}</button>};
const Inp=({label,value,onChange,placeholder,style:sx,t:th,error})=>{const t=th||themes.light;return <div style={{display:"flex",flexDirection:"column",gap:"3px",...sx}}>{label&&<label style={{fontFamily:"'Archivo',sans-serif",fontSize:"10px",fontWeight:"700",color:error?"#dc2626":t.textSec,textTransform:"uppercase",letterSpacing:".7px"}}>{label}{error&&<span style={{marginLeft:"4px",fontWeight:"700"}}>⚠</span>}</label>}<input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={{padding:"9px 11px",border:`1.5px solid ${error?"#dc2626":t.inputBorder}`,borderRadius:"6px",fontSize:"13px",fontFamily:"inherit",color:t.text,background:error?"#fef2f2":t.inputBg,outline:"none",width:"100%"}} onFocus={e=>e.target.style.borderColor=error?"#dc2626":aguaBright} onBlur={e=>e.target.style.borderColor=error?"#dc2626":t.inputBorder}/>{error&&<span style={{fontSize:"9px",color:"#dc2626",fontWeight:"600"}}>{error}</span>}</div>};
const Sel=({label,value,onChange,options,style:sx,t:th})=>{const t=th||themes.light;return <div style={{display:"flex",flexDirection:"column",gap:"3px",...sx}}>{label&&<label style={{fontFamily:"'Archivo',sans-serif",fontSize:"10px",fontWeight:"700",color:t.textSec,textTransform:"uppercase",letterSpacing:".7px"}}>{label}</label>}<select value={value} onChange={e=>onChange(e.target.value)} style={{padding:"9px 11px",border:`1.5px solid ${t.inputBorder}`,borderRadius:"6px",fontSize:"13px",fontFamily:"inherit",color:t.text,background:t.inputBg}}>{options.map(o=><option key={typeof o==="string"?o:o.value} value={typeof o==="string"?o:o.value}>{typeof o==="string"?o:o.label}</option>)}</select></div>};
// `pad` sai do default de 20px só onde a moldura atrapalha — o chat do
// WhatsApp, que é interface de trabalho e quer a tela inteira.
const Card=({children,t:th,pad})=>{const t=th||themes.light;return <div style={{background:t.card,borderRadius:"8px",padding:pad||"20px",boxShadow:t.shadow,border:`1px solid ${t.cardBorder}`}}>{children}</div>};
const CatalogoPicker=({value,onChange,t,dark,vinilT})=>{
  const [open,setOpen]=React.useState(false);
  // só as estampas da linha escolhida (Acqualiner ou Locomotiva); o tramado 0,8 sai em duas
  const op=vinilOpt(vinilT);const loc=op.marca==="LOCOMOTIVA";
  const grupos=STAMPS.filter(g=>(g.m==="LOCOMOTIVA")===loc).map(g=>({...g,i:op.estampas?g.i.filter(n=>op.estampas.includes(n)):g.i})).filter(g=>g.i.length);
  const slug=SWATCH_SLUG[value];
  return <div>
    <label style={{fontSize:"9px",fontWeight:"600",color:t.textSec,textTransform:"uppercase",letterSpacing:".4px",display:"block",marginBottom:"4px"}}>Estampa Vinil</label>
    <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
      {slug&&<img src={`/swatches/${slug}.png`} alt={value} style={{width:"44px",height:"44px",borderRadius:"8px",objectFit:"cover",border:"2.5px solid #3b82f6",flexShrink:0}}/>}
      <button onClick={()=>setOpen(o=>!o)} style={{flex:1,padding:"8px 12px",border:`1.5px solid ${open?"#3b82f6":t.inputBorder}`,borderRadius:"6px",background:t.inputBg,color:value?t.text:t.textSec,fontSize:"11px",textAlign:"left",cursor:"pointer",fontWeight:value?"600":"400",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <span>{value||"🎨 Escolher estampa..."}</span>
        <span style={{fontSize:"9px",opacity:.6}}>{open?"▲":"▼"}</span>
      </button>
      {value&&<button onClick={()=>{onChange("");setOpen(false);}} style={{padding:"6px 10px",border:"none",background:"#ef4444",color:"#fff",borderRadius:"6px",fontSize:"11px",cursor:"pointer",flexShrink:0}}>✕</button>}
    </div>
    {open&&<div style={{marginTop:"8px",background:dark?"#0f172a":"#f0f7ff",border:`1.5px solid #3b82f6`,borderRadius:"10px",padding:"12px",maxHeight:"380px",overflowY:"auto"}}>
      <div style={{fontSize:"9px",fontWeight:"700",color:"#2563eb",marginBottom:"10px"}}>CATÁLOGO {loc?"LOCOMOTIVA":"ACQUALINER"} — Clique para selecionar</div>
      {grupos.map(grp=><div key={grp.c} style={{marginBottom:"14px"}}>
        <div style={{fontSize:"8px",fontWeight:"800",color:dark?"#94a3b8":"#475569",textTransform:"uppercase",letterSpacing:".8px",marginBottom:"6px",borderBottom:`1px solid ${dark?"#334155":"#e2e8f0"}`,paddingBottom:"3px"}}>{grp.c}</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(68px,1fr))",gap:"6px"}}>
          {grp.i.map(nm=>{
            const sl=SWATCH_SLUG[nm];const isSoon=SWATCH_SOON.has(nm);const isSel=nm===value;
            return <div key={nm} onClick={()=>{if(!isSoon){onChange(nm);setOpen(false);}}} title={nm+(isSoon?" (Em Breve)":"")} style={{cursor:isSoon?"not-allowed":"pointer",opacity:isSoon?.5:1,position:"relative",userSelect:"none"}}>
              <div style={{width:"100%",aspectRatio:"1/1",borderRadius:"8px",overflow:"hidden",border:`2.5px solid ${isSel?"#3b82f6":"transparent"}`,outline:isSel?"3px solid #93c5fd":"none",outlineOffset:"1px"}}>
                <img src={`/swatches/${sl}.png`} alt={nm} style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}} loading="lazy"/>
              </div>
              <div style={{fontSize:"7.5px",textAlign:"center",marginTop:"3px",fontWeight:isSel?"700":"500",color:isSel?"#2563eb":t.text,lineHeight:"1.2",wordBreak:"break-word"}}>{nm}</div>
              {isSoon&&<div style={{position:"absolute",top:"3px",right:"3px",background:"#f59e0b",color:"#fff",fontSize:"6px",fontWeight:"700",padding:"1px 3px",borderRadius:"3px"}}>BREVE</div>}
              {isSel&&<div style={{position:"absolute",top:"3px",left:"3px",background:"#2563eb",color:"#fff",fontSize:"9px",width:"16px",height:"16px",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:"700"}}>✓</div>}
            </div>;
          })}
        </div>
      </div>)}
    </div>}
  </div>;
};
const ST=({icon,children})=><h3 className="vv-st">{children}</h3>;
// O 3D também mora em arquivo separado. Sem isto, um chunk que não carrega
// derruba a tela inteira — antes o reload automático escondia esse caso.
class ChunkBoundary extends React.Component{
  constructor(props){super(props);this.state={erro:false}}
  static getDerivedStateFromError(){return{erro:true}}
  componentDidCatch(err){try{window.dispatchEvent(new CustomEvent(EVENTO_CHUNK,{detail:{erro:String(err)}}))}catch{}}
  render(){return this.state.erro?this.props.fallback:this.props.children}
}

// Faixas fixas no topo. As duas existem por causa do mesmo bug: o app
// recarregava sozinho no clique de "Baixar PDF" e o orçamento em edição sumia.
// Agora o recarregamento é uma escolha, e o trabalho volta depois dele.
const FAIXA={position:"fixed",top:0,left:0,right:0,zIndex:9999,display:"flex",flexDirection:"column",gap:"1px",fontFamily:"'Segoe UI',sans-serif"};
const LINHA={display:"flex",alignItems:"center",justifyContent:"center",gap:"10px",flexWrap:"wrap",padding:"9px 14px",fontSize:"12px",fontWeight:"600",lineHeight:1.35,textAlign:"center",boxShadow:"0 2px 8px rgba(0,0,0,.18)"};
const BOTAO_FAIXA={padding:"5px 12px",borderRadius:"6px",border:"none",fontFamily:"inherit",fontSize:"11.5px",fontWeight:"700",cursor:"pointer",whiteSpace:"nowrap"};

const Avisos=({chunkQuebrado,onAtualizar,rascunho,onRecuperar,onDescartar})=>{
  if(!chunkQuebrado&&!rascunho)return null;
  return(
    <div style={FAIXA}>
      {chunkQuebrado&&<div style={{...LINHA,background:"#fef3c7",color:"#78350f",borderBottom:"1px solid #f59e0b"}}>
        <span>⚠️ Parte do app não carregou — atualização no servidor ou rede instável. <b>Seu orçamento está salvo.</b> Atualize para gerar o PDF.</span>
        <button onClick={onAtualizar} style={{...BOTAO_FAIXA,background:"#b45309",color:"#fff"}}>Atualizar agora</button>
      </div>}
      {rascunho&&<div style={{...LINHA,background:"#dbeafe",color:"#1e3a8a",borderBottom:"1px solid #3b82f6"}}>
        <span>💾 Tem um orçamento não salvo de <b>{descricaoRascunho(rascunho)}</b>.</span>
        <button onClick={onRecuperar} style={{...BOTAO_FAIXA,background:"#1d4ed8",color:"#fff"}}>Recuperar</button>
        <button onClick={onDescartar} style={{...BOTAO_FAIXA,background:"transparent",color:"#1e3a8a",border:"1px solid #93c5fd"}}>Descartar</button>
      </div>}
    </div>
  );
};

const Btn=({children,onClick,style:sx})=><button onClick={onClick} style={{padding:"8px 14px",background:"var(--btn-bg,#f2f6f8)",color:"var(--btn-fg,#3d5268)",border:"1px solid var(--btn-bd,#cfdae2)",borderRadius:"6px",fontWeight:"600",fontSize:"12px",fontFamily:"inherit",cursor:"pointer",display:"flex",alignItems:"center",gap:"6px",...sx}}>{children}</button>;
// ═══ LINHAS DE DEGRAU (24/10/2026) ═══
// Uma linha por degrau: medida no sentido em que ele avança e profundidade da
// BORDA até o piso dele. Serve à ponta em níveis (avanço) e à escada lateral
// (largura). Guarda o texto como o `up` guarda (vírgula vira ponto).
const LinhasDegrau=({linhas,campoA,rotA,phA,phP,inicio=1,onChange,t,blue})=>{
  const lista=Array.isArray(linhas)?linhas:[];
  const muda=(i,campo,v)=>onChange(lista.map((x,j)=>j===i?{...x,[campo]:String(v).replace(",",".")}:x));
  return <>{lista.map((d,i)=><div key={i} className="vv-pool-grid" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"10px",alignItems:"end",marginBottom:"6px"}}>
    <Inp label={`D${i+inicio} · ${rotA} (m)`} value={d[campoA]||""} onChange={v=>muda(i,campoA,v)} t={t} placeholder={phA}/>
    <Inp label={`D${i+inicio} · prof. (m)`} value={d.prof||""} onChange={v=>muda(i,"prof",v)} t={t} placeholder={phP}/>
    <button type="button" onClick={()=>onChange(lista.filter((_,j)=>j!==i))} style={{alignSelf:"end",padding:"9px 8px",fontSize:"10px",fontWeight:"700",fontFamily:"inherit",borderRadius:"6px",cursor:"pointer",border:"1.5px solid #ef444455",background:"transparent",color:"#ef4444"}}>Remover D{i+inicio}</button>
  </div>)}
  <button type="button" onClick={()=>onChange([...lista,{[campoA]:"",prof:""}])} style={{padding:"6px 12px",fontSize:"10px",fontWeight:"700",fontFamily:"inherit",borderRadius:"6px",cursor:"pointer",border:`1.5px solid ${blue}55`,background:"transparent",color:blue}}>+ Degrau</button>
  </>;
};
// Botões de escolha — o mesmo visual do lado do banco
const Escolha=({opcoes,valor,onChange,t,blue})=><div style={{display:"flex",gap:"6px"}}>
  {opcoes.map(([v,rot])=><button key={v} type="button" onClick={()=>onChange(v)} style={{flex:1,padding:"7px 4px",fontSize:"9.5px",fontWeight:"700",fontFamily:"inherit",borderRadius:"6px",cursor:"pointer",
    border:"1.5px solid "+(valor===v?blue:t.cardBorder),background:valor===v?blue:"transparent",color:valor===v?"#fff":t.textSec}}>{rot}</button>)}
</div>;
const DarkToggle=({dark,onToggle})=><button onClick={onToggle} aria-label={dark?"Mudar para tema claro":"Mudar para tema escuro"} style={{width:"38px",height:"22px",borderRadius:"11px",border:"none",background:dark?"#2c4368":"#cbd5e1",cursor:"pointer",position:"relative",transition:"background .3s"}}><div style={{width:"18px",height:"18px",borderRadius:"50%",background:dark?"#0b1524":"#fff",position:"absolute",top:"2px",left:dark?"18px":"2px",transition:"left .3s",boxShadow:"0 1px 3px rgba(0,0,0,.3)",display:"flex",alignItems:"center",justifyContent:"center"}}>{dark?<Moon size={11} color="#2dd4bf"/>:<Sun size={11} color="#e8b100"/>}</div></button>;

// ═══ PDF PREVIEW ═══
// O plano de corte da manta, as quantidades e o total moram em
// motor/orcamento.js — a mesma conta para o editor e para este PDF.

const QP=({d,onBack,onSave,autoPositions,onEntregue,aviso})=>{
  const inc=(d.items||[]).filter(i=>i.on);
  const pool=d.pool||{length:"0",width:"0",depth:"0"};
  const spa=d.spa||{on:false,length:"0",width:"0",depth:"0"};
  const pay=d.pay||{pixD:5,entPct:50,balPct:50,noFee:5,wFee:12,btcD:15};
  const ar=calcA(pool,spa,d.wMode||"regular",d.walls||[],d.poolFmt,d.extras||[],d.spaType,d.desenho);
  // Manta armada não se resume a chão + paredes: o detalhamento técnico tem de
  // mostrar o plano de corte, senão o PDF sai com a lógica do bolsão. Plano,
  // quantidades e total vêm de motor/orcamento.js — a MESMA conta do editor,
  // inclusive o "aproveitar a tira", que agora é gravado no orçamento.
  const mantaQ=vinilOpt(d.vinilT).armada
    ?planoMantaDoOrcamento({pool,poolFmt:d.poolFmt,spa,wMode:d.wMode||"regular",desenho:d.desenho},ar,{aproveitarSobra:!!d.mantaAproveita})
    :null;
  const {total}=totalDoOrcamento({items:d.items,ar,manta:mantaQ,mo:d.mo,totOv:d.totOv});
  const today=new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"});
  // Zero é valor: "entrada 0% + saldo 100%" existe na base (ver condicoesPagamento).
  const {pix,btc,ent,mid,bal,inst}=condicoesPagamento(total,pay);
  const formas=formasPagamento(d.svcType);

  const [pdfStatus,setPdfStatus]=useState("");
  const [enviadoStatus,setEnviadoStatus]=useState("");

  const marcarEnviado=async()=>{
    const raw=d.client.phone||"";
    if(!raw.replace(/\D/g,"")){setEnviadoStatus("⚠️ Sem telefone");setTimeout(()=>setEnviadoStatus(""),3000);return}
    const r=await marcarOrcamentoEnviado(raw,{nome:d.client?.name});
    // Diz quando JÁ estava marcado em vez de fingir que marcou agora: a data
    // original é a âncora da contagem e não é sobrescrita.
    setEnviadoStatus(r.ok?(r.mantido?"✅ Já estava marcado":"✅ Marcado! Etapa → Orçamento"):"⚠️ Erro");
    // A régua de follow-up e a etapa do funil passam a andar JUNTAS. Antes este
    // botão só avisava o bot: o lead começava a receber "recebeu o orçamento?"
    // e continuava na coluna Lead do pipeline, então o Marcos tinha que achar
    // a pessoa na lista e mover na mão — e quase nunca movia.
    if(r.ok)onEntregue?.("marcado");
    setTimeout(()=>setEnviadoStatus(""),4000);
  };

  // Desfaz a marcação. Existe porque baixar o PDF passou a ligar a régua, e
  // baixar não é enviar: quem baixou só pra revisar precisa de um jeito de
  // limpar antes que o cliente receba "recebeu o orçamento certinho?".
  const desfazerEnviado=async()=>{
    const raw=d.client.phone||"";
    if(!raw.replace(/\D/g,"")){setEnviadoStatus("⚠️ Sem telefone");setTimeout(()=>setEnviadoStatus(""),3000);return}
    // Confirma porque apaga também o histórico de quais follow-ups já saíram.
    if(!window.confirm("Desfazer a marcação de orçamento enviado?\n\nO cliente sai da régua de follow-up e o histórico de quais já foram enviados é apagado."))return;
    const r=await desfazerOrcamentoEnviado(raw);
    setEnviadoStatus(r.ok?"↩️ Marcação desfeita":"⚠️ Erro ao desfazer");
    setTimeout(()=>setEnviadoStatus(""),4000);
  };

  const gerarPDF=async()=>{
    // Medida que não fecha zera a área (motor/areas.js): um PDF assim sairia
    // sem o vinil no preço. Melhor não sair.
    if(ar.invalido){setPdfStatus("❌ "+ar.invalido);setTimeout(()=>setPdfStatus(""),6000);return}
    setPdfStatus("Gerando PDF...");
    try{
      const el=document.getElementById("pq");if(!el){setPdfStatus("Erro");return}
      const clientName=(d.client.name||"Cliente").replace(/\s+/g,"_").replace(/[^\w\-]/g,"");
      const fileName=`Orcamento_VinilVale_${clientName}.pdf`;

      // Esconder elementos interativos antes da captura
      const hiddenEls=el.querySelectorAll(".no-pdf");
      hiddenEls.forEach(e=>e.style.display="none");

      // Salvar estilos originais
      const origW=el.style.width;
      const origMaxW=el.style.maxWidth;
      const origOverflow=el.style.overflow;
      el.style.width="780px";
      el.style.maxWidth="780px";
      el.style.overflow="visible";

      await new Promise(r=>setTimeout(r,300));

      const plantaEl=el.querySelector('[data-pdf-section="planta"]');
      const h2cOpts={scale:3,useCORS:true,backgroundColor:"#ffffff",logging:false,windowWidth:820,scrollY:0,scrollX:0};
      const pdfW=210,pdfH=297,pageW=pdfW-16,usableH=pdfH-16; // A4 mm, margem 8mm
      const {html2canvas,jsPDF}=await loadPdfLibs();
      const pdf=new jsPDF({orientation:"p",unit:"mm",format:"a4"});

      // Função para adicionar imagem escalada que cabe na página A4
      const addPageFit=(canvas,pdfDoc,isNewPage)=>{
        if(isNewPage)pdfDoc.addPage();
        const imgData=canvas.toDataURL("image/jpeg",0.95);
        let w=pageW, h=pageW*(canvas.height/canvas.width);
        // Se a altura ultrapassa a página, escalar proporcionalmente para caber
        if(h>usableH){
          h=usableH;
          w=usableH*(canvas.width/canvas.height);
        }
        // Centralizar horizontalmente
        const x=(pdfW-w)/2;
        pdfDoc.addImage(imgData,"JPEG",x,8,w,h);
      };

      if(plantaEl){
        // === PÁGINA 1: Orçamento completo (esconde só a planta) ===
        plantaEl.style.display="none";
        await new Promise(r=>setTimeout(r,150));
        const c1=await html2canvas(el,{...h2cOpts,height:el.scrollHeight});
        addPageFit(c1,pdf,false);
        plantaEl.style.display="";

        // === PÁGINA 2: Planta Hidráulica (esconde só o conteúdo) ===
        const contentEl=el.querySelector('[data-pdf-section="content"]');
        if(contentEl)contentEl.style.display="none";
        await new Promise(r=>setTimeout(r,150));
        const c2=await html2canvas(el,{...h2cOpts,height:el.scrollHeight});
        addPageFit(c2,pdf,true);
        if(contentEl)contentEl.style.display="";
      }else{
        // Sem planta: página única
        const c1=await html2canvas(el,{...h2cOpts,height:el.scrollHeight});
        addPageFit(c1,pdf,false);
      }

      // Restaurar estilos originais
      hiddenEls.forEach(e=>e.style.display="");
      el.style.width=origW;
      el.style.maxWidth=origMaxW;
      el.style.overflow=origOverflow;

      const pdfBlob=pdf.output("blob");
      const isMobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

      // Mobile: tentar Web Share API com PDF real
      if(isMobile&&navigator.canShare){
        try{
          const file=new File([pdfBlob],fileName,{type:"application/pdf"});
          if(navigator.canShare({files:[file]})){
            await navigator.share({files:[file],title:"Orçamento Vinil Vale",text:`Orçamento - ${d.client.name||"Cliente"}`});
            setPdfStatus("✅ PDF compartilhado!");
            if(onSave)onSave();
            setTimeout(()=>setPdfStatus(""),3000);
            return;
          }
        }catch(shareErr){if(shareErr.name==="AbortError"){setPdfStatus("");return}}
      }

      // Desktop e fallback: download direto
      const url=URL.createObjectURL(pdfBlob);
      const a=document.createElement("a");
      a.href=url;a.download=fileName;a.style.display="none";
      document.body.appendChild(a);a.click();
      setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url)},1000);
      setPdfStatus("✅ PDF baixado!");
      if(onSave)onSave();
      setTimeout(()=>setPdfStatus(""),5000);
    }catch(e){
      setPdfStatus(e?.chunkQuebrado?"❌ Atualize a página para gerar o PDF":"❌ Erro: "+String(e));setTimeout(()=>setPdfStatus(""),6000);
    }
  };

  const Sec=({title,children})=><div style={{marginBottom:"14px"}}><div style={{display:"flex",alignItems:"center",gap:"6px",marginBottom:"8px"}}><div style={{width:"3px",height:"14px",background:gold,borderRadius:"2px"}}/><div style={{fontSize:"11px",fontWeight:"700",color:navy,textTransform:"uppercase",letterSpacing:".5px"}}>{title}</div></div>{children}</div>;

  return(
    <div style={{fontFamily:"'Segoe UI',sans-serif",maxWidth:"900px",margin:"0 auto",padding:"20px",background:"#eef1f6",minHeight:"100vh"}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:"12px",flexWrap:"wrap",gap:"8px"}}>
        <Btn onClick={onBack}>← Voltar</Btn>
        <div style={{display:"flex",gap:"6px",alignItems:"center"}}>
          {pdfStatus&&<span style={{fontSize:"11px",fontWeight:"600",color:pdfStatus.includes("Erro")?"#ef4444":"#16a34a",background:pdfStatus.includes("Erro")?"#fef2f2":"#f0fdf4",padding:"4px 10px",borderRadius:"6px"}}>{pdfStatus}</span>}
          {enviadoStatus&&<span style={{fontSize:"11px",fontWeight:"600",color:enviadoStatus.includes("⚠")?"#ef4444":"#16a34a",background:enviadoStatus.includes("⚠")?"#fef2f2":"#f0fdf4",padding:"4px 10px",borderRadius:"6px"}}>{enviadoStatus}</span>}
          <Btn onClick={gerarPDF} style={{background:`linear-gradient(135deg,#16a34a,#15803d)`,color:"#fff",border:"none",padding:"10px 24px",fontSize:"13px",fontWeight:"700",boxShadow:"0 2px 8px rgba(22,163,74,.3)",display:"flex",alignItems:"center",gap:"6px"}}><DownloadIcon size={16} color="#fff"/>Baixar PDF</Btn>
          <Btn onClick={marcarEnviado} style={{background:`linear-gradient(135deg,${blue},${navy})`,color:"#fff",border:"none",padding:"10px 24px",fontSize:"13px",fontWeight:"700",boxShadow:`0 2px 8px rgba(26,26,46,.3)`}}>📩 Orçamento Enviado</Btn>
          {/* Secundário de propósito: desfazer é exceção, não fluxo normal. */}
          <Btn onClick={desfazerEnviado} title="Tira o cliente da régua de follow-up" style={{background:"#fff",color:"#64748b",border:"1px solid #cbd5e1",padding:"10px 14px",fontSize:"12px",fontWeight:"600"}}>↩️ Desfazer</Btn>
        </div>
      </div>
      <div style={{textAlign:"center",fontSize:"9.5px",color:"#64748b",marginBottom:"10px",background:"#fff",padding:"8px 14px",borderRadius:"8px",border:"1px solid #e2e8f0"}}>💡 <b>Celular:</b> toca em "Baixar PDF" → compartilha ou salva diretamente o PDF</div>
      {ar.invalido&&<div style={{textAlign:"center",fontSize:"11px",fontWeight:"700",color:"#b91c1c",marginBottom:"10px",background:"#fef2f2",padding:"8px 14px",borderRadius:"8px",border:"1px solid #fecaca"}}>⚠ {ar.invalido} — o PDF fica bloqueado até corrigir a medida na aba Piscina.</div>}
      {aviso&&<div style={{textAlign:"center",fontSize:"11px",fontWeight:"700",color:"#92400e",marginBottom:"10px",background:"#fffbeb",padding:"8px 14px",borderRadius:"8px",border:"1px solid #f59e0b"}}>⚠ Este orçamento foi salvo por {fmt(aviso.salvo)} — este PDF sai com {fmt(total)}, pela conta de hoje. Para manter o valor salvo, volte ao editor.</div>}

      <div id="pq" style={{fontFamily:"'Helvetica Neue',Helvetica,Arial,sans-serif",color:"#1a1a2e",fontSize:"10px",lineHeight:"1.5",maxWidth:"780px",margin:"0 auto",background:"#fff",borderRadius:"8px",boxShadow:"0 4px 20px rgba(0,0,0,.1)",overflow:"hidden"}}>
        {/* Header */}
        <div style={{background:`linear-gradient(135deg,${navy},${blue})`,padding:"18px 28px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{display:"flex",flexDirection:"column",gap:"2px"}}>
            <div style={{
              fontFamily:"'Arial Black','Arial Bold',Impact,sans-serif",
              fontSize:"30px",
              fontWeight:"900",
              fontStyle:"italic",
              letterSpacing:"-1px",
              lineHeight:1,
              background:"linear-gradient(180deg,#4fc3f7 0%,#0077cc 40%,#003d7a 100%)",
              WebkitBackgroundClip:"text",
              WebkitTextFillColor:"transparent",
              backgroundClip:"text",
              filter:"drop-shadow(0 2px 4px rgba(0,0,0,.4))",
              textShadow:"none",
            }}>VINILVALE</div>
            <div style={{fontSize:"7.5px",color:"rgba(255,255,255,.75)",letterSpacing:"2px",textTransform:"uppercase",fontStyle:"italic",marginTop:"1px"}}>Revestimento e Capas para Piscinas</div>
          </div>
          <div style={{background:"rgba(255,255,255,.12)",border:"1px solid rgba(255,255,255,.2)",borderRadius:"8px",padding:"6px 14px",textAlign:"right"}}><div style={{fontSize:"6.5px",textTransform:"uppercase",letterSpacing:"1px",color:"rgba(255,255,255,.6)"}}>Proposta</div><div style={{fontSize:"18px",fontWeight:"800",color:"#fff"}}>{d.propNum||"—"}</div><div style={{fontSize:"7px",color:"rgba(255,255,255,.6)"}}>{today}</div></div>
        </div>
        <div style={{background:gold,padding:"5px 28px",display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:"3px",fontSize:"7.5px",color:navy,fontWeight:"600"}}><span>CNPJ: {CO.cnpj}</span><span>IE: {CO.ie}</span><span>{CO.ph1} / {CO.ph2}</span><span>{CO.email}</span><span>{CO.insta}</span></div>

        <div data-pdf-section="content" style={{padding:"20px 28px"}}>
          <div style={{display:"flex",justifyContent:"center",marginBottom:"14px"}}><div style={{background:lBg,border:`1.5px solid ${blue}`,borderRadius:"20px",padding:"4px 16px",fontSize:"9.5px",fontWeight:"700",color:blue,textTransform:"uppercase",letterSpacing:"1px"}}>{SVC.find(sv=>sv.id===d.svcType)?.icon} {SVC.find(sv=>sv.id===d.svcType)?.label}</div></div>

          <Sec title="Dados do Cliente"><div style={{background:lBg,borderRadius:"8px",padding:"10px 12px",display:"grid",gridTemplateColumns:"1fr 1fr",gap:"3px 14px",fontSize:"9.5px",border:"1px solid #e8ecf3"}}><div><span style={{color:"#888",fontWeight:"600"}}>Nome:</span> <b>{d.client.name||"—"}</b></div><div><span style={{color:"#888",fontWeight:"600"}}>Tel:</span> {d.client.phone||"—"}</div><div><span style={{color:"#888",fontWeight:"600"}}>End:</span> {d.client.address||"—"}</div><div><span style={{color:"#888",fontWeight:"600"}}>Cidade:</span> {d.client.city||"—"}</div><div><span style={{color:"#888",fontWeight:"600"}}>CPF:</span> {d.client.cpf||"—"}</div><div><span style={{color:"#888",fontWeight:"600"}}>Email:</span> {d.client.email||"—"}</div></div></Sec>

          <Sec title="Detalhamento Técnico"><div style={{background:`linear-gradient(135deg,${lBg},#e8edf5)`,borderRadius:"10px",padding:"14px",border:"1px solid #dce3ee"}}>
            <div style={{display:"flex",gap:"12px",alignItems:"center",justifyContent:"center",flexWrap:"wrap",marginBottom:"6px"}}>
              {(()=>{
                // Só raso e fundo preenchidos (24 orçamentos em aberto em 24/09): o
                // PDF mostrava "m" sozinho em Prof. Aí vai raso–fundo.
                const prof=String(pool.depth??"").trim()?pool.depth+"m"
                  :(parseFloat(pool.depthMin)>0&&parseFloat(pool.depthMax)>0?`${pool.depthMin}–${pool.depthMax}m`:"—");
                // A redonda é descrita pelo DIÂMETRO: comprimento e largura ficam
                // escondidos no editor (nascem 10,00 × 4,00) e saíam no PDF.
                return [...(d.poolFmt==="Triangular"
                ?[{v:(pool.triA||"—")+"m",l:"Lado A"},{v:(pool.triB||"—")+"m",l:"Lado B"},{v:(pool.triC||"—")+"m",l:"Lado C"},{v:prof,l:"Prof."}]
                :d.poolFmt==="Circular"
                ?[{v:"Ø"+(pool.diametro||"—")+"m",l:"Diâmetro"},{v:prof,l:"Prof."}]
                :[{v:pool.length+"m",l:"Comp."},{v:pool.width+"m",l:"Larg."},{v:prof,l:"Prof."}]),
                // com manta armada o número que importa é a manta cortada, não a
                // área da piscina — o material vem de bobina, não de bolsão
                mantaQ?{v:mantaQ.areaCobravel.toFixed(2).replace(".",",")+"m²",l:"Manta cortada"}:{v:ar.tot+"m²",l:"Área Total"},
                {v:ar.perim+"m",l:"Perímetro"},{v:ar.vol+"m³",l:"Volume"}].map((p,i)=><div key={i} style={{textAlign:"center",minWidth:"50px"}}><div style={{fontSize:"16px",fontWeight:"800",color:(p.l==="Área Total"||p.l==="Manta cortada")?navy:blue}}>{p.v}</div><div style={{fontSize:"6.5px",textTransform:"uppercase",letterSpacing:".5px",color:"#777",fontWeight:"600"}}>{p.l}</div></div>)})()}
            </div>
            <div style={{display:"flex",justifyContent:"center",gap:"8px",flexWrap:"wrap",fontSize:"8.5px"}}>
              <span style={{background:"#fff",padding:"2px 7px",borderRadius:"10px",border:"1px solid #dce3ee"}}><b>Formato:</b> {d.poolFmt}{d.poolFmt==="Com Spa"&&d.spaType?` (${[d.spaType.quadrado&&"Quadrado",d.spaType.redondo&&"Redondo"].filter(Boolean).join(" + ")||"—"})`:""}</span>
              <span style={{background:"#fff",padding:"2px 7px",borderRadius:"10px",border:"1px solid #dce3ee"}}><b>Vinil:</b> {vinilDesc(d.vinilT)}</span>
              <span style={{background:goldL,padding:"2px 7px",borderRadius:"10px",border:`1px solid ${gold}`}}><b>Estampa:</b> {d.stamp||"À escolha"}</span>
              {mantaQ
                ?<span style={{background:goldL,padding:"2px 7px",borderRadius:"10px",border:`1px solid ${gold}`}}><b>Manta cortada:</b> {mantaQ.areaCobravel.toFixed(2).replace(".",",")}m² <b>·</b> {mantaQ.pedido.qtd} bobina{mantaQ.pedido.qtd===1?"":"s"} de 25m</span>
                :<span style={{background:"#fff",padding:"2px 7px",borderRadius:"10px",border:"1px solid #dce3ee"}}><b>Chão:</b> {ar.chao}m² <b>Paredes:</b> {ar.par}m²</span>}
              {mantaQ&&<span style={{background:"#fff",padding:"2px 7px",borderRadius:"10px",border:"1px solid #dce3ee"}}><b>Solda:</b> {mantaQ.solda.total.toFixed(2).replace(".",",")}m lineares</span>}
              {mantaQ&&<span style={{background:"#fff",padding:"2px 7px",borderRadius:"10px",border:"1px solid #dce3ee"}}><b>Superfície da piscina:</b> {ar.tot}m² (chão {ar.chao} + paredes {ar.par})</span>}
              {/* BANCO LATERAL no PDF: o cliente precisa ver a peca que ele
                  encomendou, com as medidas que entraram na conta. */}
              {(()=>{
                const n=v=>parseFloat(String(v??"").replace(",","."))||0;
                const bc=bancoCfg(pool,d.poolFmt,n(pool.length),n(pool.width),ar.depthInfo?.avg||n(pool.depth));
                if(!bc||!bc.medida)return null;
                const m2=v=>v.toFixed(2).replace(".",",");
                if((bc.niveis||[]).length>1)return <span style={{background:"#eef2ff",padding:"2px 7px",borderRadius:"10px",border:"1px solid #c7d2fe"}}>
                  <b>Escada lateral:</b> {bc.niveis.map((x,i)=>`D${i+1} ${m2(x.larg)}×${m2(x.prof)}m`).join(" → ")} · {m2(bc.comprimento)}m de extensão
                </span>;
                return <span style={{background:"#eef2ff",padding:"2px 7px",borderRadius:"10px",border:"1px solid #c7d2fe"}}>
                  <b>Banco lateral:</b> {m2(bc.larg)}m de largura × {m2(bc.comprimento)}m · assento a {m2(bc.prof)}m da borda
                </span>;
              })()}
              {/* PONTA EM NÍVEIS no PDF (24/10/2026): os níveis que entraram na conta,
                  do mais raso ao fundo — é o que o pedreiro e o cliente conferem. */}
              {(()=>{
                const n=v=>parseFloat(String(v??"").replace(",","."))||0;
                const pc=pontaCfg(pool,d.poolFmt,n(pool.length),n(pool.width),ar.depthInfo?.avg||n(pool.depth));
                if(!pc||pc.erro)return null;
                return <span style={{background:"#eff6ff",padding:"2px 7px",borderRadius:"10px",border:"1px solid #bfdbfe"}}>
                  <b>Degraus:</b> {textoPonta(pc).replace("Ponta em níveis · ","")}
                </span>;
              })()}
              {d.execDays&&<span style={{background:"#fff",padding:"2px 7px",borderRadius:"10px",border:"1px solid #dce3ee"}}><b>Prazo:</b> {d.execDays} dias úteis{d.svcType==="revestimento"?" após a medição detalhada":""}</span>}
            </div>
            {d.stamp&&(()=>{const est=getEstampaByNome(d.stamp);return est?<div style={{marginTop:"8px",display:"flex",alignItems:"center",gap:"10px",background:"#fff",borderRadius:"8px",padding:"7px 10px",border:`1px solid ${gold}66`}}>
              <img src={`/swatches/${est.id}.png`} alt={d.stamp} style={{width:"52px",height:"52px",objectFit:"cover",borderRadius:"8px",boxShadow:"0 1px 4px rgba(0,0,0,.18)",flexShrink:0}}/>
              <div>
                <div style={{fontSize:"6.5px",textTransform:"uppercase",letterSpacing:"1.5px",color:"#999",fontWeight:"700"}}>Acabamento escolhido</div>
                <div style={{fontSize:"12px",fontWeight:"800",color:navy,lineHeight:1.3}}>{d.stamp}</div>
                <div style={{fontSize:"8px",color:"#666"}}>{vinilDesc(d.vinilT)}</div>
              </div>
            </div>:null})()}
            {spa.on&&<div style={{marginTop:"6px",background:goldL,borderRadius:"6px",padding:"6px 8px",border:`1px solid ${gold}44`,fontSize:"8.5px"}}><b style={{color:navy}}>🌊 SPA Externo:</b> {spa.length}×{spa.width}×{spa.depth}m — Chão: {ar.sChao}m² | Paredes: {ar.sPar}m²</div>}
            {(d.wMode||"")==="irregular"&&(d.walls||[]).length>0&&<div style={{marginTop:"6px",background:"#eef2ff",borderRadius:"6px",padding:"6px 8px",border:"1px solid #c7d2fe",fontSize:"8.5px"}}><b style={{color:navy}}>📐 Paredes fora de esquadro:</b> {(d.walls||[]).map((w,i)=>`P${i+1}: ${w.l}×${w.h}m`).join(" | ")}</div>}
          </div></Sec>

          <Sec title="Serviços Inclusos"><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"2px"}}>{inc.map((s,i)=><div key={i} style={{padding:"4px 7px",background:i%2===0?lBg:"#fff",borderRadius:"4px",fontSize:"9.5px"}}><span style={{color:gold,fontWeight:"800"}}>✓ </span><b style={{color:navy}}>{s.n}</b>{s.q>1?` (${s.q}x)`:""}{s.nt?<span style={{color:"#888",fontStyle:"italic"}}> — {s.nt}</span>:""}</div>)}</div></Sec>

          <Sec title="Garantias"><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(85px,1fr))",gap:"5px"}}>{(d.guar||[]).filter(g=>g.on).map((g,i)=><div key={i} style={{background:lBg,border:`1px solid ${blue}22`,borderRadius:"8px",padding:"8px 4px",textAlign:"center"}}><div style={{fontSize:"22px",fontWeight:"800",color:blue,lineHeight:1}}>{g.y}</div><div style={{fontSize:"6.5px",color:"#999",textTransform:"uppercase"}}>anos</div><div style={{fontSize:"8px",color:navy,fontWeight:"600"}}>{g.it}</div></div>)}</div></Sec>

          <Sec title="Por Conta do Cliente"><div style={{background:goldL,borderRadius:"8px",padding:"8px 12px",border:`1px solid ${gold}44`}}>{(d.ci||[]).map((c,i)=><div key={i} style={{padding:"1px 0",fontSize:"9.5px"}}><span style={{color:gold,fontWeight:"800"}}>▸</span> <span style={{color:navy}}>{c}</span></div>)}</div></Sec>

          <div style={{background:`linear-gradient(135deg,${navy},${blue})`,borderRadius:"12px",padding:"18px",textAlign:"center",margin:"14px 0",position:"relative",overflow:"hidden"}}><div style={{position:"absolute",top:"-20px",right:"-20px",width:"70px",height:"70px",borderRadius:"50%",background:"rgba(232,177,0,.15)"}}/><div style={{fontSize:"7.5px",textTransform:"uppercase",letterSpacing:"3px",color:"rgba(255,255,255,.6)"}}>Valor Total</div><div style={{fontSize:"30px",fontWeight:"800",color:"#fff"}}>{fmt(total)}</div><div style={{width:"36px",height:"3px",background:gold,margin:"6px auto 0",borderRadius:"2px"}}/></div>

          <Sec title="Condições de Pagamento"><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px"}}>
            {formas.includes("pix")&&<div style={{background:lBg,borderRadius:"8px",padding:"10px",borderLeft:"3px solid #22c55e"}}><div style={{fontSize:"9.5px",fontWeight:"700",color:navy}}>💰 Pix / Dinheiro</div><div style={{fontSize:"8.5px",color:"#666"}}>{pay.pixD}% desc.</div><div style={{fontSize:"15px",fontWeight:"800",color:"#16a34a",marginTop:"2px"}}>{fmt(pix)}</div></div>}
            {d.svcType==="construcao"
              ?<div style={{background:lBg,borderRadius:"8px",padding:"10px",borderLeft:`3px solid ${gold}`}}><div style={{fontSize:"9.5px",fontWeight:"700",color:navy,marginBottom:"3px"}}>📋 Parcelado na obra</div>{parcelasDaObra(total,pay).map(p=><div key={p.quando} style={{display:"flex",justifyContent:"space-between",gap:"8px",fontSize:"9px",color:"#444"}}><span><b style={{color:navy}}>{p.pct}%</b> {p.quando}</span><b style={{color:navy,whiteSpace:"nowrap"}}>{fmt(p.valor)}</b></div>)}</div>
              :<div style={{background:lBg,borderRadius:"8px",padding:"10px",borderLeft:`3px solid ${gold}`}}><div style={{fontSize:"9.5px",fontWeight:"700",color:navy}}>📋 Parcelado</div><div style={{fontSize:"8.5px",color:"#666"}}>{pay.entPct}% + {mid>0&&<>{pay.midPct}% + </>}{pay.balPct}%</div><div style={{fontSize:"12px",fontWeight:"700",color:navy,marginTop:"2px"}}>{fmt(ent)} + {mid>0&&<>{fmt(mid)} + </>}{fmt(bal)}</div></div>}
            <div style={{background:lBg,borderRadius:"8px",padding:"10px",borderLeft:`3px solid ${blue}`}}><div style={{fontSize:"9.5px",fontWeight:"700",color:navy}}>💳 Cartão</div><div style={{fontSize:"8.5px",color:"#666"}}>Até {pay.noFee}x s/juros</div><div style={{fontSize:"12px",fontWeight:"700",color:blue,marginTop:"2px"}}>{pay.noFee}x {fmt(inst)}</div><div style={{fontSize:"7.5px",color:"#999"}}>Ou {pay.wFee}x c/juros</div></div>
            {formas.includes("btc")&&<div style={{background:lBg,borderRadius:"8px",padding:"10px",borderLeft:"3px solid #f59e0b"}}><div style={{fontSize:"9.5px",fontWeight:"700",color:navy}}>₿ Bitcoin</div><div style={{fontSize:"8.5px",color:"#666"}}>{pay.btcD}% desc.</div><div style={{fontSize:"15px",fontWeight:"800",color:"#d97706",marginTop:"2px"}}>{fmt(btc)}</div></div>}
          </div></Sec>
        </div>

        {(()=>{
          // Opções independentes: 2D e isométrica; orçamentos antigos (sem includeIso) seguem o includePlanta
          const inc2d=d.includePlanta!==false;
          const incIso=d.includeIso!==undefined?d.includeIso:inc2d;
          if(!autoPositions||(!inc2d&&!incIso))return null;
          // Espelho gravado no orçamento (piscina virada de lado)
          const dFlipH=!!d.flipH,dFlipV=!!d.flipV;
          const dSpaType0=d.spaType||{redondo:false,quadrado:true};
          const dSpaType=(dFlipH||dFlipV)?{...dSpaType0,qCanto:espelhaCanto(dSpaType0.qCanto,dFlipH,dFlipV),rCanto:espelhaCanto(dSpaType0.rCanto,dFlipH,dFlipV)}:dSpaType0;
          // Contorno do formato (triângulo, redonda, oitavada com banco): a MESMA
          // conta do editor (motor/formatos.js). Sem isto a planta do PDF saía
          // com o retângulo 10 × 4 escondido — visto pelo Marcos em 24/09.
          const dTri=desenhoDoFormato(d.pool||{},d.poolFmt,{bancoCabe:!ar.invalido});
          const dBase=dTri||d.desenho||null;
          const dDesenho=(dFlipH||dFlipV)?espelharDesenho(dBase,dFlipH,dFlipV):dBase;
          const dPool=piscinaDaVista(d.pool||pool,dTri);
          const dLadoPrainha=ladoDaPrainha(d.desenho||null,d.poolFmt||"Retangular",d.extras||[]);
          return <div data-pdf-section="planta" style={{padding:"14px 28px",borderTop:"2px solid #e2e8f0"}}>
          <div style={{display:"flex",alignItems:"center",gap:"6px",marginBottom:"4px"}}><div style={{width:"3px",height:"14px",background:gold,borderRadius:"2px"}}/><div style={{fontSize:"11px",fontWeight:"700",color:navy,textTransform:"uppercase",letterSpacing:".5px"}}>Planta Hidráulica</div></div>
          <div style={{fontSize:"8px",color:"#999",fontStyle:"italic",marginBottom:"10px",marginLeft:"9px"}}>* Planta meramente ilustrativa, podendo sofrer alterações na execução.</div>
          {inc2d&&<PlantaView pool={dPool} spa={d.spa||spa} disps={d.disps||DISPS_PADRAO} customPos={d.customPos||{}} setCustomPos={()=>{}} dragging={null} setDragging={()=>{}} dark={false} poolFmt={d.poolFmt||"Retangular"} ar={ar} autoPositions={autoPositions} blue="#0055a4" t={{text:"#1a1a2e",textSec:"#4a5568",textMuted:"#718096",card:"#fff",cardBorder:"#e2e8f0",sectionBg:"#f8fafc",stampBg:"#e2e8f0"}} invertSide={d.invertSide||false} wMode={d.wMode||"regular"} walls={d.walls||[]} spaType={dSpaType} extras={d.extras||[]} desenho={dDesenho} flipH={dFlipH} flipV={dFlipV} ladoPrainha={dLadoPrainha} raloQuenteParede={!!d.raloQuenteParede} devHeights={d.devHeights||{}} mostrarMaterial={materialNoPdf(d)} dn={d.sistemas?tubosDoPadrao(d.disps||DISPS_PADRAO,d.sistemas):{}}/>}
          {incIso&&<>
            {inc2d&&<div style={{fontSize:"9px",fontWeight:"600",color:"#718096",marginTop:"12px",marginBottom:"4px",textAlign:"center"}}>Vista Isométrica</div>}
            <div style={{width:inc2d?"62%":"78%",margin:"0 auto"}}>
              <IsometricView pool={dPool} spa={d.spa||spa} disps={d.disps||DISPS_PADRAO} dark={false} t={{text:"#1a1a2e",textSec:"#4a5568",textMuted:"#718096",card:"#fff",cardBorder:"#e2e8f0",sectionBg:"#f8fafc"}} poolFmt={d.poolFmt||"Retangular"} clientName={d.client?.name||""} autoPositions={autoPositions} customPos={d.customPos||{}} invertSide={d.invertSide||false} devHeights={d.devHeights||{}} spaType={dSpaType} extras={d.extras||[]} desenho={dDesenho} flipH={dFlipH} flipV={dFlipV} ladoPrainha={dLadoPrainha} raloQuenteParede={!!d.raloQuenteParede} dn={d.sistemas?tubosDoPadrao(d.disps||DISPS_PADRAO,d.sistemas):{}}/>
            </div>
          </>}
        </div>;})()}
        <div data-pdf-section="footer" style={{background:navy,padding:"12px 28px",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap"}}><div><div style={{fontSize:"8.5px",fontWeight:"700",color:gold}}>Válido por 15 dias</div><div style={{fontSize:"7px",color:"rgba(255,255,255,.5)"}}>{CO.name}</div></div><div style={{textAlign:"right",fontSize:"7.5px",color:"rgba(255,255,255,.6)"}}><div>{CO.ph1} / {CO.ph2}</div><div>{CO.email} | {CO.insta}</div></div></div>
      </div>
    </div>
  );
};

// ═══ NOTE PANEL (definido fora do App para evitar remount a cada render) ═══
const NotePanel=({q,t,crmNoteType,setCrmNoteType,noteInputRef,newNote,setNewNote,addInteracao,crmNextContact,isNextContactOverdue,setNextContact,crmTags,setLeadTag,interacoes,conv})=>{
  const ti=TIPO_ICONS[crmNoteType]||TIPO_ICONS.nota;
  return <div style={{marginTop:"8px",borderTop:`1px solid ${t.cardBorder}`,paddingTop:"8px"}}>
    <div style={{display:"flex",gap:"3px",marginBottom:"8px",flexWrap:"wrap"}}>
      {Object.entries(TIPO_ICONS).map(([k,v])=><button key={k} title={v.label} onClick={()=>{setCrmNoteType(k);setTimeout(()=>noteInputRef.current?.focus(),30)}} style={{fontSize:"9px",padding:"3px 8px",borderRadius:"6px",border:`1.5px solid ${crmNoteType===k?v.color:t.cardBorder}`,background:crmNoteType===k?v.color+"22":"transparent",color:crmNoteType===k?v.color:t.textMuted,cursor:"pointer",fontWeight:"600",display:"flex",alignItems:"center",gap:"3px"}}>{v.icon} <span style={{fontSize:"8px"}}>{v.label}</span></button>)}
    </div>
    <div style={{display:"flex",gap:"4px",marginBottom:"8px"}}>
      <input
        ref={noteInputRef}
        value={newNote}
        onChange={e=>setNewNote(e.target.value)}
        placeholder={`Registrar ${ti.label}...`}
        autoFocus
        onKeyDown={e=>{if(e.key==="Enter"&&newNote.trim()){addInteracao(q.id,crmNoteType,newNote.trim());setNewNote("");setTimeout(()=>noteInputRef.current?.focus(),30)}}}
        style={{flex:1,padding:"7px 10px",border:`1.5px solid ${ti.color}`,borderRadius:"6px",fontSize:"10px",background:t.inputBg,color:t.text,outline:"none"}}
      />
      <button onClick={()=>{if(newNote.trim()){addInteracao(q.id,crmNoteType,newNote.trim());setNewNote("");setTimeout(()=>noteInputRef.current?.focus(),30)}}} style={{padding:"7px 12px",borderRadius:"6px",border:"none",background:ti.color,color:"#fff",fontSize:"10px",cursor:"pointer",fontWeight:"700"}}>+</button>
    </div>
    <div style={{display:"flex",alignItems:"center",gap:"6px",marginBottom:"8px",background:isNextContactOverdue(q.id)?"#fef2f2":t.sectionBg,padding:"6px 8px",borderRadius:"6px",border:`1px solid ${isNextContactOverdue(q.id)?"#fecaca":t.cardBorder}`}}>
      <span style={{fontSize:"9px",fontWeight:"700",color:isNextContactOverdue(q.id)?"#dc2626":t.textSec}}>📅 Próximo contato:</span>
      <input type="date" value={crmNextContact[q.id]||""} onChange={e=>setNextContact(q.id,e.target.value)} style={{fontSize:"9px",border:"none",background:"transparent",color:isNextContactOverdue(q.id)?"#dc2626":t.text,cursor:"pointer",flex:1}}/>
      {crmNextContact[q.id]&&<button title="Remover data" onClick={()=>setNextContact(q.id,"")} style={{fontSize:"9px",background:"none",border:"none",color:t.textMuted,cursor:"pointer"}}>✕</button>}
    </div>
    <div style={{display:"flex",gap:"3px",flexWrap:"wrap",marginBottom:"8px"}}>
      {TAGS_OPTS.map(tag=>{const active=(crmTags[q.id]||[]).includes(tag);return <button key={tag} title={active?"Remover tag":"Adicionar tag"} onClick={()=>setLeadTag(q.id,tag)} style={{fontSize:"8px",padding:"2px 8px",borderRadius:"10px",border:`1px solid ${active?blue:t.cardBorder}`,background:active?blue+"22":"transparent",color:active?blue:t.textMuted,cursor:"pointer",fontWeight:active?"700":"400"}}>{active?"✓ ":""}{tag}</button>})}
    </div>
    {/* Leitura da conversa por IA — sob demanda, cada clique custa */}
    <AnaliseConversa q={q} temConversa={Boolean(conv)} t={t}/>
    {/* Ficha do bot: os 18 campos que a conversa coletou e o CRM ignorava */}
    {conv?.leadData&&<div style={{borderTop:`1px solid ${t.cardBorder}`,paddingTop:"7px",marginBottom:"8px"}}><FichaLead leadData={conv.leadData} t={t} compacto/></div>}
    {/* Timeline unificada: interacoes do CRM + mensagens reais do WhatsApp */}
    <div style={{maxHeight:"260px",overflow:"auto"}}>
      <Timeline interacoes={interacoes[q.id]} conv={conv} t={t}/>
    </div>
  </div>;
};

// Como cada sistema é ligado. O padrão é bomba e ralos próprios (verde); dividir a
// bomba é opção do cliente (laranja). A conta mora em motor/sistemas.js.
const PainelSistemas=({disps,sistemas,setSistemas,area,dark,t})=>{
  const lista=painelSistemas(disps,sistemas,area);
  if(!lista.length)return null;
  const escolhe=(s,id)=>setSistemas(p=>({...p,[s]:id,ralos:id==="propria"?{...p.ralos,[s]:p.ralos[s]||2}:p.ralos}));
  return <div style={{marginBottom:"10px",background:t.sectionBg,border:"1px solid "+t.cardBorder,borderRadius:"6px",padding:"8px 10px"}}>
    <div style={{fontSize:"10px",fontWeight:"700",color:t.text,marginBottom:"5px"}}>Bombas e ralos de cada sistema</div>
    {lista.map(s=><div key={s.id} style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:"5px 10px",padding:"6px 0",borderTop:"1px solid "+t.cardBorder}}>
      <span style={{fontSize:"10px",fontWeight:"700",color:t.text,minWidth:"140px"}}>{s.titulo}</span>
      <div style={{display:"flex",borderRadius:"5px",overflow:"hidden",border:"1.5px solid "+t.cardBorder}}>
        {s.opcoes.map(([id,lb])=><button key={id} onClick={()=>escolhe(s.id,id)} aria-pressed={s.modo===id} style={{padding:"4px 10px",fontSize:"9.5px",fontWeight:"700",border:"none",cursor:"pointer",background:s.modo===id?(id==="propria"?"#15803d":"#b45309"):"transparent",color:s.modo===id?"#fff":t.textSec}}>{lb}</button>)}
      </div>
      <span style={{fontSize:"9.5px",lineHeight:1.4,color:s.fora?(dark?"#fbbf24":"#b45309"):t.textMuted,flex:"1 1 220px"}}>{s.texto}</span>
    </div>)}
  </div>;
};

// ═══ MAIN ═══
export default function App(){
  const [view,setView]=useState("editor");
  const [dark,setDark]=useState(true);
  const t=themes[dark?"dark":"light"];
  const [tab,setTab]=useState("cliente");
  const [sidebarOpen,setSidebarOpen]=useState(false);
  const [editingId,setEditingId]=useState(null);
  const [svcType,setST2]=useState("construcao");
  const [propNum,setPN]=useState(()=>{const d=new Date();return String(d.getMonth()+1).padStart(2,"0")+"/"+d.getFullYear()});
  const [poolFmt,setPF]=useState("Retangular");
  const [vinilT,setVT]=useState(VINIL_PADRAO);
  const [stamp,setSt]=useState("");
  const [execDays,setED]=useState("60 a 90");
  const [gM,setGM]=useState(0);
  const [client,setCl]=useState({name:"",phone:"",address:"",city:"",cpf:"",rg:"",email:"",birthday:""});
  const uc=f=>v=>setCl(p=>({...p,[f]:v}));
  const [pool,setPool]=useState({length:"10.00",width:"4.00",depth:"1.40",depthMin:"",depthMax:"",chanfro:"1.00",prainhaComp:"",prainhaProf:"",bancoOn:false,bancoLarg:"",bancoProf:"",bancoLado:"cima",triA:"",triB:"",triC:"",diametro:""});
  const [fieldErrors,setFieldErrors]=useState({});
  // Vírgula vira ponto na entrada — "3,5" era lido como 3 pelo parseFloat e errava área/preço
  const up=f=>v=>{const nv=String(v).replace(",",".");setPool(p=>({...p,[f]:nv}));if(parseFloat(nv)>0)setFieldErrors(e=>({...e,[f]:false}));};

  // DISPOSITIVOS HIDRAULICOS
  const [disps,setDisps]=useState(DISPS_OBRA);
  // Como cada sistema é ligado (motor/sistemas.js). null = revestimento, reforma ou
  // construção salva antes de 07/12/2026: nesses a planta não mexe nos custos.
  const [sistemas,setSistemas]=useState(SIS_PADRAO);
  const [devHeights,setDevHeights]=useState({retorno:"",hidro:"",drenoQuente:"",retornoQuente:""});
  // Ralo de fundo de água quente: no chão ou embutido na parede (nos dois casos a 30 cm do fundo)
  const [raloQuenteParede,setRaloQuenteParede]=useState(false);
  const [invertSide,setInvertSide]=useState(false);
  // Virar a piscina de lado: a casa de máquinas é fixa no terreno, quem gira é a piscina
  const [flipH,setFlipH]=useState(false); // esquerda ↔ direita
  const [flipV,setFlipV]=useState(false); // frente ↔ fundo
  const [includePlanta,setIncludePlanta]=useState(true);
  const [includeIso,setIncludeIso]=useState(true);
  const [materialPdf,setMaterialPdf]=useState(null); // null = conforme o tipo de serviço
  const [isoView,setIsoView]=useState(false);
  // manta armada: aproveitar a tira que sobra da última faixa é decisão de quem
  // projeta, não automatismo — por isso nasce desligado (ver motor/manta.js)
  const [mantaAproveita,setMantaAproveita]=useState(false);
  const [desenho,setDesenho]=useState(null); // forma livre {vertices,formas} — null = paramétrico clássico
  const [showFormaEd,setShowFormaEd]=useState(false);
  const [show3D,setShow3D]=useState(false);
  const isoRef=useRef(null);
  const downloadISO=(asPng=false)=>{
    const svg=isoRef.current;if(!svg)return;
    const fname=`planta-isometrica-${(client.name||'piscina').replace(/\s+/g,'-').toLowerCase()}`;
    const raw=new XMLSerializer().serializeToString(svg);
    const svgStr=raw.includes('xmlns=')?raw:raw.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');
    if(!asPng){const a=document.createElement('a');a.href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgStr);a.download=fname+'.svg';a.click();return;}
    const img=new Image();const canvas=document.createElement('canvas');
    canvas.width=1280;canvas.height=880;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,1280,880);
    const blob2=new Blob([svgStr],{type:'image/svg+xml;charset=utf-8'});
    const url2=URL.createObjectURL(blob2);
    img.onload=()=>{ctx.scale(2,2);ctx.drawImage(img,0,0);URL.revokeObjectURL(url2);canvas.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fname+'.png';document.body.appendChild(a);a.click();document.body.removeChild(a);},'image/png');};
    img.src=url2;
  };
  const [dispPos,setDispPos]=useState(null);
  const [dragging,setDragging]=useState(null);
  const [customPos,setCustomPos]=useState({});
  const [tubeOffsets,setTubeOffsets]=useState({});

  const autoPositions=(L,W,d,inv,fmt,opts={})=>{
    const {flipH=false,flipV=false,ladoPrainha=null,raloQuenteParede=false,spaBox=null}=opts;
    const pos={};const r=d.retorno||0;const refs=d.refletor||0;
    const isOval=fmt==="Oval"||fmt==="Feijão";
    // Giro do layout para a parede da prainha (ver ROT_PRAINHA). Sem prainha = 0 → layout de hoje.
    const rotP=ROT_PRAINHA[ladoPrainha]??0;
    const deitado=rotP===90||rotP===270;
    const eixoDr=deitado?W:L;   // dimensão real ao longo do eixo do ralo depois do giro
    const eixoSep=deitado?L:W;  // dimensão real ao longo da separação entre ralos
    // Para oval/feijão: calcula x na borda da elipse para um dado y
    const eX=(y,side)=>{const t=Math.max(-0.98,Math.min(0.98,(y-0.5)/0.5));const ins=Math.sqrt(1-t*t)*0.47;return side==="left"?0.5-ins:0.5+ins;};
    // Para oval/feijão: calcula y na borda da elipse para um dado x
    const eY=(x,side)=>{const t=Math.max(-0.98,Math.min(0.98,(x-0.5)/0.5));const ins=Math.sqrt(1-t*t)*0.47;return side==="top"?0.5-ins:0.5+ins;};
    // Retornos: lado esquerdo
    for(let i=0;i<r;i++){const y=(i+1)/(r+1);const side=inv?"right":"left";pos["ret_"+i]={x:isOval?eX(y,side):(inv?0.95:0.05),y,label:"R"+(i+1),type:"retorno"}}
    // Aspiracao: parede inferior meio
    for(let i=0;i<(d.aspiracao||0);i++){const x=0.5;pos["asp_"+i]={x,y:isOval?eY(x,"bottom"):0.95,label:"A"+(i+1),type:"aspiracao"}}
    // Drenos de fundo: dentro da piscina, centrados
    const drQty=d.dreno||0;
    if(drQty>0){const drX=inv?(0.5/(eixoDr||10)):eixoDr>0?(eixoDr-0.5)/eixoDr:0.9;const sepDr=1.5;const totalSep=(drQty-1)*sepDr;const startY=eixoSep>0?(eixoSep/2-totalSep/2)/eixoSep:0.5;for(let i=0;i<drQty;i++){const yPos=drQty===1?0.5:startY+(i*sepDr)/eixoSep;pos["drn_"+i]={x:isOval?Math.max(0.25,Math.min(0.75,drX)):drX,y:Math.max(0.15,Math.min(0.85,yPos)),label:"DF"+(i+1),type:"dreno",floor:true}}}
    // Skimmer: parede direita
    for(let i=0;i<(d.skimmer||0);i++){const y=(i+1)/((d.skimmer||1)+1);const side=inv?"left":"right";pos["skm_"+i]={x:isOval?eX(y,side):(inv?0.05:0.95),y,label:"SK"+(i+1),type:"skimmer"}}
    // Refletores: paredes superior e inferior
    for(let i=0;i<refs;i++){const x=(Math.floor(i/2)+1)/(Math.ceil(refs/2)+1);if(i%2===0){pos["ref_"+i]={x,y:isOval?eY(x,"top"):0.03,label:"L"+(i+1),type:"refletor"}}else{pos["ref_"+i]={x,y:isOval?eY(x,"bottom"):0.97,label:"L"+(i+1),type:"refletor"}}}
    // Nivelador: parede direita
    for(let i=0;i<(d.nivelador||0);i++){const y=0.15;const side=inv?"left":"right";pos["niv_"+i]={x:isOval?eX(y,side):(inv?0.05:0.95),y,label:"N"+(i+1),type:"nivelador"}}
    // Hidro: DENTRO do spa quando existe spa externo — é lá que a hidromassagem
    // fica de verdade. Sem spa, segue na mesma parede dos retornos, como sempre.
    const hQty=d.hidro||0;
    if(spaBox&&hQty>0)Object.assign(pos,bicosSpaNorm(spaBox,hQty));
    else for(let i=0;i<hQty;i++){const y=(i+1)/(hQty+1);const side=inv?"right":"left";pos["hid_"+i]={x:isOval?eX(y,side):(inv?0.95:0.05),y,label:"H"+(i+1),type:"hidro"}}
    // ── PARES DE RALO PRÓPRIOS NO PISO (curso 15.14) ─────────────────────────
    // Cada par a 1 m do anterior, com 1,50 m entre os dois ralos. O desvio de até
    // 35 cm é só para o tubo de um par não cair em cima do tubo do outro. Com spa
    // externo, o par da hidro fica no fundo do spa. Orçamento antigo não tem
    // `drenoHidro` e mantém o desenho que tinha.
    const padraoNovo=d.drenoHidro!==undefined,rhQ=d.drenoHidro||0,hidroNoSpa=!!spaBox&&hQty>0;
    const parNoPiso=(pre,rot,tipo,qtd,ordem,lado)=>{
      const ex=eixoDr||10,es=eixoSep||4,rec=0.5+ordem;
      const xP=Math.max(0.2,Math.min(0.8,(inv?rec:ex-rec)/ex)),ini=es/2+lado*Math.max(0,Math.min(0.35,es/2-1.25))-(qtd-1)*0.75;
      for(let i=0;i<qtd;i++)pos[pre+i]={x:isOval?Math.max(0.3,Math.min(0.7,xP)):xP,y:Math.max(0.12,Math.min(0.88,(ini+i*1.5)/es)),label:rot+(i+1),type:tipo,floor:true};
    };
    if(hidroNoSpa)Object.assign(pos,ralosSpaNorm(spaBox,rhQ,L,W));else parNoPiso("drh_","RH","drenoHidro",rhQ,1,1);
    // ── AQUECIMENTO ──────────────────────────────────────────────────────────
    // Ficam deliberadamente longe dos bicos frios: os frios ocupam a parede rasa
    // (retorno/hidro), a funda (skimmer/nivelador) e o meio de baixo (aspiração).
    // Sobra a parede de cima para o retorno quente e o terço fundo/baixo do chão
    // para o ralo quente — assim os dois circuitos não se cruzam no desenho.
    // Em vez de coordenada fixa, cada bico quente cai no ponto de MAIOR FOLGA da
    // parede — assim nunca encosta num LED, skimmer ou retorno, qualquer que seja
    // a quantidade dos sistemas frios.
    const ocupadosEm=faixa=>{const o=[0.02,0.98];Object.values(pos).forEach(q=>{if(!q.special&&!q.noSpa&&faixa(q))o.push(q.x)});return o};
    const maiorFolga=(ocupados,dimX)=>{
      let melhor=0.5,melhorD=-1;
      for(let c=0.10;c<=0.901;c+=0.01){
        let dmin=Infinity;
        for(const o of ocupados)dmin=Math.min(dmin,Math.abs(c-o)*dimX);
        if(dmin>melhorD){melhorD=dmin;melhor=c}
      }
      return Math.round(melhor*100)/100;
    };
    const dimX=deitado?W:L; // dimensão real do eixo x antes do giro
    // Cascata: na borda da parede longa de cima, na maior folga (curso 15.11: centralizada)
    const ocupCasc=ocupadosEm(q=>q.y<0.2);
    for(let i=0;i<(d.cascata||0);i++){const x=maiorFolga(ocupCasc,dimX);ocupCasc.push(x);pos["cas_"+i]={x,y:isOval?eY(x,"top"):0.03,label:"C"+(i+1),type:"cascata"}}
    // Retorno de água quente: parede longa de cima, na maior folga entre os bicos frios
    const rqQ=d.retornoQuente||0;
    const ocupCima=ocupadosEm(q=>q.y<0.2);
    for(let i=0;i<rqQ;i++){
      const x=maiorFolga(ocupCima,dimX);ocupCima.push(x);
      pos["rtq_"+i]={x,y:isOval?eY(x,"top"):0.03,label:"RQ"+(i+1),type:"retornoQuente"};
    }
    // Ralo de fundo de água quente: na parede longa de baixo, ou no chão recuado dela
    const dqQ=d.drenoQuente||0;
    const ocupBaixo=ocupadosEm(q=>q.y>0.8);
    if(padraoNovo&&!raloQuenteParede)parNoPiso("drq_","DQ","drenoQuente",dqQ,rhQ>0&&!hidroNoSpa?2:1,-1);
    else for(let i=0;i<dqQ;i++){
      const x=maiorFolga(ocupBaixo,dimX);ocupBaixo.push(x);
      pos["drq_"+i]=raloQuenteParede
        ?{x,y:isOval?eY(x,"bottom"):0.97,label:"DQ"+(i+1),type:"drenoQuente"}
        :{x:isOval?Math.max(0.25,Math.min(0.75,x)):x,y:0.78,label:"DQ"+(i+1),type:"drenoQuente",floor:true};
    }

    // Ralos da cascata: laterais, na parede longa de baixo, a 1,50 m um do outro
    // (curso 15.11 [03:53]), no trecho com mais folga dos outros bicos.
    const rcQ=d.drenoCascata||0;
    if(rcQ>0){
      const oc=ocupadosEm(q=>q.y>0.9),passo=rcQ>1?Math.min(1.5/(dimX||6),0.8/(rcQ-1)):0,meia=passo*(rcQ-1)/2;
      let c=0.5,folga=-1;
      for(let k=0.06+meia;k<=0.941-meia;k+=0.01){let m=Infinity;for(let i=0;i<rcQ;i++)for(const o of oc)m=Math.min(m,Math.abs(k-meia+i*passo-o));if(m>folga+1e-9){folga=m;c=k}}
      for(let i=0;i<rcQ;i++){const x=c-meia+i*passo;pos["drc_"+i]={x,y:isOval?eY(x,"bottom"):0.97,label:"RC"+(i+1),type:"drenoCascata"}}
    }

    // Giro do layout para a parede da prainha (retorno/hidro na praia, ralo de fundo na ponta funda)
    // Bico que mora no spa não gira com a prainha: o spa não gira junto.
    if(rotP)Object.keys(pos).forEach(k=>{if(!pos[k].noSpa)pos[k]=giraPos(pos[k],rotP)});
    // Espelho da piscina: os bicos viram junto com ela (a casa de máquinas NÃO — ela é fixa no terreno)
    if(flipH||flipV)Object.keys(pos).forEach(k=>{pos[k]={...pos[k],x:flipH?1-pos[k].x:pos[k].x,y:flipV?1-pos[k].y:pos[k].y}});
    // Casa de maquinas: fora da piscina
    pos["casa"]={x:1.12,y:0.5,label:"CM",type:"casa",special:true};
    // CONTORNO NAO RETANGULAR: as posicoes padrao nascem em fracao do retangulo
    // envolvente e, num triangulo, metade delas cai fora da agua. Encosta cada
    // peca de parede no contorno; quem arrastar depois continua mandando.
    return opts.contornoNorm?encostarNoContorno(pos,opts.contornoNorm):pos;
  };

  // SPA
  const [spa,setSpa]=useState({on:false,length:"2.00",width:"2.00",depth:"0.80",side:"top"});
  const uSpa=f=>v=>setSpa(p=>({...p,[f]:String(v).replace(",",".")}));
  const [spaType,setSpaType]=useState({redondo:false,quadrado:false,qComp:"2.00",qLarg:"2.00",qProf:"0.80",qCanto:"top-right",rDiam:"2.00",rProf:"0.80",rCanto:"top-left",rFormato:"redondo",rComp:"2.00",rLarg:"2.00"});
  const uSpaT=f=>v=>setSpaType(p=>({...p,[f]:typeof v==="string"?v.replace(",","."):v}));

  // WALLS irregular
  const [wMode,setWM]=useState("regular"); // "regular" | "irregular"
  const [walls,setWalls]=useState([{l:"10",h:"1.40"},{l:"4",h:"1.40"},{l:"10",h:"1.40"},{l:"4",h:"1.40"}]);
  const addWall=()=>setWalls(p=>[...p,{l:"",h:pool.depth||"1.40"}]);
  const rmWall=i=>setWalls(p=>p.filter((_,x)=>x!==i));
  const uWall=(i,f,v)=>setWalls(p=>p.map((w,x)=>x===i?{...w,[f]:String(v).replace(",",".")}:w));

  // EXTRAS (prainha, degrau, banco — cada peça = topo L×W + face L×H, H = borda até topo da peça)
  const [extras,setExtras]=useState([]);
  const addPeca=(tipo)=>{
    setExtras(p=>[...p,{id:Date.now()+Math.random(),desc:tipo,l:"",w:"",h:"",mode:"peca"}]);
  };
  const rmExtra=id=>setExtras(p=>p.filter(e=>e.id!==id));
  const uExtra=(id,f,v)=>setExtras(p=>p.map(e=>e.id===id?{...e,[f]:v}:e));

  const [items,setItems]=useState(()=>mkItems("construcao"));
  const [guar,setG]=useState(()=>mkG("construcao"));
  const [ci,setCI]=useState(()=>mkCI("construcao"));
  const [newCI,setNCI]=useState("");
  const [pay,setPay]=useState(()=>({...IPAY,...parcDe("construcao")}));
  const [mo,setMO]=useState("");
  const [totOv,setTO]=useState("");
  // Preço que mudou desde que o orçamento foi salvo ({id,salvo,agora}). Só
  // avisa — quem decide se mantém o valor antigo é o Marcos (motor/orcamento.js).
  const [avisoPreco,setAvisoPreco]=useState(null);
  const [hist,setHist]=useState(()=>{try{const s=localStorage.getItem("vv_hist");return s?JSON.parse(s):[];}catch{return[]}});
  const [histLoaded,setHL]=useState(false);
  const [user,setUser]=useState(null);
  const [authLoading,setAL]=useState(true);
  const [fbReady,setFBR]=useState(false);
  const [loginEmail,setLE]=useState("");
  const [loginPass,setLP]=useState("");
  const [loginErr,setLErr]=useState("");
  const [loginMode,setLM]=useState("login");

  // Init Firebase on mount — timeout global de 8s para não travar no iOS
  useEffect(()=>{
    const timeout=setTimeout(()=>setAL(false),8000);
    initFB().then(async ok=>{
      setFBR(ok);
      if(ok&&fb.auth){
        try{ await fbFns.getRedirectResult(fb.auth); }catch(e){ console.log("redirect:",e.code||e.message); }
        fbFns.onAuthStateChanged(fb.auth,(u)=>{
          setUser(u);setAL(false);clearTimeout(timeout);
          // Passa o ID token do usuario logado para a camada de envio, que o
          // manda ao bot no Authorization. Sem usuario, devolve null e o bot
          // recusa — nenhuma credencial fica embutida no bundle.
          registrarTokenProvider(u ? () => u.getIdToken() : () => null);
        });
      } else {
        setAL(false);clearTimeout(timeout);
      }
    }).catch(()=>{setAL(false);clearTimeout(timeout)});
  },[]);

  // Ref com o hist mais recente — evita closure velho dentro do onSnapshot
  const histRef=useRef(hist);
  useEffect(()=>{histRef.current=hist},[hist]);

  // Firestore sync when user logs in
  useEffect(()=>{
    if(!user||!fbReady||!fb.db||user.uid==="local")return;
    try{
      const colRef=fbFns.collection(fb.db,"users",user.uid,"orcamentos");
      const unsub=fbFns.onSnapshot(colRef,(snap)=>{
        const cloudData=snap.docs.map(d=>({id:d.id,...d.data()}));
        const cloudIds=new Set(cloudData.map(c=>String(c.id)));
        // Tudo que já chegou na nuvem sai da fila de pendências
        cloudData.forEach(c=>clearPending(c.id));
        const local=histRef.current&&histRef.current.length?histRef.current:(()=>{try{const s=localStorage.getItem("vv_hist");return s?JSON.parse(s):[];}catch{return[]}})();
        if(cloudData.length===0&&local.length>0){
          // Nuvem vazia — migra os dados do aparelho (primeiro login neste dispositivo)
          local.forEach(item=>saveFS(item));
          setHist(local);setHL(true);
          return;
        }
        // Reaplica exclusões que ficaram na fila (feitas antes do Firebase conectar)
        const pendDel=getPendingDel();
        pendDel.forEach(id=>{if(cloudIds.has(id))delFS(id);else clearPendingDel(id);});
        // MERGE em vez de substituir: orçamentos salvos sem conexão (pendentes)
        // são preservados e reenviados — antes eram apagados pelo sync da nuvem
        const pending=getPending();
        const localOnly=local.filter(h=>!cloudIds.has(String(h.id))&&pending.has(String(h.id)));
        localOnly.forEach(item=>saveFS(item));
        const merged=[...localOnly,...cloudData.filter(c=>!pendDel.has(String(c.id)))].sort((a,b)=>(Number(b.id)||0)-(Number(a.id)||0));
        setHist(merged);setHL(true);
        try{localStorage.setItem("vv_hist",JSON.stringify(merged))}catch{}
      });
      return ()=>unsub();
    }catch(e){console.error("Firestore sync error:",e)}
  },[user,fbReady]);

  // Save helpers
  const saveFS=async(item)=>{
    addPending(item.id); // entra na fila até a nuvem confirmar
    if(!fbReady||!fb.db||!user||user.uid==="local")return false;
    try{
      await fbFns.setDoc(fbFns.doc(fb.db,"users",user.uid,"orcamentos",String(item.id)),JSON.parse(JSON.stringify(item)));
      clearPending(item.id);
      return true;
    }catch(e){console.error("saveFS:",e);return false;}
  };
  const delFS=async(id)=>{
    clearPending(id); // excluído não volta pra fila de reenvio
    if(!fbReady||!fb.db||!user||user.uid==="local"){addPendingDel(id);return;}
    try{
      await fbFns.deleteDoc(fbFns.doc(fb.db,"users",user.uid,"orcamentos",String(id)));
      clearPendingDel(id);
    }catch(e){console.error("delFS:",e);addPendingDel(id);}
  };
  const saveLS=(h)=>{try{localStorage.setItem("vv_hist",JSON.stringify(h))}catch{}};

  // Auth handlers
  const doLogin=async()=>{if(!fbReady||!fb.auth){setLErr("⚠️ Sem conexão com o servidor. Verifique sua internet e tente novamente.");return;}setLErr("");try{await fbFns.signInWithEmailAndPassword(fb.auth,loginEmail,loginPass)}catch(e){setLErr(["auth/invalid-credential","auth/user-not-found","auth/wrong-password"].includes(e.code)?"Email ou senha incorretos":"Erro ao entrar. Tente novamente.")}};
  const doRegister=async()=>{if(!fbReady||!fb.auth)return;setLErr("");try{await fbFns.createUserWithEmailAndPassword(fb.auth,loginEmail,loginPass)}catch(e){setLErr(e.code==="auth/email-already-in-use"?"Email já cadastrado":e.code==="auth/weak-password"?"Senha fraca (mín. 6 caracteres)":"Erro: "+e.message)}};
  const doGoogle=async()=>{
    if(!fbReady||!fb.auth||!fb.GoogleProvider){setLErr("⚠️ Sem conexão com o servidor. Verifique sua internet e tente novamente.");return;}
    setLErr("");
    const provider=new fb.GoogleProvider();
    try{
      await fbFns.signInWithPopup(fb.auth,provider);
    }catch(e){
      console.error("Google login error:",e.code,e.message);
      if(e.code==="auth/popup-closed-by-user")return;
      setLErr("Erro Google ("+e.code+"): "+e.message);
    }
  };
  const doLogout=()=>{
    ["vv_hist","vv_receber","vv_pagar","vv_fixas","vv_stk","vv_stklog","vv_fornec","vv_interacoes","vv_crmmeta","vv_pending","vv_pending_del","vv_cfg_dirty","vv_rascunho"].forEach(k=>localStorage.removeItem(k));
    if(fbReady&&fb.auth)fbFns.signOut(fb.auth);else setUser(null);
  };

  const exportarDados=()=>{
    const dados={hist,fornecedores,interacoes,crmNextContact,crmTags,stk,stkLog,exportadoEm:new Date().toISOString(),exportadoDe:user?.email};
    const blob=new Blob([JSON.stringify(dados,null,2)],{type:"application/json"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download=`vinil-vale-backup-${new Date().toISOString().slice(0,10)}.json`;a.click();
  };

  const importarDados=async(e)=>{
    const file=e.target.files?.[0];if(!file)return;
    try{
      const txt=await file.text();
      const d=JSON.parse(txt);
      if(d.hist?.length){
        setHist(d.hist);saveLS(d.hist);
        if(fbReady&&fb.db&&user&&user.uid!=="local")d.hist.forEach(o=>saveFS(o));
      }
      if(d.fornecedores?.length)saveFornec(d.fornecedores);
      if(d.interacoes&&Object.keys(d.interacoes).length)saveInteracoes(d.interacoes);
      if(d.crmNextContact||d.crmTags)saveCrmMeta(d.crmNextContact||{},d.crmTags||{});
      if(d.stk)saveStk(d.stk,d.stkLog||[]);
      alert("✅ Dados importados com sucesso!");
    }catch(err){alert("Erro ao importar: "+err.message);}
    e.target.value="";
  };
  const [fbMsg,setFbMsg]=useState("");
  // Contador do indicador de sincronização (fila vv_pending + vv_pending_del)
  const [pendCount,setPendCount]=useState(0);
  useEffect(()=>{
    const upd=()=>setPendCount(getPending().size+getPendingDel().size);
    upd();
    const iv=setInterval(upd,4000);
    return ()=>clearInterval(iv);
  },[]);
  // ═══ ESTOQUE ═══
  const [stk,setStk]=useState(()=>{
    const init={};CAT.forEach(p=>{init[p.id]={qty:0,minQty:2,lastCost:p.p}});return init;
  });
  const [stkLog,setStkLog]=useState([]);
  const [stkFilter,setStkF]=useState("");
  const [stkCat,setStkCat]=useState("todos");
  const stkOrderRef=React.useRef([]);
  const [stkTab,setStkTab]=useState("dashboard");
  const [entItems,setEntItems]=useState([{catId:"",qty:"",cost:""}]);
  const [fornecedores,setFornec]=useState([]);
  const [interacoes,setInteracoes]=useState({});
  // Flags de "dados da nuvem carregados" — a automação de resgate só pode rodar
  // depois disso, senão tagueia tudo errado com base em dados vazios
  const [interacoesLoaded,setInteracoesLoaded]=useState(false);
  const [crmMetaLoaded,setCrmMetaLoaded]=useState(false);
  const [crmDetail,setCrmDetail]=useState(null);
  const [crmChatPhone,setCrmChatPhone]=useState(null);
  const [showManualOrc,setShowManualOrc]=useState(false);
  const [histTab,setHistTab]=useState("construcao");
  const [histSearch,setHistSearch]=useState("");
  const [manualForm,setManualForm]=useState({nome:"",cidade:"",tel:"",tipo:"vinil",ps:"",valor:"",data:new Date().toLocaleDateString("pt-BR"),status:"lead"});
  const [newNote,setNewNote]=useState("");
  const [crmView,setCrmView]=useState("pipeline");
  const [rescueModal,setRescueModal]=useState(null);
  const [lostReasonModal,setLostReasonModal]=useState(null);
  const [syncingContacts,setSyncingContacts]=useState(false);
  const [syncMsg,setSyncMsg]=useState("");
  const [waConvs,setWaConvs]=useState([]);
  const [waChat,setWaChat]=useState(null);
  const [waChatData,setWaChatData]=useState(null);
  const [waMsg,setWaMsg]=useState("");
  const [waSending,setWaSending]=useState(false);
  const [waSearch,setWaSearch]=useState("");
  const [waFilter,setWaFilter]=useState("all");
  const [waShowEmoji,setWaShowEmoji]=useState(false);
  const [waReply,setWaReply]=useState(null);
  const [waInfoPanel,setWaInfoPanel]=useState(false);
  const [waChatSearch,setWaChatSearch]=useState("");
  const [waChatSearchOpen,setWaChatSearchOpen]=useState(false);
  const [waCtxMenu,setWaCtxMenu]=useState(null);
  const [waConvCtx,setWaConvCtx]=useState(null);
  const [waPinned,setWaPinned]=useState(()=>{try{return JSON.parse(localStorage.getItem("vv_wa_pinned")||"[]")}catch{return[]}});
  const [waArchived,setWaArchived]=useState(()=>{try{return JSON.parse(localStorage.getItem("vv_wa_archived")||"[]")}catch{return[]}});
  const [waShowArchived,setWaShowArchived]=useState(false);
  const [waUnread,setWaUnread]=useState(()=>{try{return JSON.parse(localStorage.getItem("vv_wa_unread")||"[]")}catch{return[]}});
  const [waStarred,setWaStarred]=useState(()=>{try{return JSON.parse(localStorage.getItem("vv_wa_starred")||"{}");} catch{return{}}});
  const [waNotifSound]=useState(()=>{try{return new Audio("data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA/+M4wAAAAAAAAAAAAEluZm8AAAAPAAAAAwAAAbAAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dX/////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/jOMAAAb4AUBSAAACYQAoCtAAAATDAFBt////MADQAAAANIAAAAAQMAAAABAAAAAAAAAAAAAAAAAAAA");} catch{return null}});
  const [waDragOver,setWaDragOver]=useState(false);
  const [waFilePreview,setWaFilePreview]=useState(null);
  const [waFileCaption,setWaFileCaption]=useState("");
  const [waSendingFile,setWaSendingFile]=useState(false);
  const waChatRef=useRef(null);
  const waMsgAreaRef=useRef(null);
  const waFileInputRef=useRef(null);

  // Processa arquivo para envio (drag-drop ou input)
  const waProcessFile=(file)=>{
    if(!file||file.size>16*1024*1024){alert("Arquivo muito grande! Máximo 16MB.");return}
    const reader=new FileReader();
    reader.onload=(e)=>{
      const base64=e.target.result.split(",")[1];
      const isImage=file.type.startsWith("image/");
      setWaFilePreview({name:file.name,type:file.type,size:file.size,base64,previewUrl:isImage?e.target.result:null});
      setWaFileCaption("");
    };
    reader.readAsDataURL(file);
  };

  // Envia arquivo pela camada única. Sem canal online não há fallback possível
  // (wa.me não anexa arquivo), então avisamos em vez de fingir que enviou.
  const waSendFile=async()=>{
    if(!waFilePreview||!waChat||waSendingFile)return;
    setWaSendingFile(true);
    const conv=waConvs.find(c=>c.phone===waChat);
    const r=await sendWAFile({phone:waChat,base64:waFilePreview.base64,mimetype:waFilePreview.type,fileName:waFilePreview.name,caption:waFileCaption,conv});
    if(r.ok){
      setWaFilePreview(null);setWaFileCaption("");
    }else{
      setFbMsg("⚠️ "+(r.erro||"Não foi possível enviar o arquivo"));setTimeout(()=>setFbMsg(""),5000);
    }
    setWaSendingFile(false);
  };

  // Salva pinned/archived/unread/starred no localStorage
  useEffect(()=>{localStorage.setItem("vv_wa_pinned",JSON.stringify(waPinned))},[waPinned]);
  useEffect(()=>{localStorage.setItem("vv_wa_archived",JSON.stringify(waArchived))},[waArchived]);
  useEffect(()=>{localStorage.setItem("vv_wa_unread",JSON.stringify(waUnread))},[waUnread]);
  useEffect(()=>{localStorage.setItem("vv_wa_starred",JSON.stringify(waStarred))},[waStarred]);

  // Notificação sonora de nova mensagem
  const waLastCountRef=useRef(0);
  useEffect(()=>{
    const total=waConvs.reduce((a,c)=>(c.history?.length||0)+a,0);
    if(waLastCountRef.current>0&&total>waLastCountRef.current&&waNotifSound){try{waNotifSound.play().catch(()=>{})}catch{}}
    waLastCountRef.current=total;
  },[waConvs]);
  const [crmSearch,setCrmSearch]=useState("");
  const [crmSvcF,setCrmSvcF]=useState("todos");
  const [crmShowLost,setCrmShowLost]=useState(false);
  const [crmNextContact,setCrmNextContact]=useState({});
  const [crmTags,setCrmTags]=useState({});
  const [crmNoteType,setCrmNoteType]=useState("nota");
  // Padrão "mov" (última movimentação): o pedido é achar na hora quem acabou de
  // ser atendido. "data" (cadastro) continua disponível no seletor.
  const [crmSort,setCrmSort]=useState("mov");
  const [crmPipeSort,setCrmPipeSort]=useState("mov");
  // Telefone cujo botao de pausa esta em voo (trava o clique duplo).
  const [pausandoFup,setPausandoFup]=useState(null);
  const crmNoteInputRef=useRef(null);
  // Vínculo manual lead↔conversa: { [quoteId]: phone }. Tem precedência sobre o
  // crmQuoteId do bot e sobre o telefone — é decisão humana.
  const [crmVinculos,setCrmVinculos]=useState({});
  // Classificação automática de etapa (services/etapaAuto.js).
  // `crmEtapaAuto` começa DESLIGADO de propósito: a primeira passada mexe na
  // base inteira de uma vez, e isso precisa ser visto acontecer antes de virar
  // rotina. `crmEtapaIgnorar` guarda { [qId]: etapa } — o lead que o Marcos
  // mandou não mexer, para a sugestão não voltar toda vez que a tela abre.
  const [crmEtapaAuto,setCrmEtapaAuto]=useState(false);
  const [crmEtapaIgnorar,setCrmEtapaIgnorar]=useState({});
  // Kanban: lead sendo arrastado e coluna sob o cursor
  const [dragLead,setDragLead]=useState(null);
  const [dragOverStage,setDragOverStage]=useState(null);
  const [respostasRapidas,setRespostasRapidas]=useState([]);
  const [mostrarRespostas,setMostrarRespostas]=useState(false);
  const [canalOficial,setCanalOficial]=useState(false);
  const [notifPerm,setNotifPerm]=useState(()=>permissaoNotificacao());

  // Notificações: avisa quando um cliente novo entra na fila do SLA.
  // Guarda quem já foi avisado para não repetir o alarme a cada verificação.
  const avisadosSLA=useRef(new Set());
  useEffect(()=>{
    if(!suportaNotificacao()||permissaoNotificacao()!=="granted")return;
    const fila=conversasSemResposta(waConvs);
    avisadosSLA.current=notificarSLA(fila,avisadosSLA.current);
  },[waConvs]);

  // Estado do canal para a interface (a decisão de envio é do services/wa.js)
  useEffect(()=>{
    let vivo=true;
    const checar=async()=>{const s=await getChannelStatus();if(vivo)setCanalOficial(s.canal===CANAL.OFICIAL)};
    checar();const id=setInterval(checar,60000);
    return ()=>{vivo=false;clearInterval(id)};
  },[]);

  // FINANCEIRO

  useEffect(()=>{
    if(!user||!fbReady||!fb.db||user.uid==="local")return;
    try{
      const iRef=fbFns.doc(fb.db,"users",user.uid,"config","interacoes");
      const unsub=fbFns.onSnapshot(iRef,(snap)=>{
        if(snap.exists()&&snap.data().data)setInteracoes(snap.data().data);
        setInteracoesLoaded(true);
      });
      return ()=>unsub();
    }catch{}
  },[user,fbReady]);

  // Grava TODAS as interações (usado só no import de backup)
  const saveInteracoes=async(data)=>{
    setInteracoes(data);
    if(fbReady&&fb.db&&user&&user.uid!=="local"){
      try{await fbFns.setDoc(fbFns.doc(fb.db,"users",user.uid,"config","interacoes"),{data})}catch{}
    }
  };

  // Grava só a lista de UM lead com merge — dois aparelhos abertos não
  // sobrescrevem mais as interações um do outro (antes era last-write-wins)
  const saveInteracaoLead=async(qId,list)=>{
    setInteracoes(prev=>({...prev,[qId]:list}));
    if(fbReady&&fb.db&&user&&user.uid!=="local"){
      try{await fbFns.setDoc(fbFns.doc(fb.db,"users",user.uid,"config","interacoes"),{data:{[String(qId)]:list}},{merge:true})}catch{}
    }
  };

  useEffect(()=>{
    if(!user||!fbReady||!fb.db||user.uid==="local")return;
    try{
      const ref=fbFns.doc(fb.db,"users",user.uid,"config","crmMeta");
      const unsub=fbFns.onSnapshot(ref,(snap)=>{
        if(snap.exists()){const d=snap.data();if(d.nextContact)setCrmNextContact(d.nextContact);if(d.tags)setCrmTags(d.tags);if(d.vinculos)setCrmVinculos(d.vinculos);if(typeof d.etapaAuto==="boolean")setCrmEtapaAuto(d.etapaAuto);if(d.etapaIgnorar)setCrmEtapaIgnorar(d.etapaIgnorar);}
        setCrmMetaLoaded(true);
      });
      return ()=>unsub();
    }catch{}
  },[user,fbReady]);

  // Grava crmMeta INTEIRO (usado só no import de backup)
  const saveCrmMeta=(nc,tags)=>{
    setCrmNextContact(nc);setCrmTags(tags);
    if(fbReady&&fb.db&&user&&user.uid!=="local"){
      try{fbFns.setDoc(fbFns.doc(fb.db,"users",user.uid,"config","crmMeta"),{nextContact:nc,tags})}catch{}
    }
  };

  // Grava só as chaves alteradas com merge — mesmo racional do saveInteracaoLead
  const patchCrmMeta=(patch)=>{
    if(patch.nextContact)setCrmNextContact(prev=>({...prev,...patch.nextContact}));
    if(patch.tags)setCrmTags(prev=>({...prev,...patch.tags}));
    if(patch.vinculos)setCrmVinculos(prev=>({...prev,...patch.vinculos}));
    if(typeof patch.etapaAuto==="boolean")setCrmEtapaAuto(patch.etapaAuto);
    if(patch.etapaIgnorar)setCrmEtapaIgnorar(prev=>({...prev,...patch.etapaIgnorar}));
    if(fbReady&&fb.db&&user&&user.uid!=="local"){
      try{fbFns.setDoc(fbFns.doc(fb.db,"users",user.uid,"config","crmMeta"),patch,{merge:true})}catch{}
    }
  };

  // Liga uma conversa do WhatsApp a um orçamento (ou desfaz, com phone=null)
  const vincularConversa=(quoteId,phone)=>{
    patchCrmMeta({vinculos:{[String(quoteId)]:phone}});
    setFbMsg(phone?"🔗 Conversa vinculada ao orçamento":"🔗 Vínculo removido");
    setTimeout(()=>setFbMsg(""),2500);
  };

  // Respostas rápidas do WhatsApp (users/{uid}/config/respostasRapidas)
  useEffect(()=>{
    if(!user||!fbReady||!fb.db||user.uid==="local")return;
    try{
      const ref=fbFns.doc(fb.db,"users",user.uid,"config","respostasRapidas");
      const unsub=fbFns.onSnapshot(ref,(snap)=>{
        if(snap.exists()&&Array.isArray(snap.data().lista))setRespostasRapidas(snap.data().lista);
      });
      return ()=>unsub();
    }catch{}
  },[user,fbReady]);

  const addInteracao=(qId,tipo,texto)=>{
    const list=[{tipo,texto,data:new Date().toLocaleDateString("pt-BR"),hora:new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),ts:Date.now()},...(interacoes[qId]||[])];
    saveInteracaoLead(qId,list);
  };

  const getLastContact=(qId)=>{
    const list=interacoes[qId]||[];
    if(list.length===0)return null;
    return list[0];
  };

  // Dias sem contato = mais recente entre: interação manual, última atividade
  // na conversa real do WhatsApp (cruzada pelo telefone) e criação do orçamento.
  // Antes retornava 999 para lead sem interação — todo lead novo nascia "gelado".
  const getDaysSince=(qId)=>{
    const refs=[];
    const last=getLastContact(qId);
    if(last){
      if(last.ts)refs.push(last.ts);
      else if(last.data){const p=last.data.split("/");const d=new Date(p[2],p[1]-1,p[0]);if(!isNaN(d))refs.push(d.getTime());}
    }
    // Conversa do lead pelo vínculo forte (manual → crmQuoteId → telefone).
    // Antes cruzava só por telefone, o que errava com cliente que trocou de
    // número ou que tem mais de um orçamento no mesmo telefone.
    const q=histRef.current.find(h=>String(h.id)===String(qId));
    const conv=conversaDoLead(q,waConvs,crmVinculos);
    if(conv){
      const la=conv.lastActivity;
      const ms=la?.toMillis?la.toMillis():(typeof la==="number"?la:(la?new Date(la).getTime():0));
      if(ms>0)refs.push(ms);
    }
    const created=Number(qId);
    if(created>1e12)refs.push(created); // id é timestamp de criação
    if(refs.length===0)return 999;
    return Math.max(0,Math.floor((Date.now()-Math.max(...refs))/(1000*60*60*24)));
  };

  // Quando esse lead se mexeu pela última vez (em ms).
  //
  // POR QUE EXISTE
  // O CRM ordenava a lista por `id`, que é a data em que o orçamento foi
  // CRIADO, e nunca muda. Quem virou lead em maio e recebeu o orçamento hoje
  // continuava enterrado no fim de uma lista de centenas — justo a pessoa em
  // quem se acabou de mexer. Aqui "movimentação" é o mais recente entre tudo
  // que representa ação real: entrega do orçamento, troca de etapa, anotação
  // ou interação registrada, mensagem na conversa do WhatsApp e, como piso, a
  // criação. Assim o último atendido fica sempre no topo.
  const ultimaMov=(q)=>{
    if(!q)return 0;
    const refs=[q.lastMoveAt,q.sentAt,q.stageSince].filter(v=>Number(v)>0).map(Number);
    const last=getLastContact(q.id);
    if(last?.ts)refs.push(Number(last.ts));
    const conv=conversaDoLead(q,waConvs,crmVinculos);
    if(conv){
      const la=conv.lastActivity;
      const ms=la?.toMillis?la.toMillis():(typeof la==="number"?la:(la?new Date(la).getTime():0));
      if(ms>0)refs.push(ms);
    }
    const created=Number(q.id);
    if(created>1e12)refs.push(created);
    return refs.length?Math.max(...refs):0;
  };

  // WhatsApp: carrega conversas em tempo real (só depois do login — as rules exigem auth)
  useEffect(()=>{
    if(!fbReady||!fb.db||!user||user.uid==="local")return;
    const ref=fbFns.collection(fb.db,"whatsapp_conversations");
    const q=fbFns.query(ref,fbFns.orderBy("lastActivity","desc"),fbFns.limit(50));
    const unsub=fbFns.onSnapshot(q,(snap)=>{
      const convs=[];
      // normalizarConversa: o histórico é gravado pelo bot e já veio com
      // content que não era texto — uma mensagem assim dava tela branca na aba.
      snap.forEach(doc=>{const d=doc.data();convs.push({phone:doc.id,...normalizarConversa(d)});});
      setWaConvs(convs);
    },(err)=>console.warn("whatsapp_conversations:",err.code||err.message));
    return ()=>unsub();
  },[fbReady,user]);

  // Rascunhos de orcamento que o bot deixou prontos (colecao rascunhos_bot).
  // Nao sao orcamentos: nao entram no funil nem em metrica ate serem salvos.
  const [rascunhosBot,setRascunhosBot]=useState([]);
  const [rascunhoAtivo,setRascunhoAtivo]=useState(null); // qual foi aberto no editor
  useEffect(()=>{
    if(!fbReady||!fb.db||!user||user.uid==="local")return;
    const ref=fbFns.collection(fb.db,"rascunhos_bot");
    const unsub=fbFns.onSnapshot(ref,(snap)=>{
      const rs=[];snap.forEach(doc=>rs.push({id:doc.id,...doc.data()}));
      setRascunhosBot(rs);
    },(err)=>console.warn("rascunhos_bot:",err.code||err.message));
    return ()=>unsub();
  },[fbReady,user]);

  // AGENDA DE SERVICO — visita, instalacao, entrega, manutencao.
  //
  // Mora em users/{uid}/agendamentos: e dado do dono, e as regras de
  // users/{uid}/** ja cobrem, entao nao precisou publicar rule nova.
  //
  // Marcacao a mao de proposito: nada aqui sugere horario nem fala com o
  // cliente. O volume hoje e baixo e quem escolhe o dia e o Marcos.
  const [agendamentos,setAgendamentos]=useState([]);
  useEffect(()=>{
    if(!fbReady||!fb.db||!user||user.uid==="local")return;
    const ref=fbFns.collection(fb.db,"users",user.uid,"agendamentos");
    const unsub=fbFns.onSnapshot(ref,(snap)=>{
      const l=[];snap.forEach(d=>l.push({id:d.id,...d.data()}));
      setAgendamentos(l);
    },(err)=>console.warn("agendamentos:",err.code||err.message));
    return ()=>unsub();
  },[fbReady,user]);

  const salvarAgendamento=async(ag)=>{
    if(!fbReady||!fb.db||!user||user.uid==="local"){setFbMsg("Entre na conta para agendar");setTimeout(()=>setFbMsg(""),2500);return}
    try{
      await fbFns.setDoc(fbFns.doc(fb.db,"users",user.uid,"agendamentos",String(ag.id)),JSON.parse(JSON.stringify(ag)),{merge:true});
    }catch(e){console.warn("salvar agendamento:",e.message);setFbMsg("Não consegui salvar o agendamento");setTimeout(()=>setFbMsg(""),3000)}
  };

  const novoAgendamento=(form)=>{
    const lead=hist.find(q=>String(q.id)===String(form.quoteId));
    const ag={
      id:Date.now(),
      quoteId:String(form.quoteId),
      cliente:lead?.cN||lead?.data?.client?.name||"",
      telefone:lead?.data?.client?.phone||"",
      cidade:lead?.data?.client?.city||lead?.cC||"",
      tipo:form.tipo,data:form.data,periodo:form.periodo,obs:form.obs||"",
      status:"agendado",criadoEm:new Date().toISOString(),
    };
    setAgendamentos(p=>[...p,ag]);
    salvarAgendamento(ag);
    // Deixa rastro na timeline do lead: quem abrir o card ve que existe visita
    // marcada sem precisar ir na agenda.
    if(form.quoteId)addInteracao(form.quoteId,"visita",`${TIPOS_LABEL[form.tipo]||"Compromisso"} marcado para ${form.data} (${form.periodo})`);
    setFbMsg("Agendado!");setTimeout(()=>setFbMsg(""),2000);
  };

  const mudarAgendamento=(ag,patch,aviso)=>{
    const novo={...ag,...patch};
    setAgendamentos(p=>p.map(x=>x.id===ag.id?novo:x));
    salvarAgendamento(novo);
    if(aviso){setFbMsg(aviso);setTimeout(()=>setFbMsg(""),2000)}
  };

  // WhatsApp: carrega chat individual em tempo real
  useEffect(()=>{
    if(!waChat||!fbReady||!fb.db||!user||user.uid==="local")return;
    const ref=fbFns.doc(fb.db,"whatsapp_conversations",waChat);
    const unsub=fbFns.onSnapshot(ref,(snap)=>{
      if(snap.exists())setWaChatData({phone:snap.id,...normalizarConversa(snap.data())});
    },(err)=>console.warn("whatsapp_chat:",err.code||err.message));
    return ()=>unsub();
  },[waChat,fbReady,user]);

  // WhatsApp: envia mensagem
  // phoneOverride: permite enviar direto do chat inline do CRM sem depender do
  // estado waChat (o setTimeout+setWaChat antigo usava closure velho e falhava
  // em silêncio ou mandava a mensagem para o contato errado)
  // Envia pela camada única (src/services/wa.js): tenta o bot e cai para o
  // wa.me quando o provider está fora. Antes ia direto no fetch e, com o bot
  // desconectado, a mensagem sumia sem o usuário perceber.
  const waSendMessage=async(phoneOverride)=>{
    const phone=phoneOverride||waChat;
    if(!waMsg.trim()||!phone||waSending)return;
    setWaSending(true);
    const conv=waConvs.find(c=>mesmoTelefone(c.phone,phone));
    const r=await sendWA({phone,text:waMsg,conv});
    if(r.ok){
      // Interação só depois do envio confirmado — registrar antes zerava o
      // contador de dias sem contato e tirava o lead do follow-up à toa.
      const lead=histRef.current.find(h=>mesmoTelefone(h.data?.client?.phone||h.tel||"",phone));
      if(lead)addInteracao(lead.id,"whatsapp",r.canal==="wa.me"?"Mensagem enviada (WhatsApp do aparelho)":"Mensagem enviada pelo sistema");
      setWaMsg("");
    }else{
      setFbMsg("⚠️ "+(r.erro||"Não foi possível enviar"));setTimeout(()=>setFbMsg(""),4000);
    }
    setWaSending(false);
  };

  // WhatsApp: formata telefone
  const waFmtPhone=(p)=>{
    if(!p)return"";const c=p.replace(/\D/g,"");
    if(c.length===13&&c.startsWith("55"))return`(${c.slice(2,4)}) ${c.slice(4,9)}-${c.slice(9)}`;
    return c;
  };

  // Sincroniza contatos do Google com Firestore
  const GOOGLE_CLIENT_ID="847282557064-3dc89b0o68ij4jp7dje7eeqggqpr079o.apps.googleusercontent.com";
  const syncGoogleContacts=()=>{
    if(!window.google?.accounts?.oauth2){setSyncMsg("Erro: Google Identity Services não carregou");return;}
    setSyncingContacts(true);setSyncMsg("Conectando ao Google...");
    const tokenClient=window.google.accounts.oauth2.initTokenClient({
      client_id:GOOGLE_CLIENT_ID,
      scope:"https://www.googleapis.com/auth/contacts.readonly",
      callback:async(tokenResponse)=>{
        if(tokenResponse.error){setSyncMsg("Erro na autorização: "+tokenResponse.error);setSyncingContacts(false);return;}
        try{
          setSyncMsg("Buscando contatos...");
          let allContacts=[];let nextPageToken="";
          // Busca todos os contatos paginando
          do{
            const url=`https://people.googleapis.com/v1/people/me/connections?personFields=names,phoneNumbers,emailAddresses,birthdays&pageSize=1000${nextPageToken?`&pageToken=${nextPageToken}`:""}`;
            const resp=await fetch(url,{headers:{Authorization:`Bearer ${tokenResponse.access_token}`}});
            const data=await resp.json();
            if(data.connections)allContacts.push(...data.connections);
            nextPageToken=data.nextPageToken||"";
          }while(nextPageToken);

          setSyncMsg(`Salvando ${allContacts.length} contatos...`);
          const colRef=fbFns.collection(fb.db,"google_contacts");
          // Limpa coleção antiga em blocos de 450 (limite do Firestore: 500 ops/batch —
          // um batch único quebrava o sync a partir de 500 contatos)
          const oldSnap=await fbFns.getDocs(colRef);
          const oldDocs=oldSnap.docs;
          for(let i=0;i<oldDocs.length;i+=450){
            const delBatch=fbFns.writeBatch(fb.db);
            oldDocs.slice(i,i+450).forEach(d=>delBatch.delete(d.ref));
            await delBatch.commit();
          }

          // Salva em batches de 500
          let batchCount=0;let currentBatch=fbFns.writeBatch(fb.db);
          for(const contact of allContacts){
            const name=contact.names?.[0]?.displayName||"";
            const phone=contact.phoneNumbers?.[0]?.value||"";
            const email=contact.emailAddresses?.[0]?.value||"";
            const birthday=contact.birthdays?.[0]?.date;
            const birthdayStr=birthday?`${String(birthday.day).padStart(2,"0")}/${String(birthday.month).padStart(2,"0")}${birthday.year?`/${birthday.year}`:""}`:""
            if(!name&&!phone)continue;
            // Formata telefone pra chave
            const cleanPhone=phone.replace(/\D/g,"");
            const docId=cleanPhone||`contact_${batchCount}`;
            currentBatch.set(fbFns.doc(fb.db,"google_contacts",docId),{
              name,phone,cleanPhone,email,birthday:birthdayStr,
              syncedAt:new Date().toISOString()
            });
            batchCount++;
            if(batchCount%500===0){await currentBatch.commit();currentBatch=fbFns.writeBatch(fb.db);}
          }
          if(batchCount%500!==0)await currentBatch.commit();
          setSyncMsg(`${batchCount} contatos sincronizados!`);
          setSyncingContacts(false);
        }catch(err){
          console.error("Sync error:",err);
          setSyncMsg("Erro: "+err.message);
          setSyncingContacts(false);
        }
      }
    });
    tokenClient.requestAccessToken();
  };

  const needsFollowUp=(qId,status)=>{
    if(!["lead","negociacao"].includes(status||"lead"))return false;
    return getDaysSince(qId)>=REGUA.followUp;
  };

  const getTemp=(qId,status,daysArg)=>{
    if(["concluido","perdido"].includes(status))return null;
    const d=daysArg!==undefined?daysArg:getDaysSince(qId);
    if(d<=REGUA.quente)return{icon:"🔥",label:"Quente",color:"#ef4444",bg:"#fef2f2"};
    if(d<=REGUA.morno)return{icon:"🌡️",label:"Morno",color:"#f97316",bg:"#fff7ed"};
    if(d<=REGUA.frio)return{icon:"❄️",label:"Frio",color:"#06b6d4",bg:"#ecfeff"};
    return{icon:"🧊",label:"Gelado",color:"#64748b",bg:"#f1f5f9"};
  };

  const setLeadTag=(qId,tag)=>{
    const cur=crmTags[qId]||[];
    const updated=cur.includes(tag)?cur.filter(t=>t!==tag):[...cur,tag];
    patchCrmMeta({tags:{[String(qId)]:updated}});
  };

  const setNextContact=(qId,date)=>{
    patchCrmMeta({nextContact:{[String(qId)]:date}});
  };

  // Atrasado = data ANTERIOR a hoje (contato marcado para hoje ainda está no prazo)
  const isNextContactOverdue=(qId)=>{
    const d=crmNextContact[qId];if(!d)return false;
    const parts=d.split("-");
    const today=new Date();today.setHours(0,0,0,0);
    return new Date(parts[0],parts[1]-1,parts[2])<today;
  };
  const [newFornec,setNF2]=useState({name:"",phone:"",products:""});

  // Firestore fornecedores sync
  useEffect(()=>{
    if(!user||!fbReady||!fb.db||user.uid==="local")return;
    try{
      const fRef=fbFns.doc(fb.db,"users",user.uid,"config","fornecedores");
      const unsub=fbFns.onSnapshot(fRef,(snap)=>{
        if(snap.exists()&&snap.data().list)setFornec(snap.data().list);
      });
      return ()=>unsub();
    }catch{}
  },[user,fbReady]);

  const saveFornec=async(list)=>{
    setFornec(list);
    if(fbReady&&fb.db&&user&&user.uid!=="local"){
      try{await fbFns.setDoc(fbFns.doc(fb.db,"users",user.uid,"config","fornecedores"),{list})}catch{}
    }
  };

  useEffect(()=>{
    if(!user||!fbReady||!fb.db||user.uid==="local")return;
    try{
      const stkRef=fbFns.doc(fb.db,"users",user.uid,"config","estoque");
      const unsub=fbFns.onSnapshot(stkRef,(snap)=>{
        if(snap.exists()){const d=snap.data();if(d.items)setStk(d.items);if(d.log)setStkLog(d.log)}
      });
      return ()=>unsub();
    }catch{}
  },[user,fbReady]);

  const saveStk=async(newStk,newLog)=>{
    setStk(newStk);if(newLog)setStkLog(newLog);
    if(fbReady&&fb.db&&user&&user.uid!=="local"){
      try{await fbFns.setDoc(fbFns.doc(fb.db,"users",user.uid,"config","estoque"),{items:newStk,log:newLog||stkLog})}catch(e){console.error("saveStk:",e)}
    }
  };

  const addStock=(entries,nfRef)=>{
    const ns={...stk};const nl=[...stkLog];
    entries.forEach(e=>{
      if(!e.catId||!e.qty)return;
      const q=parseFloat(e.qty)||0;const c=parseFloat(e.cost)||0;
      if(!ns[e.catId])ns[e.catId]={qty:0,minQty:2,lastCost:c};
      ns[e.catId].qty=(ns[e.catId].qty||0)+q;
      if(c>0)ns[e.catId].lastCost=c;
      const item=CAT.find(p=>p.id===e.catId);
      nl.unshift({type:"entrada",catId:e.catId,name:item?.n||e.catId,qty:q,cost:c,nf:nfRef||"",date:new Date().toLocaleDateString("pt-BR"),ts:Date.now()});
    });
    saveStk(ns,nl);setFbMsg("📦 Estoque atualizado!");setTimeout(()=>setFbMsg(""),2000);
  };

  const removeStock=(items2,clientName,mode)=>{
    const ns={...stk};const nl=[...stkLog];
    items2.forEach(i=>{
      if(!i.catId)return;
      const catItem=CAT.find(p=>p.id===i.catId);
      const isVinil=catItem&&(catItem.c==="Vinil 0,7mm"||catItem.c==="Vinil 0,8mm");
      if(!ns[i.catId])ns[i.catId]={qty:0,minQty:1,lastCost:catItem?.p||0,m2Aberto:0};
      if(isVinil&&i._vinilM2){
        // qty está em m²; primeiro consome da bobina aberta, depois abre novas bobinas fechadas
        const m2Need=i._vinilM2;
        let m2Aberto=ns[i.catId].m2Aberto||0;
        let qtyM2=ns[i.catId].qty||0; // m² em bobinas fechadas
        let m2FromAberto=Math.min(m2Aberto,m2Need);
        let m2Rest=m2Need-m2FromAberto;
        // m² a retirar das bobinas fechadas (abre bobinas inteiras)
        let m2Pull=m2Rest>0?Math.ceil(m2Rest/70)*70:0;
        let newM2Aberto=m2FromAberto<m2Aberto?(m2Aberto-m2FromAberto):(m2Rest>0?(m2Pull-m2Rest):0);
        ns[i.catId].qty=Math.max(0,qtyM2-m2Pull);
        ns[i.catId].m2Aberto=newM2Aberto;
        const bobsFech=Math.floor(m2Pull/70)-(newM2Aberto>0?1:0);
        nl.unshift({type:"saida",catId:i.catId,name:catItem?.n||i.catId,qty:m2Need,client:clientName,mode,obs:`${m2Need}m² → ${bobsFech>0?bobsFech+" bob. fech.":""}${newM2Aberto>0?(bobsFech>0?" + ":"")+"1 aberta ("+newM2Aberto+"m² rest.)":""}`,date:new Date().toLocaleDateString("pt-BR"),ts:Date.now()});
      }else{
        const q=parseFloat(i.qty)||0;
        ns[i.catId].qty=Math.max(0,(ns[i.catId].qty||0)-q);
        nl.unshift({type:"saida",catId:i.catId,name:catItem?.n||i.catId,qty:q,client:clientName,mode,date:new Date().toLocaleDateString("pt-BR"),ts:Date.now()});
      }
    });
    saveStk(ns,nl);
  };

  const autoStockOut=(q)=>{
    const d=q.data;if(!d||!d.items)return;
    const inc=d.items.filter(i=>i.on);
    // Área e perímetro da MESMA conta do orçamento (motor/orcamento.js) — antes
    // era um retângulo C × L × profundidade, que zerava as paredes de quem só
    // preencheu raso/fundo e ignorava spa, prainha, banco e formato.
    // `semMedida`: medida que não fecha — pedir conferência, não sugerir zero.
    const {areaTotal,areaChao,perim,semMedida}=medidasParaEstoque(d);
    const stamp=d.stamp||"";const vinilT=d.vinilT||VINIL_PADRAO;
    // a bobina sai da categoria de estoque da espessura escolhida (src/data/vinil.js);
    // espessura sem estoque cadastrado pede conferência em vez de descontar de outra
    const vOpt=vinilOpt(vinilT);
    const stkItems=[];
    const unmatched=[];
    inc.forEach(i=>{
      const nm=i.n||"";
      // Manta armada não tem estoque próprio no catálogo: sai da baixa sem
      // entrar na lista de "não encontrado", que é ruído.
      if(nm.includes("Manta Armada"))return;
      // Vinil, manta e perfil saem da área/perímetro: sem medida, conferir.
      if(semMedida&&(nm.includes("Vinil ACQUALINER")||nm.includes("Vinil LOCOMOTIVA")||nm.includes("Manta")||nm.includes("Perfil"))){unmatched.push({name:nm,reason:semMedida});return;}
      if(nm.includes("Vinil ACQUALINER")){
        const stampClean=stamp.replace(/\s+/g," ").trim();
        // Manta armada 1,5mm não tem estoque próprio no catálogo — não desconta vinil 0,7/0,8
        const vinilMatch=vOpt.armada||!stampClean||!vOpt.estoque?null:CAT.find(p=>p.c===vOpt.estoque&&p.n.toUpperCase().includes(stampClean.toUpperCase()));
        if(vinilMatch){
          const m2needed=Math.ceil(areaTotal*1.1);
          const m2Aberto=stk[vinilMatch.id]?.m2Aberto||0;
          const m2FromAberto=Math.min(m2Aberto,m2needed);
          const m2Rest=m2needed-m2FromAberto;
          const bobsAbertura=m2Rest>0?Math.ceil(m2Rest/70):0;
          const newM2Aberto=m2FromAberto<m2Aberto?(m2Aberto-m2FromAberto):(m2Rest>0?(bobsAbertura*70-m2Rest):0);
          const bobsFech=bobsAbertura-(newM2Aberto>0?1:0);
          const obsLabel=`${m2needed}m² → ${bobsFech>0?bobsFech+` bob. fech.`:""}${newM2Aberto>0?(bobsFech>0?" + ":"")+"1 aberta ("+newM2Aberto+"m² rest.)":""}`+(m2FromAberto>0?` | usa ${m2FromAberto}m² aberto`:"");
          stkItems.push({catId:vinilMatch.id,qty:m2needed,name:vinilMatch.n,matched:true,_obs:obsLabel,_vinilM2:m2needed});
        }
        else unmatched.push({name:nm,reason:!vOpt.estoque&&!vOpt.armada?"Sem estoque cadastrado para o "+vOpt.nome+" — conferir a bobina na mão":stampClean?"Estampa '"+stampClean+"' não encontrada no catálogo":"Estampa ainda não escolhida — não dá para saber de qual bobina sai"});
      }else if(nm.includes("Vinil LOCOMOTIVA")){
        unmatched.push({name:nm,reason:"Vinil da Locomotiva ainda não tem estoque cadastrado — conferir a bobina na mão"});
      }else if(nm.includes("Manta")){
        const nmLow=nm.toLowerCase();
        const mantaMatch=CAT.find(p=>p.c==="Mantas"&&(
          (nmLow.includes("0,6")||nmLow.includes("0.6"))&&p.id==="m06"||
          (nmLow.includes("0,4")||nmLow.includes("0.4"))&&p.id==="m04"||
          nmLow.includes("eva")&&p.id==="eva"
        ));
        if(mantaMatch)stkItems.push({catId:mantaMatch.id,qty:Math.ceil(i.un==="chao"?areaChao:areaTotal),name:mantaMatch.n,matched:true});
        else unmatched.push({name:nm,reason:"Tipo de manta não identificado"});
      }else if(nm.includes("Perfil")){
        const isFlangeamento=nm.toLowerCase().includes("flangeamento");
        const perfilMatch=CAT.find(p=>p.c==="Perfis"&&(isFlangeamento?p.id==="pF":p.id==="pR"));
        if(perfilMatch)stkItems.push({catId:perfilMatch.id,qty:Math.ceil(perim),name:perfilMatch.n,matched:true});
        else unmatched.push({name:nm,reason:"Tipo de perfil não identificado"});
      }else{
        const nmWords=nm.toLowerCase().split(" ").filter(w=>w.length>3);
        const match=CAT.find(p=>{
          const pWords=p.n.toLowerCase().split(" ").filter(w=>w.length>3);
          const score=pWords.filter(pw=>nmWords.some(iw=>iw===pw||iw.includes(pw)||pw.includes(iw))).length;
          return score>=2||(score===1&&pWords.length<=2);
        });
        if(match)stkItems.push({catId:match.id,qty:i.q||1,name:match.n,matched:true});
        else unmatched.push({name:nm,reason:"Produto não encontrado no catálogo"});
      }
    });
    setStkReview({items:stkItems.map(s=>({...s,selected:true,editQty:String(s.qty)})),unmatched,clientName:q.cN||"Cliente",quoteId:q.id});
  };
  const [stkReview,setStkReview]=useState(null); // {items:[{catId,qty,name,matched}], clientName}
  const exportStkCSV=()=>{
    const rows=[["Produto","Categoria","Qtd em Estoque","Qtd Mínima","Custo Unit. (R$)","Valor Total (R$)","Status"]];
    CAT.forEach(p=>{const s=stk[p.id]||{qty:0,minQty:2,lastCost:p.p};const price=s.manualPrice!=null?s.manualPrice:(s.lastCost||p.p);const status=s.qty<=0?"Zerado":s.qty<=(s.minQty||2)?"Baixo":"OK";rows.push([p.n,p.c,s.qty,s.minQty||2,price.toFixed(2),(s.qty*price).toFixed(2),status])});
    const csv=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(",")).join("\n");
    const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob);const a=document.createElement("a");
    a.href=url;a.download="estoque_vinilvale_"+new Date().toLocaleDateString("pt-BR").replace(/\//g,"-")+".csv";
    document.body.appendChild(a);a.click();setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url)},1000);
    setFbMsg("CSV exportado!");setTimeout(()=>setFbMsg(""),2000);
  };
  const exportStkLogCSV=()=>{
    const rows=[["Data","Tipo","Produto","Qtd","NF/Cliente","Modo"]];
    stkLog.forEach(l=>rows.push([l.date||"",l.type||"",l.name||"",l.qty||0,l.nf||l.client||"",l.mode||""]));
    const csv=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(",")).join("\n");
    const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob);const a=document.createElement("a");
    a.href=url;a.download="movimentacoes_vinilvale_"+new Date().toLocaleDateString("pt-BR").replace(/\//g,"-")+".csv";
    document.body.appendChild(a);a.click();setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url)},1000);
    setFbMsg("Movimentações exportadas!");setTimeout(()=>setFbMsg(""),2000);
  };
  const [catO,setCatO]=useState(false);
  const [catQ,setCatQ]=useState("");
  const [viewContract,setVC]=useState(null);
  const PAG_DEF={forma:"parcelado",pixD:5,entPct:50,balPct:50,noFee:5,wFee:12,btcD:15,entQuando:"na assinatura deste contrato",midPct:0,midQuando:"durante a execução dos serviços",balQuando:"na conclusão dos serviços",pixQuando:"no ato da assinatura deste contrato",cartaoQuando:"no ato da assinatura deste contrato"};
  const [ce,setCE]=useState({servicos:[],obs:"",garantias:"",valor:"",prazo:"20",data:"",novoServico:"",pag:PAG_DEF});
  const [ceRev,setCeRev]=useState(0);
  const uce=f=>e=>setCE(p=>({...p,[f]:typeof e==="object"&&e?.target?e.target.value:e}));
  const upag=(f,v)=>setCE(p=>({...p,pag:{...(p.pag||PAG_DEF),[f]:v}}));
  // Valor do contrato editável ("R$ 1.234,56") → número
  const ceVal=()=>{const n=parseFloat(String(ce.valor||"").replace(/[^\d,.\-]/g,"").replace(/\./g,"").replace(",","."));return isNaN(n)?0:n};
  const buildCE=(q)=>{const d=q.data;const inc=(d.items||[]).filter(i=>i.on);const p=d.pool||{};const pay2=d.pay||{};const tot=parseFloat(q.tot)||0;const svcLabel=SVC.find(s=>s.id===d.svcType)?.label||"Serviço";const vt=d.vinilT||"0,7mm";const vo=VOPTS.find(o=>o.t===vt);const vinilAnos=vo?vo.w:3;const guarAdj=(d.guar||[]).filter(g=>g.on).map(g=>{const y=g.it==="Vinil (fabricação)"?vinilAnos:g.it==="Mão de obra/Soldas"?3:g.y;return y+" anos para "+g.it;}).join(", ");return{servicos:inc.map(it=>it.n+(it.q>1?" ("+it.q+"x)":"")+(it.nt?" - "+it.nt:"")),obs:(d.ci||[]).join(", ")||"Materiais de alvenaria e hidráulico, pedra de borda, água para enchimento, remoção de entulho",garantias:guarAdj,valor:fmt(tot),prazo:d.execDays||"20",data:new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"}),novoServico:"",tipoServico:svcLabel,piscina:p.length+"x"+p.width+"x"+p.depth+"m"+(d.poolFmt?" - "+d.poolFmt:""),spa:d.spa?.on?d.spa.length+"x"+d.spa.width+"x"+d.spa.depth+"m":"",vinil:vinilNome(vt),estampa:d.stamp||"",propNum:d.propNum||"",bottomHtml:undefined,pag:{...PAG_DEF,pixD:pay2.pixD??5,entPct:pay2.entPct??50,balPct:pay2.balPct??50,noFee:pay2.noFee||5,wFee:pay2.wFee||12,btcD:pay2.btcD??15,...(d.svcType==="construcao"?{...((parseFloat(pay2.midPct)||0)>0?{entPct:pay2.entPct,midPct:pay2.midPct,balPct:pay2.balPct}:parcDe("construcao")),midQuando:"a partir da metade da execução dos serviços",balQuando:"na entrega, com a finalização dos serviços"}:{})}};};
  // force=true ignora o contrato salvo e refaz a partir do orçamento
  const initCE=(q,force)=>{const base=buildCE(q);if(!force&&q.contract){setCE({...base,...q.contract,novoServico:"",pag:{...base.pag,...(q.contract.pag?{midPct:0,...q.contract.pag}:{})}})}else{setCE(base)}};
  // Auto-init contract when switching to contratos tab
  const [ceInit,setCeInit]=useState(null);
  useEffect(()=>{
    if(tab==="contratos"){
      const clientes=hist.filter(q=>["cliente","fechou","execucao","concluido"].includes(q.status));
      const sel=viewContract||clientes[0];
      if(sel&&ceInit!==sel.id){initCE(sel);setCeInit(sel.id)}
    }else{setCeInit(null)}
  },[tab,viewContract,hist.length]);

  const exportCSV=()=>{
    const rows=[["Status","Nome","Telefone","Cidade"]];
    hist.forEach(q=>{const c=q.data?.client||{};rows.push([["cliente","fechou","execucao","concluido"].includes(q.status)?"Cliente":"Lead",c.name||"",c.phone||"",c.city||""])});
    const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`vinil_vale_dados_${new Date().toISOString().slice(0,10)}.csv`;document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(()=>URL.revokeObjectURL(url),1000);
    setFbMsg("📊 CSV exportado!");setTimeout(()=>setFbMsg(""),2000);
  };

  const inc=items.filter(i=>i.on);
  // Calculate effective quantity based on unit type
  const ar=calcA(pool,spa,wMode,walls,poolFmt,extras,spaType,desenho);
  // Filtro e bomba acompanham o volume (motor/filtragem.js). Só mexe na linha que
  // está no automático: orçamento salvo antes de 07/12/2026 não tem essa marca.
  const areaAgua=parseFloat(ar.chaoTot)||0;
  const filtragem=filtragemDaPiscina(ar,sistemas?demandaNoFiltro(disps,sistemas):null);
  const conjIndicado=filtragem?.conjunto.id;
  useEffect(()=>{setItems(p=>aplicarFiltroAuto(p,filtragem,CAT))},[conjIndicado,items]);
  const avFiltro=avisoDoFiltro(items,filtragem);
  const corFiltro=avFiltro&&{auto:dark?"#4ade80":"#15803d",trocar:dark?"#fbbf24":"#b45309",dividido:dark?"#fbbf24":"#b45309",passou:dark?"#f87171":"#dc2626"}[avFiltro.tipo];
  // Na construção, planta e custos são uma coisa só: os ralos próprios seguem a
  // ligação de cada sistema e as linhas de custo seguem a planta. As duas funções
  // devolvem o mesmo objeto quando não há o que mudar, então isto não entra em laço.
  useEffect(()=>{if(sistemas)setDisps(p=>ralosDoPadrao(p,sistemas))},[disps,sistemas]);
  useEffect(()=>{if(sistemas)setItems(p=>itensDaPlanta(p,disps,sistemas,areaAgua,CAT))},[disps,sistemas,areaAgua,items]);
  const dnTubos=sistemas?tubosDoPadrao(disps,sistemas):{};
  // Prainha do resumo: só existe quando o formato é "Com prainha" E o comprimento cabe
  // dentro da piscina — mesma condição do calcA. Sem isso a prainha entrava na conta
  // sem aparecer em lugar nenhum, e um orçamento clonado carregava a medida escondida.
  const praiInfo=(()=>{
    const n=v=>parseFloat(String(v??"").replace(",","."))||0;
    const c=n(pool.prainhaComp),p=n(pool.prainhaProf),L=n(pool.length);
    const dMin=n(pool.depthMin),dMax=n(pool.depthMax);
    const D=(dMin>0&&dMax>0)?(dMin+dMax)/2:n(pool.depth);
    const m2=v=>v.toFixed(2).replace(".",",");
    // com degraus: os níveis da ponta, do mais raso ao mais fundo (só quando a medida fecha)
    const pc=pontaCfg(pool,poolFmt,L,n(pool.width),D);
    if(pc&&!pc.erro){
      return{txt:pc.niveis.map(x=>m2(x.prof)).join(" · ")+"m",rot:pc.prainha?"Degraus + prainha (prof.)":"Degraus (prof.)"};
    }
    if(poolFmt!=="Com prainha"||!(c>0&&c<L))return null;
    return{txt:`${m2(c)}×${m2(Math.min(p>0?p:D*0.25,Math.max(D-0.05,0.05)))}m`};
  })();
  // Banco do resumo: mesma condicao do calcA — so aparece quando tem medida,
  // senao um orcamento clonado carregaria banco invisivel na conta.
  const bancoInfo=(()=>{
    const n=v=>parseFloat(String(v??"").replace(",","."))||0;
    const dMin=n(pool.depthMin),dMax=n(pool.depthMax);
    const D=(dMin>0&&dMax>0)?(dMin+dMax)/2:n(pool.depth);
    const bc=bancoCfg(pool,poolFmt,n(pool.length),n(pool.width),D);
    if(!bc||!bc.medida)return null;
    const m2=v=>v.toFixed(2).replace(".",",");
    if((bc.niveis||[]).length>1)return{txt:bc.niveis.map(x=>m2(x.prof)).join(" · ")+"m",lado:bc.lado,linha:textoBanco(bc),rot:`Escada ${bc.niveis.length} degraus (${bc.lado})`};
    return{txt:`${m2(bc.larg)}×${m2(bc.prof)}m`,lado:bc.lado,linha:textoBanco(bc)};
  })();

  // ═══ MANTA ARMADA 1,5 mm ═══
  // Só a manta é orçada por plano de corte de bobina. O vinil 0,7/0,8 (bolsão)
  // segue por área e não passa por aqui. A conta mora em motor/orcamento.js, a
  // mesma que o PDF usa — antes eram duas cópias, e a do PDF ignorava o
  // "aproveitar a tira".
  const ehManta=vinilOpt(vinilT).armada;
  const manta=ehManta?planoMantaDoOrcamento({pool,poolFmt,spa,wMode,desenho},ar,{aproveitarSobra:mantaAproveita}):null;

  // Versões espelhadas passadas às vistas (planta/isométrica/3D). O desenho salvo,
  // o editor de forma e o cálculo de área continuam no referencial original —
  // espelho é isometria, não muda área, perímetro nem volume.
  const ladoPrainha=ladoDaPrainha(desenho,poolFmt,extras);
  // TRIANGULAR, REDONDA e OITAVADA COM BANCO: em vez de um formato novo em cada
  // renderizador, a piscina vira um CONTORNO (com o banco como forma), e a
  // planta, o 3D, a isométrica e a hidráulica já sabem desenhar contorno
  // qualquer. A conta mora em motor/formatos.js e é a MESMA da tela do PDF —
  // antes só o editor a fazia, e o PDF desenhava o retângulo 10 × 4 escondido.
  // Banco que não cabe (ar.invalido) não vira desenho.
  const desenhoTri=desenhoDoFormato(pool,poolFmt,{bancoCabe:!ar.invalido});
  const desenhoBase=desenhoTri||desenho;
  // A caixa da piscina acompanha o contorno (ver piscinaDaVista).
  const poolV=piscinaDaVista(pool,desenhoTri);
  const desenhoV=flipH||flipV?espelharDesenho(desenhoBase,flipH,flipV):desenhoBase;
  const spaTypeV=flipH||flipV?{...spaType,qCanto:espelhaCanto(spaType.qCanto,flipH,flipV),rCanto:espelhaCanto(spaType.rCanto,flipH,flipV)}:spaType;
  const lowStockCount=Object.entries(stk).filter(([,s])=>s.qty>0&&s.qty<=(s.minQty||2)).length;

  // Quantidade e preço saem de motor/orcamento.js — a MESMA conta do PDF.
  const effQ=(i)=>quantidadeEfetiva(i,ar,manta);
  const {custo:matC,venda:matS,calculado:tCalc,total}=totalDoOrcamento({items,ar,manta,mo,totOv});

  // Linha ligada à planta: caixinha e quantidade mexem na planta, e o efeito acerta a linha.
  const daPlanta=id=>sistemas&&items.find(i=>i.id===id&&i.pl);
  const mexeLinha=(it,r)=>{
    Object.keys(r.d).filter(k=>r.d[k]!==disps[k]).forEach(k=>setCustomPos(p=>semPosicoesDe(p,k)));
    setDisps(r.d);setSistemas(r.sis);
    if(r.item!==it)setItems(p=>p.map(i=>i.id===it.id?r.item:i));
  };
  const ui=(id,f,v)=>{const it=f==="q"&&daPlanta(id);if(it)mexeLinha(it,quantidadeDaLinha(it,v,disps,sistemas));else setItems(p=>p.map(i=>i.id===id?editarItem(i,f,v):i))};
  const ti=id=>{const it=daPlanta(id);if(it)mexeLinha(it,alternarLinha(it,disps,sistemas));else setItems(p=>p.map(i=>i.id===id?{...i,on:!i.on}:i))};
  const passarParaPadrao=()=>{const r=paraPadrao(items,disps,areaAgua,CAT);setItems(r.items);setDisps(r.disps);setSistemas(r.sistemas);setFbMsg("No padrão novo: confira as bombas e os ralos");setTimeout(()=>setFbMsg(""),3000)};
  const ri=id=>setItems(p=>p.filter(i=>i.id!==id));
  const addC=pr=>setItems(p=>[...p,{id:Date.now(),n:pr.n,q:1,c:pr.p,m:gM,nt:pr.s,on:true,un:pr.un||"un"}]);
  const addM=()=>setItems(p=>[...p,{id:Date.now(),n:"Novo item",q:1,c:0,m:gM,nt:"",on:true,un:"un"}]);
  const apM=()=>{setItems(p=>p.map(i=>({...i,m:gM})));setFbMsg("Margem aplicada!");setTimeout(()=>setFbMsg(""),1500)};

  const gData=()=>({client,pool,items,guar,ci,pay,totOv:totOv,vinilT,svcType,propNum,poolFmt,mo,gM,execDays,stamp,spa,spaType,wMode,walls,extras,includePlanta,includeIso,disps,sistemas,customPos,isoView,invertSide,flipH,flipV,devHeights,raloQuenteParede,desenho,mantaAproveita,materialPdf});
  const save=()=>{
    const errs={};
    if(!client.name||client.name.trim()==="")errs.clientName="Nome obrigatório";
    // Circular e triangular ESCONDEM comprimento e largura. Cobrar esses dois
    // acusava erro num campo que a pessoa não vê e deixava passar a medida que
    // manda de verdade (diâmetro, os três lados).
    const escondeCL=poolFmt==="Circular"||poolFmt==="Triangular";
    if(!escondeCL&&!(parseFloat(pool.length)>0))errs.length="Informe o comprimento";
    if(!escondeCL&&!(parseFloat(pool.width)>0))errs.width="Informe a largura";
    if(!(parseFloat(pool.depth)>0))errs.depth="Informe a profundidade";
    if(poolFmt==="Circular"&&!(parseFloat(pool.diametro)>0))errs.diametro="Informe o diâmetro";
    if(Object.keys(errs).length>0){setFieldErrors(errs);setFbMsg("Preencha os campos obrigatórios");setTimeout(()=>setFbMsg(""),3000);return;}
    // Medida que não fecha (lados impossíveis, banco maior do que cabe): o
    // cálculo zera em vez de cobrar o retângulo escondido — e não se salva
    // orçamento com área zero.
    if(ar.invalido){setFbMsg("⚠ "+ar.invalido);setTimeout(()=>setFbMsg(""),5000);return;}
    setFieldErrors({});setAvisoPreco(null);
    const d=gData();
    // Rascunho do Vini que virou orcamento: registra se foi aproveitado como
    // veio ou se precisou de correcao. E a regua do plano — se o Marcos
    // corrige tudo em todo rascunho, o mapeamento do bot esta ruim e volta pra
    // mesa. Falhar aqui nao pode atrapalhar o salvamento do orcamento.
    const fecharRascunho=async(quoteId)=>{
      if(!rascunhoAtivo)return;
      const editados=camposEditados(rascunhoAtivo.aplicado,{svcType:d.svcType,poolFmt:d.poolFmt,client:d.client,pool:d.pool});
      try{
        if(fbReady&&fb.db&&user&&user.uid!=="local")
          await fbFns.setDoc(fbFns.doc(fb.db,"rascunhos_bot",rascunhoAtivo.id),
            {status:"aproveitado",decididoEm:new Date().toISOString(),quoteId:String(quoteId),
             corrigidos:editados.filter(e=>e.tipo==="corrigiu").map(e=>e.campo),
             completados:editados.filter(e=>e.tipo==="completou").map(e=>e.campo)},{merge:true});
      }catch(e){console.warn("fechar rascunho:",e.message)}
      setRascunhosBot(p=>p.filter(x=>x.id!==rascunhoAtivo.id));
      setRascunhoAtivo(null);
    };
    if(editingId){
      const existing=hist.find(q=>q.id===editingId);
      const updated={...existing,data:d,cN:client.name,cC:client.city,tot:String(total),ps:resumoMedidas(poolFmt,pool),type:svcType,stamp};
      const cloudOk=fbReady&&fb.db&&user&&user.uid!=="local"&&navigator.onLine;
      const nh=hist.map(q=>q.id===editingId?updated:q);setHist(nh);saveLS(nh);saveFS(updated);setFbMsg(cloudOk?"Atualizado!":"💾 Atualizado no aparelho — sincroniza ao conectar");setTimeout(()=>setFbMsg(""),cloudOk?2000:4000);
    }else{
      const cloudOk=fbReady&&fb.db&&user&&user.uid!=="local"&&navigator.onLine;
      const item={id:Date.now(),date:new Date().toLocaleDateString("pt-BR"),data:d,cN:client.name,cC:client.city,tot:String(total),ps:resumoMedidas(poolFmt,pool),type:svcType,stamp,status:"lead"};const nh=[item,...hist];setHist(nh);saveLS(nh);saveFS(item);setEditingId(item.id);fecharRascunho(item.id);setFbMsg(cloudOk?"Salvo!":"💾 Salvo no aparelho — sincroniza ao conectar");setTimeout(()=>setFbMsg(""),cloudOk?2000:4000);
    }
  };
  // Avisa o finanças-pessoal para sincronizar as contas a receber (fire-and-forget).
  // O endpoint lê a verdade direto do Firestore da VinilVale — o token só dispara o sync.
  const syncFinancas=async(item)=>{
    if(item)await saveFS(item); // salva na nuvem sempre — o sync lê de lá
    const url=import.meta.env.VITE_FINANCAS_SYNC_URL;
    if(!url)return;
    const tok=import.meta.env.VITE_FINANCAS_SYNC_TOKEN||"";
    try{fetch(url+"?token="+encodeURIComponent(tok),{method:"POST",mode:"no-cors"}).catch(()=>{})}catch{/* offline: o cron diário cobre */}
  };
  const toClient=(id)=>{const nh=hist.map(q=>q.id===id?{...q,status:"fechou",closedDate:new Date().toLocaleDateString("pt-BR")}:q);setHist(nh);saveLS(nh);const item=nh.find(q=>q.id===id);if(item){autoStockOut(item);syncFinancas(item);}setFbMsg("✅ Cliente fechado!");setTimeout(()=>setFbMsg(""),3000)};
  const toBack=id=>{const nh=hist.map(q=>q.id===id?{...q,status:"lead",closedDate:undefined}:q);setHist(nh);saveLS(nh);const item=nh.find(q=>q.id===id);if(item)syncFinancas(item);setFbMsg("Voltou p/ lead");setTimeout(()=>setFbMsg(""),2000)};
  const load=q=>{const d=q.data;setCl(d.client);setPool(d.pool);setItems(d.items);setG(d.guar);setCI(d.ci);setPay(d.pay);setTO(d.totOv);setVT(d.vinilT);setST2(d.svcType);setPN(d.propNum);setPF(d.poolFmt);setMO(d.mo);setGM(d.gM);setED(d.execDays);setSt(d.stamp||"");setSpa(d.spa||{on:false,length:"2",width:"2",depth:"0.8",side:"top"});setSpaType(d.spaType||{redondo:false,quadrado:true});setWM(d.wMode||"regular");setWalls(d.walls||[]);setExtras(d.extras||[]);setFlipH(!!d.flipH);setFlipV(!!d.flipV);setDisps(d.disps||DISPS_PADRAO);setSistemas(d.sistemas||null);setCustomPos(d.customPos||{});setIncludePlanta(d.includePlanta!==undefined?d.includePlanta:true);setIncludeIso(d.includeIso!==undefined?d.includeIso:true);setIsoView(d.isoView||false);setInvertSide(d.invertSide||false);setDevHeights(d.devHeights||{retorno:"",hidro:"",drenoQuente:"",retornoQuente:""});setRaloQuenteParede(!!d.raloQuenteParede);setDesenho(d.desenho||null);setMantaAproveita(!!d.mantaAproveita);setMaterialPdf(typeof d.materialPdf==="boolean"?d.materialPdf:null);setShowFormaEd(false);setEditingId(q.id);setTab("cliente");setAvisoPreco((()=>{const m=precoMudou(q,!!vinilOpt(d.vinilT).armada);return m?{id:q.id,...m}:null})());setFbMsg("Carregado!");setTimeout(()=>setFbMsg(""),1500)};
  // ═══ RASCUNHO DO VINI ═══
  // Abre no editor o que o bot preencheu pela conversa. O tipo de servico
  // refaz itens, garantia, condicoes e prazo pelo mesmo caminho do botao de
  // servico da barra lateral — o bot nao opina em preco, so em geometria e
  // cadastro. Nada e salvo aqui: o orcamento so nasce quando o Marcos salvar.
  const abrirRascunhoBot=(r)=>{
    const e=estadoDoRascunho(r);
    setST2(e.svcType);
    setItems(aplicarItensVinil(mkItems(e.svcType),!!vinilOpt(vinilT).armada,vinilT));
    setG(mkG(e.svcType));setCI(mkCI(e.svcType));
    setSistemas(e.svcType==="construcao"?SIS_PADRAO:null);setDisps(e.svcType==="construcao"?DISPS_OBRA:DISPS_PADRAO);
    setED(e.svcType==="construcao"?"60 a 90":e.svcType==="reforma"?"30 a 45":"15 a 20");
    setCl(e.client);
    setPool(p=>({...p,...e.pool}));
    if(e.poolFmt)setPF(e.poolFmt);
    setDesenho(null);setWM("regular");setWalls([]);setExtras([]);setMantaAproveita(false);setMaterialPdf(null);
    setEditingId(null);setAvisoPreco(null);setTab("cliente");
    setRascunhoAtivo({id:r.id,aplicado:{svcType:e.svcType,poolFmt:e.poolFmt,client:e.client,pool:{...e.pool}}});
    setFbMsg("Rascunho do Vini carregado — confira antes de salvar");setTimeout(()=>setFbMsg(""),3500);
  };
  const descartarRascunhoBot=async(r)=>{
    setRascunhosBot(p=>p.filter(x=>x.id!==r.id));
    if(rascunhoAtivo?.id===r.id)setRascunhoAtivo(null);
    try{
      if(fbReady&&fb.db&&user&&user.uid!=="local")
        await fbFns.setDoc(fbFns.doc(fb.db,"rascunhos_bot",r.id),{status:"descartado",decididoEm:new Date().toISOString()},{merge:true});
    }catch(e){console.warn("descartar rascunho:",e.message)}
  };

  // ═══ RASCUNHO DO EDITOR ═══ (o porquê está em services/rascunho.js)
  const gDataRef=useRef(gData);gDataRef.current=gData;
  const inicialRef=useRef(null);
  // Assinatura do editor recém-aberto — o "nada foi mexido ainda".
  if(inicialRef.current===null)inicialRef.current=assinatura(gData());
  const [rascunho,setRascunho]=useState(null);          // oferta de recuperação
  const [chunkQuebrado,setChunkQuebrado]=useState(false); // faltou arquivo do app

  const recuperarRascunho=reg=>{
    load({id:reg.editingId,data:reg.data});
    // O conteúdo recuperado passa a ser a base do editor: sem isto o próprio
    // rascunho recém-restaurado ainda contaria como "trabalho não salvo" e a
    // faixa voltaria a aparecer.
    inicialRef.current=assinatura(reg.data);
    if(reg.tab)setTab(reg.tab);
    setRascunho(null);
    setFbMsg("Orçamento recuperado!");setTimeout(()=>setFbMsg(""),2500);
  };
  const descartarRascunho=()=>{limparRascunho();setRascunho(null)};

  useEffect(()=>{
    const reg=lerRascunho();
    if(!reg)return;
    if(reg.auto){
      // Recarregamento que o próprio sistema pediu: devolve sem perguntar,
      // porque ninguém escolheu perder nada. Regrava sem a marca para o
      // próximo reload não repetir a recuperação.
      recuperarRascunho(reg);
      salvarRascunho({data:reg.data,editingId:reg.editingId,tab:reg.tab});
      return;
    }
    if(deveOferecer(reg,{inicial:inicialRef.current,hist:histRef.current}))setRascunho(reg);
  },[]); // eslint-disable-line react-hooks/exhaustive-deps

  // Grava a cada mexida, com folga de 800ms para não escrever a cada tecla.
  useEffect(()=>{
    const id=setTimeout(()=>{
      const data=gDataRef.current();
      if(assinatura(data)===inicialRef.current)return; // editor intocado
      salvarRascunho({data,editingId,tab});
    },800);
    return()=>clearTimeout(id);
  },[client,pool,items,guar,ci,pay,totOv,vinilT,svcType,propNum,poolFmt,mo,gM,execDays,stamp,spa,spaType,wMode,walls,extras,includePlanta,includeIso,disps,sistemas,customPos,isoView,invertSide,flipH,flipV,devHeights,raloQuenteParede,desenho,mantaAproveita,materialPdf,editingId,tab]);

  // Arquivo do app não veio do servidor: salva na hora, marcando que a volta é
  // automática, e só então oferece o recarregamento.
  useEffect(()=>{
    const aoQuebrar=()=>{
      const data=gDataRef.current();
      if(assinatura(data)!==inicialRef.current)salvarRascunho({data,editingId,tab,auto:true});
      setChunkQuebrado(true);
    };
    window.addEventListener(EVENTO_CHUNK,aoQuebrar);
    return()=>window.removeEventListener(EVENTO_CHUNK,aoQuebrar);
  },[editingId,tab]);

  // Puxa jspdf/html2canvas quando a máquina está ociosa. Antes eles só eram
  // buscados no clique de "Baixar PDF" — a pior hora possível para depender da
  // rede. No boot a falha é silenciosa (rede ruim ao abrir é comum); ao entrar
  // na tela do orçamento ela vira aviso, ainda dá tempo de atualizar.
  useEffect(()=>{
    const ocioso=window.requestIdleCallback||(f=>setTimeout(f,2500));
    const id=ocioso(()=>{loadPdfLibs({silencioso:true}).catch(()=>{})});
    return()=>{try{(window.cancelIdleCallback||clearTimeout)(id)}catch{}};
  },[]);
  useEffect(()=>{if(view==="quote")loadPdfLibs().catch(()=>{})},[view]);

  const atualizarApp=()=>{window.location.reload()};
  const avisos=<Avisos chunkQuebrado={chunkQuebrado} onAtualizar={atualizarApp} rascunho={view==="editor"?rascunho:null} onRecuperar={()=>recuperarRascunho(rascunho)} onDescartar={descartarRascunho}/>;

  const cloneQ=q=>{const d=q.data;const copia=filtroNoClone(d.items.map(i=>({...i,id:Date.now()+Math.random()})));const nv=d.svcType==="construcao"&&!d.sistemas?paraPadrao(copia,d.disps,0,CAT):{items:copia,disps:d.disps||DISPS_PADRAO,sistemas:d.sistemas||null};setCl({name:"",phone:"",address:"",city:"",cpf:"",rg:"",email:"",birthday:""});setPool(d.pool);setItems(nv.items);setG(d.guar);setCI(d.ci);setPay(d.pay);setTO(d.totOv);setVT(d.vinilT);setST2(d.svcType);const now=new Date();setPN(String(now.getMonth()+1).padStart(2,"0")+"/"+now.getFullYear());setPF(d.poolFmt);setMO(d.mo);setGM(d.gM);setED(d.execDays);setSt(d.stamp||"");setSpa(d.spa||{on:false,length:"2",width:"2",depth:"0.8",side:"top"});setSpaType(d.spaType||{redondo:false,quadrado:true});setWM(d.wMode||"regular");setWalls(d.walls||[]);setExtras(d.extras||[]);setDisps(nv.disps);setSistemas(nv.sistemas);setCustomPos(d.customPos||{});setIncludePlanta(d.includePlanta!==undefined?d.includePlanta:true);setIncludeIso(d.includeIso!==undefined?d.includeIso:true);setIsoView(d.isoView||false);setInvertSide(d.invertSide||false);setFlipH(!!d.flipH);setFlipV(!!d.flipV);setDevHeights(d.devHeights||{retorno:"",hidro:"",drenoQuente:"",retornoQuente:""});setRaloQuenteParede(!!d.raloQuenteParede);setDesenho(d.desenho||null);setMantaAproveita(!!d.mantaAproveita);setMaterialPdf(typeof d.materialPdf==="boolean"?d.materialPdf:null);setShowFormaEd(false);setEditingId(null);setAvisoPreco(null);setTab("cliente");setFbMsg(nv.sistemas&&!d.sistemas?"Clonado no padrão novo: confira as bombas em Custos.":"Orçamento clonado! Preencha os dados do cliente.");setTimeout(()=>setFbMsg(""),3000)};
  // Excluir apaga do aparelho E da nuvem, sem lixeira. O 🗑 fica colado no
  // "Clonar" e, no celular, um toque errado perdia o orçamento do cliente para
  // sempre — era a única ação destrutiva do sistema sem pergunta (zerar o
  // estoque já perguntava).
  const delQ=q=>{
    const quem=q.cN||"cliente sem nome",valor=parseFloat(q.tot)||0;
    if(!window.confirm(`Excluir o orçamento de ${quem}${valor?` (${fmt(valor)})`:""}?\n\nEle some deste aparelho e da nuvem, e não dá para desfazer.`))return;
    const nh=hist.filter(h=>h.id!==q.id);setHist(nh);saveLS(nh);delFS(q.id);setFbMsg("Excluído!");setTimeout(()=>setFbMsg(""),1500);
  };
  const movePipe=(id,stage)=>{
    if(stage==="perdido"){const q=hist.find(h=>h.id===id);if(q){setLostReasonModal({q,days:getDaysSince(q.id),auto:false});return;}}
    // stageSince marca a entrada na etapa — base do "Xd nesta etapa" no card e
    // do tempo medio por etapa no Analytics.
    const nh=hist.map(q=>q.id===id?{...q,status:stage,stageSince:Date.now(),closedDate:stage==="fechou"?new Date().toLocaleDateString("pt-BR"):q.closedDate}:q);setHist(nh);saveLS(nh);const item=nh.find(q=>q.id===id);if(item)saveFS(item);addInteracao(id,"etapa",`Movido para ${PIPE.find(p=>p.id===stage)?.label}`);setFbMsg(`Movido → ${PIPE.find(p=>p.id===stage)?.label}`);setTimeout(()=>setFbMsg(""),2000)};

  // ENTREGA DO ORÇAMENTO → ETAPA + CARIMBO DE DATA
  //
  // Uma entrega de orçamento agora mexe em três coisas de uma vez, sempre
  // juntas: liga a régua de follow-up no bot (quem chama faz isso), grava
  // `sentAt` (a data que ordena a lista) e move o lead para a coluna Orçamento.
  //
  // Antes só a régua ligava. O lead ficava na coluna Lead recebendo "recebeu o
  // orçamento certinho?" do bot, e a etapa só mudava se o Marcos achasse a
  // pessoa numa lista de centenas e movesse na mão.
  //
  // NÃO ANDA PARA TRÁS: quem já está em negociação/fechou só recebe o carimbo
  // de data. Reenviar um PDF para um cliente que já está negociando não pode
  // devolvê-lo para a coluna anterior.
  // Escreve tudo numa passada só, sem reaproveitar o movePipe: os dois montam a
  // lista a partir do `hist` do closure, então encadear os dois faria o segundo
  // sobrescrever o carimbo do primeiro.
  const marcarEntregueNoFunil=(id,origem="enviado")=>{
    const q=hist.find(h=>String(h.id)===String(id));
    if(!q)return;
    const virou=(q.status||"lead")==="lead";
    const agora=Date.now();
    // Primeira entrega ancora a data; reenvio não reescreve (é a mesma regra do
    // quoteSentAt no bot, que também não sobrescreve).
    const nh=hist.map(h=>String(h.id)===String(id)
      ?{...h,sentAt:h.sentAt||agora,lastMoveAt:agora,...(virou?{status:"orcamento",stageSince:agora}:{})}
      :h);
    setHist(nh);saveLS(nh);
    const item=nh.find(h=>String(h.id)===String(id));if(item)saveFS(item);
    const rotulo=origem==="marcado"?"Orçamento marcado como enviado"
      :origem==="baixado"?"Orçamento gerado e baixado (anexar na conversa)"
      :origem==="compartilhado"?"Orçamento compartilhado (WhatsApp)"
      :"Orçamento enviado via WhatsApp";
    addInteracao(id,"orcamento",rotulo);
    setFbMsg(virou?"📄 Orçamento registrado — lead movido para Orçamento":"📄 Orçamento registrado");
    setTimeout(()=>setFbMsg(""),3000);
  };

  // Dias na etapa atual. Sem stageSince (leads anteriores a este campo) só
  // sabemos para quem está em "lead": o id é o timestamp de criação. Nos outros
  // devolve null e a interface omite, em vez de inventar um número.
  const diasNaEtapa=(q)=>{
    const base=q.stageSince||((q.status||"lead")==="lead"&&Number(q.id)>1e12?Number(q.id):null);
    if(!base)return null;
    return Math.max(0,Math.floor((Date.now()-base)/86400000));
  };
  // ── CLASSIFICAÇÃO AUTOMÁTICA DE ETAPA ────────────────────────────────
  //
  // O motor (services/etapaAuto.js) deduz a etapa de cada lead do que o sistema
  // já sabe: orçamento entregue, cliente respondeu depois disso, pediu para
  // parar, sumiu há 45 dias. Aqui isso é aplicado.
  //
  // ⚠️ NÃO REGISTRA INTERAÇÃO. Parece mesquinho e não é: `addInteracao` é a
  // fonte do `getLastContact`, que alimenta o `getDaysSince`. Registrar a
  // reclassificação como interação zeraria o "dias sem contato" de toda a base
  // de uma vez — esvaziando as Tarefas de Hoje e escondendo justamente quem
  // está esperando contato. O rastro fica no `stageLog` do orçamento, que
  // ninguém confunde com "falei com o cliente".
  //
  // O `stageSince` recebe a data do EVENTO (item.quando), não a de agora, para
  // "Xd nesta etapa" e o tempo médio por etapa do Analytics nascerem certos.
  const aplicarEtapas=(itens)=>{
    if(!itens?.length)return;
    const agora=Date.now();
    const porId=new Map(itens.map(i=>[String(i.q.id),i]));
    const nh=hist.map(h=>{
      const item=porId.get(String(h.id));
      if(!item)return h;
      const log=[...(h.stageLog||[]),{de:item.de,para:item.etapa,quando:item.quando||agora,por:"auto",motivo:item.motivo}];
      return {...h,status:item.etapa,stageSince:item.quando||agora,stageLog:log,
        ...(item.etapa==="fechou"?{closedDate:new Date(item.quando||agora).toLocaleDateString("pt-BR")}:{})};
    });
    setHist(nh);saveLS(nh);
    // Uma escrita por lead. São documentos separados no Firestore, não há
    // como agrupar — mas cada uma dispara o listener do bot, então o que
    // protege é o motor não ter deixado passar nada que envie mensagem.
    for(const item of itens){
      const doc=nh.find(h=>String(h.id)===String(item.q.id));
      if(doc)saveFS(doc);
    }
    setFbMsg(itens.length===1?`Movido → ${PIPE.find(p=>p.id===itens[0].etapa)?.label}`:`${itens.length} leads reposicionados no funil`);
    setTimeout(()=>setFbMsg(""),3000);
  };

  // "Não mexer neste lead": guarda a etapa recusada para a sugestão não voltar
  // a cada abertura da tela. Sugestão diferente para o mesmo lead volta a
  // aparecer — a recusa é daquela leitura, não do lead para sempre.
  const ignorarEtapa=(item)=>{
    patchCrmMeta({etapaIgnorar:{[String(item.q.id)]:item.etapa}});
  };

  // Leitura do motor sobre a base inteira. Recalcula quando os orçamentos, as
  // conversas ou as recusas mudam — nunca a cada render.
  const etapasSugeridas=React.useMemo(()=>{
    if(!histLoaded)return {automaticas:[],revisar:[]};
    const r=classificarBase(hist,(q)=>conversaDoLead(q,waConvs,crmVinculos));
    const naoIgnorado=(i)=>crmEtapaIgnorar[String(i.q.id)]!==i.etapa;
    return {automaticas:r.automaticas.filter(naoIgnorado),revisar:r.revisar.filter(naoIgnorado)};
  },[hist,waConvs,crmVinculos,crmEtapaIgnorar,histLoaded]);

  // Trava contra reaplicação. As regras convergem sozinhas (aplicar a etapa faz
  // o motor parar de sugeri-la), mas um erro futuro numa regra viraria um laço
  // de escrita no Firestore rodando sem ninguém olhando. Aqui o mesmo lead não
  // é aplicado duas vezes para a mesma etapa na mesma sessão, aconteça o que
  // acontecer.
  const etapasAplicadasRef=useRef(new Set());
  useEffect(()=>{
    if(!crmEtapaAuto||!histLoaded||!crmMetaLoaded)return;
    const novas=etapasSugeridas.automaticas.filter(i=>!etapasAplicadasRef.current.has(`${i.q.id}:${i.etapa}`));
    if(novas.length===0)return;
    novas.forEach(i=>etapasAplicadasRef.current.add(`${i.q.id}:${i.etapa}`));
    aplicarEtapas(novas);
  },[crmEtapaAuto,histLoaded,crmMetaLoaded,etapasSugeridas]);

  const salvarMotivoPerda=async(q,motivo)=>{const nh=hist.map(h=>h.id===q.id?{...h,status:"perdido",stageSince:Date.now(),...motivo}:h);setHist(nh);saveLS(nh);const item=nh.find(h=>h.id===q.id);if(item)saveFS(item);addInteracao(q.id,"perda",`Marcado como perdido: ${motivo.motivoLabel}`);setFbMsg("❌ Marcado como perdido");setTimeout(()=>setFbMsg(""),2000)};
  useRescueAutomation({hist,crmTags,getDaysSince,patchCrmMeta,ready:histLoaded&&interacoesLoaded&&crmMetaLoaded,onSugerirPerda:(q,days)=>setLostReasonModal({q,days,auto:true})});
  // Abre a conversa com o texto pronto para revisar antes de mandar.
  // Sem conversa no sistema (cliente que nunca falou com o bot), cai no wa.me
  // em vez do antigo "conversa não encontrada", que era um beco sem saída:
  // não dava para mandar mensagem para cliente novo por este caminho.
  const openWA=(phone,msg)=>{
    const num=(phone||"").replace(/\D/g,"");
    if(!num){setFbMsg("⚠️ Sem telefone");setTimeout(()=>setFbMsg(""),2000);return}
    const conv=waConvs.find(c=>mesmoTelefone(c.phone,num));
    if(conv){setTab("whatsapp");setWaChat(conv.phone);if(msg)setWaMsg(msg);return}
    if(openWaMe(num,msg)){setFbMsg("📱 Abrindo no WhatsApp do aparelho");setTimeout(()=>setFbMsg(""),2500)}
    else{setFbMsg("⚠️ Não foi possível abrir o WhatsApp");setTimeout(()=>setFbMsg(""),3000)}
  };
  // Handler dos botões de PDF do pipeline/lista/histórico.
  //
  // MOVE TAMBÉM NO CAMINHO "BAIXADO". A regra antiga só movia com `ok: true`
  // (envio confirmado pelo bot) para não tirar da régua quem não recebeu nada.
  // Só que o caminho normal no desktop é `baixado: true` — e nele o sendOrcWA
  // JÁ chama marcarOrcamentoEnviado, ou seja, a régua de follow-up liga do
  // mesmo jeito. O resultado era o pior dos dois mundos: o cliente recebia
  // "recebeu o orçamento certinho?" do bot e continuava na coluna Lead.
  //
  // Com a régua ligando, a etapa tem que acompanhar. Quem baixou só para
  // revisar desfaz nos dois lugares: "↩️ Desfazer" na tela do orçamento (limpa
  // a régua) e arrastar o card de volta para Lead.
  const enviarOrcamento=async(q)=>{
    const r=await sendOrcWA(q);
    if(r?.ok)marcarEntregueNoFunil(q.id,r.canal==="compartilhado"?"compartilhado":"enviado");
    // Sem telefone o sendOrcWA não liga a régua — então aqui também não move.
    else if(r?.baixado&&(q.data?.client?.phone||"").replace(/\D/g,""))marcarEntregueNoFunil(q.id,"baixado");
    return r;
  };

  const sendOrcWA=async(q)=>{
    const d=q.data;const c=d?.client||{};const inc=(d?.items||[]).filter(i=>i.on);
    const p=d?.pool||{};const pay2=d?.pay||{pixD:5,entPct:50,balPct:50,noFee:5,wFee:12,btcD:15};
    const tot=parseFloat(q.tot)||0;
    const clientName=(c.name||"Cliente").replace(/\s+/g,"_").replace(/[^\w\-]/g,"");
    const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box;-webkit-print-color-adjust:exact!important}body{font-family:'Segoe UI',Arial,sans-serif;background:#fff;padding:16mm;font-size:13px;line-height:1.7;color:#111}@page{size:A4;margin:10mm}.hdr{background:#0a1f44;color:#fff;padding:16px 24px;border-radius:8px;text-align:center;margin-bottom:16px}.hdr h1{font-size:22px;color:#e8b100;margin:0}.info{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px;margin-bottom:12px;font-size:13px}.tbl{width:100%;border-collapse:collapse;margin:12px 0}.tbl th{background:#0055a4;color:#fff;padding:6px 10px;text-align:left;font-size:11px}.tbl td{padding:5px 10px;border-bottom:1px solid #e2e8f0;font-size:12px}.tot{background:linear-gradient(135deg,#0055a4,#003d7a);color:#fff;border-radius:8px;padding:16px;text-align:center;font-size:26px;font-weight:800;margin:16px 0}.ft{text-align:center;font-size:10px;color:#888;margin-top:24px;border-top:1px solid #e2e8f0;padding-top:12px}</style></head><body>
<div class="hdr"><h1>VINIL VALE</h1><div style="font-size:11px;margin-top:4px">Revestimentos e Capas para Piscinas</div><div style="font-size:10px;opacity:.7;margin-top:2px">CNPJ: ${escHtml(CO.cnpj)} · ${escHtml(CO.ph1)} / ${escHtml(CO.ph2)}</div></div>
<div style="font-size:11px;text-align:right;color:#666;margin-bottom:8px">Proposta nº ${escHtml(d?.propNum||"—")} · Válido por 15 dias</div>
<div class="info"><b>Cliente:</b> ${escHtml(c.name||"—")}<br><b>Tel:</b> ${escHtml(c.phone||"—")} · <b>Email:</b> ${escHtml(c.email||"—")}<br><b>End:</b> ${escHtml(c.address||"—")} – ${escHtml(c.city||"—")}</div>
<div class="info"><b>Piscina:</b> ${escHtml(resumoMedidas(d?.poolFmt,{length:p.length||0,width:p.width||0,depth:p.depth||0,triA:p.triA,triB:p.triB,triC:p.triC,diametro:p.diametro},"×"))}m · ${escHtml(d?.poolFmt||"")}<br><b>Vinil:</b> ${escHtml(vinilDesc(d?.vinilT))}${d?.stamp?` · <b>Estampa:</b> ${escHtml(d.stamp)}`:""}</div>
<div style="font-size:14px;font-weight:700;margin:14px 0 8px">Serviços Inclusos</div>
<table class="tbl"><tr><th>Item</th><th>Obs</th><th>Qtd</th></tr>${inc.map(i=>`<tr><td><b>${escHtml(i.n)}</b></td><td style="color:#666;font-style:italic">${escHtml(i.nt||"")}</td><td>${i.q>1?i.q+"x":"1"}</td></tr>`).join("")}</table>
<div class="tot">${fmt(tot)}</div>
<div class="info" style="font-size:12px"><b>Formas de Pagamento:</b><br>${d?.svcType==="construcao"?`📋 Parcelado na obra: ${parcelasDaObra(tot,pay2).map(x=>`${x.pct}% ${x.quando} (<b>${fmt(x.valor)}</b>)`).join(" + ")}<br>💳 Cartão: até ${pay2.noFee}x s/juros`:`💚 Pix/Dinheiro: ${pay2.pixD}% desc. = <b>${fmt(tot*(1-pay2.pixD/100))}</b><br>💳 Cartão: até ${pay2.noFee}x s/juros<br>📋 Parcelado: ${pay2.entPct}% + ${(parseFloat(pay2.midPct)||0)>0?pay2.midPct+"% + ":""}${pay2.balPct}%<br>₿ Bitcoin: ${pay2.btcD}% desc. = <b>${fmt(tot*(1-pay2.btcD/100))}</b>`}</div>
<div style="margin-top:12px;font-size:12px"><b>Prazo de execução:</b> ${escHtml(d?.execDays||"20")} dias úteis${d?.svcType==="revestimento"?" após a medição detalhada":""}</div>
<div class="ft">${escHtml(CO.name)}<br>${escHtml(CO.addr)} · ${escHtml(CO.ph1)} / ${escHtml(CO.ph2)}<br>${escHtml(CO.email)} · ${escHtml(CO.insta)}</div>
<script>window.onload=function(){setTimeout(function(){window.print()},800)}<\/script></body></html>`;
    // Gerar PDF real via iframe oculto + html2canvas + jsPDF
    const iframe=document.createElement("iframe");
    iframe.style.cssText="position:fixed;left:-9999px;top:0;width:780px;height:auto;border:none;visibility:hidden";
    document.body.appendChild(iframe);
    const idoc=iframe.contentDocument||iframe.contentWindow.document;
    idoc.open();idoc.write(html.replace(/<script[\s\S]*?<\/script>/gi,""));idoc.close();
    await new Promise(r=>setTimeout(r,500));
    try{
      const {html2canvas,jsPDF}=await loadPdfLibs();
      const canvas=await html2canvas(idoc.body,{scale:2,useCORS:true,backgroundColor:"#ffffff",logging:false});
      const imgData=canvas.toDataURL("image/jpeg",0.92);
      const pdfW=210,pageW=pdfW-16;
      const imgW=canvas.width,imgH=canvas.height;
      const pageH=pageW*(imgH/imgW);
      const pdfH=297;
      const pdf=new jsPDF({orientation:"p",unit:"mm",format:"a4"});
      if(pageH<=pdfH-16){
        pdf.addImage(imgData,"JPEG",8,8,pageW,pageH);
      }else{
        const totalPages=Math.ceil(pageH/(pdfH-16));
        const sliceH=Math.floor(imgH/totalPages);
        for(let i=0;i<totalPages;i++){
          if(i>0)pdf.addPage();
          const srcY=i*sliceH;const srcHh=Math.min(sliceH,imgH-srcY);
          const c2=document.createElement("canvas");c2.width=imgW;c2.height=srcHh;
          c2.getContext("2d").drawImage(canvas,0,srcY,imgW,srcHh,0,0,imgW,srcHh);
          pdf.addImage(c2.toDataURL("image/jpeg",0.92),"JPEG",8,8,pageW,pageW*(srcHh/imgW));
        }
      }
      const pdfBlob=pdf.output("blob");
      const fileName=`Orcamento_VinilVale_${clientName}.pdf`;
      const telefone=c.phone||"";
      const conv=waConvs.find(cv=>mesmoTelefone(cv.phone,telefone));

      // 1) Canal online: envia o PDF DE VERDADE pelo WhatsApp. Antes esta função
      // só baixava o arquivo, mas quem chamava registrava "Orçamento enviado via
      // WhatsApp" e movia o lead de etapa — falso positivo que tirava o lead da
      // régua de follow-up sem ninguém ter mandado nada.
      if(telefone){
        const base64=await blobParaBase64(pdfBlob);
        const legenda=`Olá ${c.name||""}! Segue o orçamento da Vinil Vale no valor de ${fmt(tot)}. Qualquer dúvida é só chamar aqui.`.replace(/\s+/g," ").trim();
        const env=await sendWAFile({phone:telefone,base64,mimetype:"application/pdf",fileName,caption:legenda,conv});
        if(env.ok){
          document.body.removeChild(iframe);
          setFbMsg("✅ Orçamento enviado pelo WhatsApp!");setTimeout(()=>setFbMsg(""),4000);
          return{ok:true,canal:env.canal};
        }
      }

      // 2) Sem canal: no celular usa o compartilhamento nativo (o usuário escolhe
      // a conversa e o arquivo vai junto).
      const isMobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if(isMobile&&navigator.canShare){
        try{
          const file=new File([pdfBlob],fileName,{type:"application/pdf"});
          if(navigator.canShare({files:[file]})){
            await navigator.share({files:[file],title:"Orçamento Vinil Vale"});
            document.body.removeChild(iframe);
            // Compartilhou = entregou: liga a régua de follow-up.
            const mk=await marcarOrcamentoEnviado(telefone,{nome:c.name});
            setFbMsg(mk.ok?"✅ PDF compartilhado — follow-up ligado":"✅ PDF compartilhado");
            setTimeout(()=>setFbMsg(""),4000);
            return{ok:true,canal:"compartilhado"};
          }
        }catch{/* cancelou o compartilhamento — segue para o download */}
      }

      // 3) Desktop sem canal: baixa o PDF E abre a conversa com o texto pronto.
      // O wa.me não anexa arquivo, então o aviso diz o que falta fazer.
      const url=URL.createObjectURL(pdfBlob);
      const a=document.createElement("a");a.href=url;a.download=fileName;a.style.display="none";
      document.body.appendChild(a);a.click();
      setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url)},1000);
      if(telefone){
        openWaMe(telefone,`Olá ${c.name||""}! Segue o orçamento da Vinil Vale no valor de ${fmt(tot)}.`);
        // Marca a entrega aqui: esse é o caminho normal (baixa e anexa na mão),
        // e sem isso o lead nunca entra na régua de follow-up. Ver o comentário
        // de marcarOrcamentoEnviado em services/wa.js para o porquê e o risco.
        const mk=await marcarOrcamentoEnviado(telefone,{nome:c.name});
        setFbMsg(mk.ok
          ?(mk.mantido
            ?"📥 PDF baixado — anexe na conversa (follow-up já estava ligado)"
            :"📥 PDF baixado — anexe na conversa · follow-up ligado a partir de hoje")
          :"📥 PDF baixado — anexe na conversa (não consegui ligar o follow-up)");
        setTimeout(()=>setFbMsg(""),7000);
      }else{
        setFbMsg("📥 PDF baixado (cliente sem telefone cadastrado)");setTimeout(()=>setFbMsg(""),5000);
      }
      document.body.removeChild(iframe);
      // Não é envio confirmado: quem chama NÃO deve registrar interação.
      return{ok:false,canal:"manual",baixado:true};
    }catch(err){
      setFbMsg("❌ Erro ao gerar PDF");setTimeout(()=>setFbMsg(""),4000);
      document.body.removeChild(iframe);
      return{ok:false,erro:err.message};
    }
  };
  const msgWA=(q)=>{
    const c=q.data?.client||{};const tot=parseFloat(q.tot)||0;
    const msg=`Olá ${c.name||""}! 😊\n\nSegue seu orçamento da *Vinil Vale*:\n\n🏊 *${SVC.find(s=>s.id===q.type)?.label||"Serviço"}*\n📐 Piscina: ${q.ps}m\n${q.stamp?`🎨 Estampa: ${q.stamp}\n`:""}💰 *Valor: ${fmt(tot)}*\n\n📋 Proposta nº ${q.data?.propNum||""}\n⏰ Válido por 15 dias\n\n📎 *Segue o PDF em anexo!*\n\nQualquer dúvida estamos à disposição! 🤙`;
    openWA(c.phone,msg);
  };

  // Auth loading
  if(authLoading)return <div style={{display:"flex",justifyContent:"center",alignItems:"center",minHeight:"100vh",background:`linear-gradient(180deg,${navyDeep},${navy})`}}><div style={{textAlign:"center",color:"#fff"}}><div style={{width:"52px",height:"52px",borderRadius:"12px",background:"rgba(45,212,191,.15)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px",animation:"pulse 1.6s ease infinite"}}><Droplets size={28} color={aguaBright}/></div><div className="vv-display" style={{fontSize:"19px",fontWeight:"800",letterSpacing:"2px",fontStretch:"115%"}}>VINIL VALE</div><div className="vv-display" style={{fontSize:"9px",opacity:.55,marginTop:"5px",letterSpacing:"2.5px",textTransform:"uppercase"}}>Carregando</div></div></div>;

  // Login screen
  if(!user)return <div style={{display:"flex",justifyContent:"center",alignItems:"center",minHeight:"100vh",background:`radial-gradient(ellipse at 70% -10%,rgba(45,212,191,.14),transparent 55%),linear-gradient(180deg,${navyDeep} 0%,${navy} 100%)`,padding:"20px",position:"relative",overflow:"hidden",fontFamily:"'Inter',sans-serif"}}>
    {/* régua métrica no rodapé — assinatura da marca */}
    <div className="vv-ruler" style={{position:"absolute",left:0,right:0,bottom:"26px",color:aguaBright,opacity:.28}}/>
    <div style={{background:"#fff",borderRadius:"10px",padding:"32px",maxWidth:"370px",width:"100%",boxShadow:"0 24px 70px rgba(0,0,0,.45)"}}>
      <div style={{textAlign:"center",marginBottom:"24px"}}>
        <div style={{width:"46px",height:"46px",borderRadius:"10px",background:"rgba(14,156,141,.1)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto"}}><Droplets size={24} color={agua}/></div>
        <div className="vv-display" style={{fontSize:"22px",fontWeight:"800",color:navy,marginTop:"10px",letterSpacing:"2px",fontStretch:"115%"}}>VINIL VALE</div>
        <div className="vv-display" style={{fontSize:"9px",color:"#8399ad",letterSpacing:"2.5px",textTransform:"uppercase",marginTop:"4px"}}>Sistema de Orçamentos · Acesso restrito</div>
        <div className="vv-ruler" style={{color:navy,marginTop:"14px",opacity:.25}}/>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
        <input value={loginEmail} onChange={e=>setLE(e.target.value)} placeholder="E-mail" type="email" autoComplete="username" style={{padding:"11px 14px",border:"1.5px solid #c9d6df",borderRadius:"6px",fontSize:"15px",fontFamily:"inherit",outline:"none"}} onFocus={e=>e.target.style.borderColor=agua} onBlur={e=>e.target.style.borderColor="#c9d6df"}/>
        <input value={loginPass} onChange={e=>setLP(e.target.value)} placeholder="Senha" type="password" autoComplete="current-password" onKeyDown={e=>e.key==="Enter"&&doLogin()} style={{padding:"11px 14px",border:"1.5px solid #c9d6df",borderRadius:"6px",fontSize:"15px",fontFamily:"inherit",outline:"none"}} onFocus={e=>e.target.style.borderColor=agua} onBlur={e=>e.target.style.borderColor="#c9d6df"}/>
        {loginErr&&<div style={{fontSize:"12px",color:"#dc2626",background:"#fef2f2",padding:"9px 11px",borderRadius:"6px"}}>{loginErr}</div>}
        <button onClick={doLogin} style={{padding:"13px",background:agua,color:"#fff",border:"none",borderRadius:"6px",fontSize:"14px",fontWeight:"700",fontFamily:"inherit",cursor:"pointer"}}>Entrar</button>
        <div style={{display:"flex",alignItems:"center",gap:"10px",margin:"4px 0"}}><div style={{flex:1,height:"1px",background:"#e2e8f0"}}/><span style={{fontSize:"10px",color:"#999"}}>ou</span><div style={{flex:1,height:"1px",background:"#e2e8f0"}}/></div>
        <button onClick={doGoogle} style={{padding:"12px",background:"#fff",color:"#333",border:"1.5px solid #d7e0e7",borderRadius:"6px",fontSize:"13px",fontWeight:"600",fontFamily:"inherit",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:"8px",width:"100%"}}>
          <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
          Entrar com Google
        </button>
      </div>
      <div style={{textAlign:"center",marginTop:"16px",fontSize:"10.5px",color:"#8399ad"}}>Seus orçamentos ficam salvos no aparelho e sincronizam na nuvem.</div>
    </div>
  </div>;



  if(view==="quote")return <>{avisos}<QP d={gData()} aviso={avisoPreco&&avisoPreco.id===editingId?avisoPreco:null} autoPositions={autoPositions} onBack={()=>setView("editor")} onEntregue={(origem)=>{if(editingId)marcarEntregueNoFunil(editingId,origem)}} onSave={()=>{setAvisoPreco(null);const d=gData();if(editingId){const existing=hist.find(q=>q.id===editingId);const updated={...existing,data:d,cN:client.name,cC:client.city,tot:String(total),ps:resumoMedidas(poolFmt,pool),type:svcType,stamp};const nh=hist.map(q=>q.id===editingId?updated:q);setHist(nh);saveLS(nh);saveFS(updated);}else{const item={id:Date.now(),date:new Date().toLocaleDateString("pt-BR"),data:d,cN:client.name,cC:client.city,tot:String(total),ps:resumoMedidas(poolFmt,pool),type:svcType,stamp,status:"lead"};const nh=[item,...hist];setHist(nh);saveLS(nh);saveFS(item);setEditingId(item.id);}}}/></>;

  const g2={display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px"};// use className="vv-g2" for responsive

  const curNav=NAV.flatMap(g=>g.items).find(i=>i.id===tab);
  const badgeMap={estoque:lowStockCount};

  return(
    <div className="vv-layout" style={{background:t.bg,color:t.text,transition:"background .3s,color .3s","--accent-strong":t.accentStrong,"--step-fg":t.stepFg,"--step-bd":t.stepBd,"--btn-bg":t.btnBg,"--btn-fg":t.btnFg,"--btn-bd":t.btnBd}}>
      {avisos}
      {/* SIDEBAR OVERLAY (mobile) */}
      <div className={"vv-sidebar-overlay"+(sidebarOpen?" open":"")} onClick={()=>setSidebarOpen(false)}/>

      {/* SIDEBAR */}
      <aside className={"vv-sidebar"+(sidebarOpen?" open":"")} style={{background:`linear-gradient(180deg,${navyDeep},${navy})`,color:"#fff"}}>
        {/* Logo */}
        <div style={{padding:"20px 16px 14px",borderBottom:"1px solid rgba(255,255,255,.08)"}}>
          <div style={{display:"flex",alignItems:"center",gap:"9px"}}>
            <div style={{width:"30px",height:"30px",borderRadius:"7px",background:"rgba(45,212,191,.15)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Droplets size={17} color={aguaBright}/></div>
            <div>
              <div className="vv-display" style={{fontSize:"16px",fontWeight:"800",letterSpacing:"1.5px",fontStretch:"115%"}}>VINIL VALE</div>
              <div className="vv-display" style={{fontSize:"8px",opacity:.5,letterSpacing:"2.2px",textTransform:"uppercase",marginTop:"1px"}}>Orçamentos · {VER}</div>
            </div>
          </div>
          <div className="vv-ruler" style={{color:aguaBright,marginTop:"12px"}}/>
        </div>

        {/* Service type */}
        <div style={{padding:"12px 12px 8px",display:"flex",flexDirection:"column",gap:"4px"}}>
          {SVC.map(sv=><button key={sv.id} onClick={()=>{setST2(sv.id);setPay(p=>({...p,...parcDe(sv.id)}));setItems(aplicarItensVinil(mkItems(sv.id),!!vinilOpt(vinilT).armada,vinilT));setG(mkG(sv.id));setCI(mkCI(sv.id));setSistemas(sv.id==="construcao"?SIS_PADRAO:null);setDisps(sv.id==="construcao"?DISPS_OBRA:DISPS_PADRAO);setED(sv.id==="construcao"?"60 a 90":sv.id==="reforma"?"30 a 45":"15 a 20");setEditingId(null);setAvisoPreco(null);setSidebarOpen(false);}} style={{padding:"8px 12px",borderRadius:"6px",border:"none",background:svcType===sv.id?"rgba(45,212,191,.13)":"transparent",color:svcType===sv.id?aguaBright:"rgba(255,255,255,.75)",fontSize:"11.5px",fontWeight:svcType===sv.id?"700":"400",fontFamily:"inherit",cursor:"pointer",textAlign:"left",display:"flex",alignItems:"center",gap:"8px"}}><sv.lucide size={14}/> {sv.label}</button>)}
        </div>

        {/* Nav items */}
        <nav style={{flex:1,overflowY:"auto",padding:"4px 8px"}}>
          {NAV.map(g=><div key={g.group}>
            <div className="vv-nav-group" style={{color:"rgba(255,255,255,.45)"}}>{g.group}</div>
            {g.items.map(n=><button key={n.id} className={"vv-nav-item"+(tab===n.id?" active":"")} onClick={()=>{setTab(n.id);setSidebarOpen(false);}} style={{background:tab===n.id?"rgba(255,255,255,.08)":"transparent",color:tab===n.id?aguaBright:"rgba(255,255,255,.7)"}}>
              <n.lucide size={16} strokeWidth={tab===n.id?2.4:1.8} style={{width:"22px",flexShrink:0}}/>
              <span>{n.label}</span>
              {badgeMap[n.id]>0&&<span className="vv-badge">{badgeMap[n.id]}</span>}
            </button>)}
          </div>)}
        </nav>

        {/* User + logout */}
        <div style={{padding:"12px 16px",borderTop:"1px solid rgba(255,255,255,.08)",display:"flex",alignItems:"center",gap:"8px"}}>
          <div style={{flex:1,overflow:"hidden"}}><div style={{fontSize:"11.5px",fontWeight:"600",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{user?.email?.split("@")[0]}</div><div style={{fontSize:"9px",opacity:.5}}>{user?.email}</div></div>
          <DarkToggle dark={dark} onToggle={()=>setDark(p=>!p)}/>
          <button onClick={doLogout} aria-label="Sair da conta" style={{background:"rgba(255,255,255,.08)",border:"none",borderRadius:"6px",padding:"6px 8px",color:"#fff",cursor:"pointer",display:"flex",alignItems:"center"}}><LogOut size={13}/></button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="vv-main">
        {/* TOP BAR */}
        <div className="vv-topbar" style={{background:t.card,borderColor:t.cardBorder,"--border":t.cardBorder}}>
          <div style={{flex:1,display:"flex",alignItems:"center",gap:"7px",minWidth:0,overflow:"hidden"}}>
            <span className="vv-display" style={{color:t.textMuted,fontSize:"9.5px",textTransform:"uppercase",letterSpacing:"1.2px",fontWeight:"700",whiteSpace:"nowrap"}}>{SVC.find(s=>s.id===svcType)?.label}</span>
            <span style={{color:t.textMuted}}>›</span>
            <span style={{fontSize:"13px",fontWeight:"700",color:t.text,display:"flex",alignItems:"center",gap:"5px",whiteSpace:"nowrap"}}>{curNav&&<curNav.lucide size={14} color={t.accentStrong}/>}{curNav?.label}</span>
          </div>
          {fbMsg&&<span style={{background:"#dcfce7",color:"#166534",padding:"4px 10px",borderRadius:"6px",fontSize:"11px",fontWeight:"600",whiteSpace:"nowrap"}}>{fbMsg}</span>}
          <div className="vv-sync" title={pendCount===0?"Todos os orçamentos estão na nuvem":pendCount+" alteração(ões) aguardando conexão"} style={pendCount===0?{background:t.tabActive,color:t.accentStrong}:{background:goldL,color:"#8a6d00"}}>
            {pendCount===0?<Cloud size={13}/>:<RefreshCw size={13} style={{animation:"vv-spin 1.6s linear infinite"}}/>}
            <span>{pendCount===0?"Sincronizado":pendCount+" pendente"+(pendCount>1?"s":"")}</span>
          </div>
          <Btn onClick={save}><Save size={13}/> Salvar</Btn>
          <Btn onClick={()=>setView("quote")} style={{background:agua,color:"#fff",border:"none",fontWeight:"700"}}><FileText size={13}/> Orçamento</Btn>
        </div>

        {/* CONTENT */}
        <div className={"vv-content"+(EDITOR_TABS.includes(tab)?" pad-taxi":"")+(tab==="whatsapp"?" vv-wide":"")}>
        {/* PREÇO QUE MUDOU desde que o orçamento foi salvo (motor/orcamento.js,
            precoMudou). Não mexe em número nenhum sozinho: mostra os dois e
            deixa escolher — "Manter" grava o salvo no valor final. */}
        {EDITOR_TABS.includes(tab)&&avisoPreco&&avisoPreco.id===editingId&&<div style={{background:"#fffbeb",border:"1px solid #f59e0b",borderRadius:"8px",padding:"10px 12px",marginBottom:"12px",fontSize:"11.5px",color:"#78350f",lineHeight:1.5}}>
          <div>⚠ Este orçamento foi salvo por <b>{fmt(avisoPreco.salvo)}</b>. Com a conta de hoje ele dá <b>{fmt(avisoPreco.agora)}</b> ({avisoPreco.agora>avisoPreco.salvo?"+":"−"}{fmt(Math.abs(avisoPreco.agora-avisoPreco.salvo))}).</div>
          <div style={{fontSize:"10.5px",marginTop:"2px"}}>Se o cliente já recebeu o PDF, mantenha o valor salvo — senão o próximo PDF sai com outro preço.</div>
          <div style={{display:"flex",gap:"6px",marginTop:"8px",flexWrap:"wrap"}}>
            <button onClick={()=>{setTO(avisoPreco.salvo.toFixed(2).replace(".",","));setAvisoPreco(null);setFbMsg("Valor salvo mantido no orçamento");setTimeout(()=>setFbMsg(""),2500)}} style={{padding:"6px 12px",borderRadius:"6px",border:"none",background:"#b45309",color:"#fff",fontSize:"11px",fontWeight:"700",cursor:"pointer",fontFamily:"inherit"}}>Manter {fmt(avisoPreco.salvo)}</button>
            <button onClick={()=>setAvisoPreco(null)} style={{padding:"6px 12px",borderRadius:"6px",border:"1px solid #f59e0b",background:"transparent",color:"#78350f",fontSize:"11px",fontWeight:"700",cursor:"pointer",fontFamily:"inherit"}}>Usar o valor de hoje</button>
          </div>
        </div>}
        {/* STEPPER do orçamento */}
        {EDITOR_TABS.includes(tab)&&<div className="vv-stepper">
          {NAV[0].items.map((n,i)=><button key={n.id} className={"vv-step"+(tab===n.id?" active":"")} onClick={()=>setTab(n.id)}>{i+1}. {n.label}</button>)}
        </div>}
        {/* CLIENTE */}
        {tab==="cliente"&&<Card t={t}><ST icon="👤">Dados do Cliente</ST>
          <div style={{display:"flex",gap:"10px",marginBottom:"10px"}}><Inp label="Proposta" value={propNum} onChange={setPN} placeholder="03/26" style={{flex:"0 0 90px"}} t={t}/><Inp label="Nome completo *" value={client.name} onChange={v=>{uc("name")(v);if(v.trim())setFieldErrors(e=>({...e,clientName:false}))}} placeholder="Nome" style={{flex:1}} t={t} error={fieldErrors.clientName}/></div>
          <div className="vv-g2" style={g2}><Inp label="WhatsApp" value={client.phone} onChange={uc("phone")} placeholder="(13) 99999-9999" t={t}/><Inp label="Email" value={client.email} onChange={uc("email")} placeholder="email@email.com" t={t}/><Inp label="Endereço" value={client.address} onChange={uc("address")} placeholder="Rua, nº, bairro" t={t}/><Inp label="Cidade" value={client.city} onChange={uc("city")} placeholder="Registro-SP" t={t}/><Inp label="CPF/CNPJ" value={client.cpf} onChange={uc("cpf")} placeholder="000.000.000-00" t={t}/><Inp label="RG" value={client.rg} onChange={uc("rg")} t={t}/><Inp label="Nascimento" value={client.birthday} onChange={uc("birthday")} placeholder="DD/MM/AAAA" t={t}/></div>
        </Card>}

        {/* PISCINA */}
        {tab==="piscina"&&<Card t={t}><ST icon="🏊">Piscina</ST>
          {poolFmt==="Oval"
            ?<div className="vv-pool-grid" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"10px"}}>
                <Inp label="Diâm. maior (m) *" value={pool.length} onChange={up("length")} t={t} error={fieldErrors.length}/>
                <Inp label="Diâm. menor (m) *" value={pool.width} onChange={up("width")} t={t} error={fieldErrors.width}/>
                <Inp label="Prof. (m) *" value={pool.depth} onChange={up("depth")} t={t} error={fieldErrors.depth}/>
                <Inp label="Raso (m)" value={pool.depthMin||""} onChange={up("depthMin")} t={t}/>
                <Inp label="Fundo (m)" value={pool.depthMax||""} onChange={up("depthMax")} t={t}/>
              </div>
            :poolFmt==="Oitavada"
            ?<div className="vv-pool-grid" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"10px"}}>
                <Inp label="Comp. total (m) *" value={pool.length} onChange={up("length")} t={t} error={fieldErrors.length}/>
                <Inp label="Larg. total (m) *" value={pool.width} onChange={up("width")} t={t} error={fieldErrors.width}/>
                <Inp label="Chanfro (m) *" value={pool.chanfro||""} onChange={up("chanfro")} t={t}/>
                <Inp label="Prof. (m) *" value={pool.depth} onChange={up("depth")} t={t} error={fieldErrors.depth}/>
                <Inp label="Raso (m)" value={pool.depthMin||""} onChange={up("depthMin")} t={t}/>
                <Inp label="Fundo (m)" value={pool.depthMax||""} onChange={up("depthMax")} t={t}/>
              </div>
            :poolFmt==="Circular"
            // CIRCULAR: quem descreve e o DIAMETRO; comprimento e largura sao
            // o proprio diametro e ficam fora da tela para ninguem digitar dois
            // numeros que tem de ser iguais.
            ?<div className="vv-pool-grid" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"10px"}}><Inp label="Diâmetro (m) *" value={pool.diametro||""} onChange={up("diametro")} t={t} placeholder="4,00" error={fieldErrors.diametro}/><Inp label="Prof. (m) *" value={pool.depth} onChange={up("depth")} t={t} error={fieldErrors.depth}/><Inp label="Raso (m)" value={pool.depthMin||""} onChange={up("depthMin")} t={t}/><Inp label="Fundo (m)" value={pool.depthMax||""} onChange={up("depthMax")} t={t}/></div>
            :poolFmt==="Triangular"
            // TRIANGULAR: comprimento e largura nao querem dizer nada aqui —
            // quem descreve a piscina sao os tres lados, no quadro abaixo. A
            // PROFUNDIDADE continua obrigatoria: sem ela, parede e volume dao
            // zero (foi o que aconteceu na simulacao de 22/09).
            ?<div className="vv-pool-grid" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"10px"}}><Inp label="Prof. (m) *" value={pool.depth} onChange={up("depth")} t={t} error={fieldErrors.depth}/><Inp label="Raso (m)" value={pool.depthMin||""} onChange={up("depthMin")} t={t}/><Inp label="Fundo (m)" value={pool.depthMax||""} onChange={up("depthMax")} t={t}/></div>
            :<div className="vv-pool-grid" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"10px"}}><Inp label="Comp. (m) *" value={pool.length} onChange={up("length")} t={t} error={fieldErrors.length}/><Inp label="Larg. (m) *" value={pool.width} onChange={up("width")} t={t} error={fieldErrors.width}/><Inp label="Prof. (m) *" value={pool.depth} onChange={up("depth")} t={t} error={fieldErrors.depth}/><Inp label="Raso (m)" value={pool.depthMin||""} onChange={up("depthMin")} t={t}/><Inp label="Fundo (m)" value={pool.depthMax||""} onChange={up("depthMax")} t={t}/></div>
          }
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"10px",marginTop:"10px"}}><Sel label="Formato" value={poolFmt} onChange={setPF} options={PFMT} t={t}/></div>
          {poolFmt==="Com prainha"&&<div style={{marginTop:"10px",background:t.sectionBg,borderRadius:"8px",padding:"10px",border:`1px solid ${t.cardBorder}`}}>
            <div style={{fontSize:"10px",fontWeight:"700",color:blue,marginBottom:"8px"}}>Prainha</div>
            <div className="vv-pool-grid" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"10px"}}>
              <Inp label="Comp. da prainha (m)" value={pool.prainhaComp||""} onChange={up("prainhaComp")} t={t} placeholder="1,50"/>
              <Inp label="Prof. da prainha (m)" value={pool.prainhaProf||""} onChange={up("prainhaProf")} t={t} placeholder="0,30"/>
            </div>
            <div style={{fontSize:"8.5px",color:t.textMuted,marginTop:"6px",lineHeight:1.45}}>
              {/* Com degraus antes, a prainha não começa na borda: o que sobra de
                  fundo sai do pontaCfg (achado no teste local de 24/10 — dizia
                  6,50 m com 5,90 m de verdade). Sem degrau, o texto é o antigo. */}
              {(pool.degraus||[]).length?"Comprimento = só a parte plana da prainha, sem os degraus (cada degrau soma o avanço dele)":"Comprimento = quanto a prainha avança da borda rasa antes de cair para a parte funda"} ({(()=>{const n=v=>parseFloat(String(v??"").replace(",","."))||0;const comD=(pool.degraus||[]).length>0;
                if(!(n(pool.prainhaComp)>0))return comD?"vazio = só os degraus, sem prainha":"deixe vazio para a prainha ficar só ilustrativa, sem entrar no cálculo";
                if(comD){const pc=pontaCfg(pool,poolFmt,n(pool.length),n(pool.width),ar.depthInfo?.avg||n(pool.depth));return pc&&!pc.erro?`com os degraus, sobram ${Math.max(0,n(pool.length)-pc.fim).toFixed(2)}m de parte funda`:"com os degraus, veja o aviso abaixo";}
                return `sobram ${Math.max(0,n(pool.length)-n(pool.prainhaComp)).toFixed(2)}m de parte funda`;})()}).
              Preenchido, entra no chão, nas paredes e no volume: a lâmina sobre a prainha usa a profundidade informada e ganha o degrau de descida.
            </div>
            {/* DEGRAUS DA PONTA (24/10/2026) — "dois, três degraus com níveis
                diferentes e depois vem uma prainha". Cada degrau: avanço (a
                pisada, no sentido do comprimento) e profundidade da BORDA até o
                piso dele. Sempre de uma lateral à outra: o bloco de canto saiu
                em 26/10 ("apenas os degraus inteiriços"). Conta em motor/niveis.js. */}
            <div style={{marginTop:"10px",paddingTop:"9px",borderTop:`1px dashed ${t.cardBorder}`}}>
              <div style={{fontSize:"10px",fontWeight:"700",color:blue,marginBottom:"8px"}}>Degraus da ponta</div>
              <LinhasDegrau linhas={pool.degraus} campoA="avanco" rotA="avanço" phA="0,30" phP="0,20" t={t} blue={blue}
                onChange={v=>setPool(p=>({...p,degraus:v}))}/>
              {(pool.degraus||[]).length>0&&(()=>{
                const n=v=>parseFloat(String(v??"").replace(",","."))||0;
                const temPrai=n(pool.prainhaComp)>0;
                const Dv=ar.depthInfo?.avg||n(pool.depth);
                const pc=pontaCfg(pool,poolFmt,n(pool.length),n(pool.width),Dv);
                return <div style={{marginTop:"10px"}}>
                  {temPrai&&<div>
                    <div style={{fontSize:"9px",fontWeight:"600",color:t.textMuted,marginBottom:"4px"}}>Onde ficam os degraus</div>
                    <Escolha t={t} blue={blue} valor={pool.degrausPos==="depois"?"depois":"antes"} onChange={v=>setPool(p=>({...p,degrausPos:v}))}
                      opcoes={[["antes","Antes da prainha"],["depois","Depois (descendo ao fundo)"]]}/>
                  </div>}
                  <div style={{fontSize:"8.5px",color:pc?.erro?"#dc2626":t.textMuted,fontWeight:pc?.erro?"700":"400",marginTop:"6px",lineHeight:1.45}}>
                    {pc?.erro?`⚠ ${pc.erro}`
                      :pc?`${textoPonta(pc)} — sobram ${Math.max(0,n(pool.length)-pc.fim).toFixed(2).replace(".",",")} m de fundo. Cada nível vai de uma lateral à outra. Profundidade = da BORDA até o piso de cada nível, como a prainha.`
                      :"Preencha avanço e profundidade de cada degrau."}
                  </div>
                </div>;
              })()}
            </div>
          </div>}
          {poolFmt==="Triangular"&&<div style={{marginTop:"10px",background:t.sectionBg,borderRadius:"8px",padding:"10px",border:`1px solid ${t.cardBorder}`}}>
            <div style={{fontSize:"10px",fontWeight:"700",color:blue,marginBottom:"8px"}}>Lados do triângulo</div>
            <div className="vv-pool-grid" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"10px"}}>
              <Inp label="Lado A (m)" value={pool.triA||""} onChange={up("triA")} t={t} placeholder="4,10"/>
              <Inp label="Lado B (m)" value={pool.triB||""} onChange={up("triB")} t={t} placeholder="3,10"/>
              <Inp label="Lado C (m)" value={pool.triC||""} onChange={up("triC")} t={t} placeholder="2,80"/>
            </div>
            {(()=>{
              const n=v=>parseFloat(String(v??"").replace(",","."))||0;
              const g=geometriaTriangular({a:n(pool.triA),b:n(pool.triB),c:n(pool.triC),prof:n(pool.depth),
                banco:pool.bancoOn?{larg:n(pool.bancoLarg),prof:n(pool.bancoProf)}:null});
              const f2=x=>x.toFixed(2).replace(".",",");
              if(!n(pool.triA)||!n(pool.triB)||!n(pool.triC))
                return <div style={{fontSize:"8.5px",color:t.textMuted,marginTop:"6px"}}>Meça os três lados por fora. O banco dos três lados entra no quadro abaixo.</div>;
              if(!n(pool.depth))
                return <div style={{fontSize:"8.5px",color:"#dc2626",marginTop:"6px",fontWeight:"700"}}>⚠ Falta a PROFUNDIDADE (campo acima): sem ela a parede e o volume saem zerados.</div>;
              if(!g)return <div style={{fontSize:"8.5px",color:"#dc2626",marginTop:"6px",fontWeight:"700"}}>⚠ Esses três lados não fecham um triângulo — confira a medida.</div>;
              if(g.erro)return <div style={{fontSize:"8.5px",color:"#b45309",marginTop:"6px",fontWeight:"700"}}>⚠ {g.erro}</div>;
              return <div style={{fontSize:"8.5px",color:t.textMuted,marginTop:"6px",lineHeight:1.45}}>
                Lâmina {f2(g.areas.lamina)}m² · perímetro {f2(g.perimetro)}m{g.temBanco?` · pé do banco ${g.internos.map(f2).join(" / ")}m — o espelho é bem mais curto que a parede` :""}
                {g.temBanco?` · piso do fundo ${f2(g.areas.fundo)}m²`:""} · banco cabe até {f2(g.bancoMaximo)}m
              </div>;
            })()}
          </div>}
          {/* BANCO LATERAL — a regua de assento que corre a lateral inteira.
              Fica ao lado da prainha de proposito: sao as duas pecas de
              alvenaria que mudam area e volume, e o usuario pensa nas duas no
              mesmo momento. Nasce DESLIGADO: orcamento antigo abre igual. */}
          {(FORMATOS_COM_BANCO.includes(poolFmt)||["Triangular","Circular","Oitavada"].includes(poolFmt))&&<div style={{marginTop:"10px",background:t.sectionBg,borderRadius:"8px",padding:"10px",border:`1px solid ${t.cardBorder}`}}>
            <label style={{display:"flex",alignItems:"center",gap:"7px",cursor:"pointer",marginBottom:pool.bancoOn?"8px":0}}>
              <input type="checkbox" checked={!!pool.bancoOn} onChange={e=>setPool(p=>({...p,bancoOn:e.target.checked}))} style={{width:"15px",height:"15px",accentColor:blue,cursor:"pointer"}}/>
              <span style={{fontSize:"10px",fontWeight:"700",color:blue}}>{poolFmt==="Triangular"?"Banco nos três lados":poolFmt==="Circular"?"Banco em volta (circular)":poolFmt==="Oitavada"?"Banco nas oito paredes":(pool.bancoDegraus||[]).length?"Escada lateral (de ponta a ponta)":"Banco lateral (de ponta a ponta)"}</span>
            </label>
            {pool.bancoOn&&<>
              <div className="vv-pool-grid" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"10px"}}>
                <Inp label={(pool.bancoDegraus||[]).length&&FORMATOS_COM_BANCO.includes(poolFmt)?"D1 · largura (m)":"Largura do banco (m)"} value={pool.bancoLarg||""} onChange={up("bancoLarg")} t={t} placeholder="0,45"/>
                <Inp label={(pool.bancoDegraus||[]).length&&FORMATOS_COM_BANCO.includes(poolFmt)?"D1 · prof. (m)":"Prof. do banco (m)"} value={pool.bancoProf||""} onChange={up("bancoProf")} t={t} placeholder="0,40"/>
                {!["Triangular","Circular","Oitavada"].includes(poolFmt)&&<div>
                  <div style={{fontSize:"9px",fontWeight:"600",color:t.textMuted,marginBottom:"4px"}}>Lado (como aparece na planta)</div>
                  <div style={{display:"flex",gap:"6px"}}>
                    {[["cima","Em cima"],["baixo","Embaixo"]].map(([ld,rot])=><button key={ld} type="button" onClick={()=>setPool(p=>({...p,bancoLado:ld}))}
                      style={{flex:1,padding:"7px 4px",fontSize:"9.5px",fontWeight:"700",fontFamily:"inherit",borderRadius:"6px",cursor:"pointer",
                        border:"1.5px solid "+((pool.bancoLado||"cima")===ld?blue:t.cardBorder),
                        background:(pool.bancoLado||"cima")===ld?blue:"transparent",
                        color:(pool.bancoLado||"cima")===ld?"#fff":t.textSec}}>{rot}</button>)}
                  </div>
                </div>}
              </div>
              {(()=>{
                // REDONDA e OITAVADA: diz até onde o banco cabe e, se não couber,
                // o porquê — antes o banco sumia da conta sem aviso nenhum. (O
                // triângulo já mostra isso no quadro dos lados.)
                if(poolFmt==="Circular"||poolFmt==="Oitavada"){
                  const n=v=>parseFloat(String(v??"").replace(",","."))||0;
                  const D=ar.depthInfo?.avg||n(pool.depth),bl=n(pool.bancoLarg),bp=n(pool.bancoProf);
                  const cont=poolFmt==="Oitavada"?contornoOitavada(n(pool.length),n(pool.width),n(pool.chanfro)):null;
                  const erro=poolFmt==="Circular"
                    ?erroBancoRedondo(n(pool.diametro),bl,bp,D)
                    :(cont?geometriaComBanco({contorno:cont,prof:D,banco:{larg:bl,prof:bp}})?.erro:null)||null;
                  const max=poolFmt==="Circular"
                    ?bancoMaximoRedondo(n(pool.diametro))
                    :(cont?geometriaComBanco({contorno:cont,prof:D})?.bancoMaximo:0)||0;
                  return <div style={{fontSize:"8.5px",color:erro?"#b45309":t.textMuted,marginTop:"6px",lineHeight:1.45}}>
                    {erro?`⚠ ${erro}`:`Profundidade = da BORDA da piscina até o assento. ${max>0?`O banco cabe até ${max.toFixed(2).replace(".",",")} m de largura. `:""}Deixe vazio para o banco ficar só ilustrativo, sem entrar no cálculo.`}
                  </div>;
                }
                if(poolFmt==="Triangular")return null;
                // ESCADA LATERAL (24/10/2026): os degraus que vêm depois do banco,
                // cada um mais fundo e mais para dentro da piscina.
                const nE=v=>parseFloat(String(v??"").replace(",","."))||0;
                if((pool.bancoDegraus||[]).length){
                  const be=bancoCfg(pool,poolFmt,nE(pool.length),nE(pool.width),ar.depthInfo?.avg||nE(pool.depth));
                  return <div style={{marginTop:"8px"}}>
                    <LinhasDegrau linhas={pool.bancoDegraus} campoA="larg" rotA="largura" phA="0,30" phP="0,40" inicio={2} t={t} blue={blue}
                      onChange={v=>setPool(p=>({...p,bancoDegraus:v}))}/>
                    <div style={{fontSize:"8.5px",color:be?.erro?"#dc2626":t.textMuted,fontWeight:be?.erro?"700":"400",marginTop:"6px",lineHeight:1.45}}>
                      {be?.erro?`⚠ ${be.erro}`:be?.medida?`${textoBanco(be)}${be.sobreTrechoFundo?" (começa depois da ponta rasa)":""}. Largura = quanto cada degrau avança para dentro; profundidade = da BORDA até o piso do degrau.`:"Preencha largura e profundidade do 1º degrau (acima) e de cada degrau seguinte."}
                    </div>
                  </div>;
                }
                const bcfg=bancoCfg(pool,poolFmt,parseFloat(String(pool.length||"").replace(",","."))||0,parseFloat(String(pool.width||"").replace(",","."))||0,parseFloat(String(pool.depth||"").replace(",","."))||0);
                return <div style={{fontSize:"8.5px",color:bcfg?.aviso?"#b45309":t.textMuted,marginTop:"6px",lineHeight:1.45}}>
                  {bcfg?.aviso
                    ?`⚠ ${bcfg.aviso}`
                    :bcfg?.medida
                      ?`Assento a ${bcfg.prof.toFixed(2).replace(".",",")}m da borda, bloco de ${bcfg.altura.toFixed(2).replace(".",",")}m de altura, correndo ${bcfg.comprimento.toFixed(2).replace(".",",")}m${bcfg.sobreTrechoFundo?" (para no degrau da prainha)":""}. Entra no volume e nas paredes; o topo do assento devolve o chão que o banco tapa.`
                      :"Profundidade = da BORDA da piscina até o assento, medida igual à da prainha (o vinil sobe até a borda, não tem lâmina de água na conta). Deixe vazio para o banco ficar só ilustrativo, sem entrar no cálculo."}
                  {FORMATOS_COM_BANCO.includes(poolFmt)&&<div style={{marginTop:"8px"}}>
                    <button type="button" onClick={()=>setPool(p=>({...p,bancoDegraus:[{larg:"",prof:""}]}))} style={{padding:"6px 12px",fontSize:"10px",fontWeight:"700",fontFamily:"inherit",borderRadius:"6px",cursor:"pointer",border:`1.5px solid ${blue}55`,background:"transparent",color:blue}}>+ Degrau (vira escada lateral)</button>
                  </div>}
                </div>;
              })()}
            </>}
          </div>}
          {/* Prainha do desenho livre (Personalizado) — vale para ponta reta ou arredondada */}
          {desenho&&(desenho.vertices||[]).length>=3&&(()=>{
            const fP=achaPrainha(desenho);
            const cur=lePrainha(desenho,fP);
            const profAtual=fP?(fP.profundidadeM??0.3):0.3;
            const aplica=(lado,avanco,prof)=>{
              const nova=montaPrainha(desenho,lado,avanco,prof);
              if(!nova)return;
              setDesenho(d=>{
                const fs=d.formas||[];
                const i=fs.findIndex(f=>f.tipo==="prainha");
                if(i<0)return{...d,formas:[...fs,{...nova,id:`p${Date.now().toString(36)}`}]};
                return{...d,formas:fs.map((f,j)=>j===i?{...f,...nova}:f)};
              });
            };
            return <div style={{marginTop:"10px",background:t.sectionBg,borderRadius:"8px",padding:"10px",border:`1px solid ${t.cardBorder}`}}>
              <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"8px"}}>
                <span style={{fontSize:"10px",fontWeight:"700",color:blue}}>Prainha do desenho</span>
                {fP
                  ?<button onClick={()=>setDesenho(d=>({...d,formas:(d.formas||[]).filter(f=>f.tipo!=="prainha")}))} style={{marginLeft:"auto",padding:"3px 9px",fontSize:"9px",fontWeight:"700",borderRadius:"5px",border:"1.5px solid #ef4444",background:"transparent",color:"#ef4444",cursor:"pointer"}}>✕ Remover prainha</button>
                  :<button onClick={()=>aplica("baixo",1.5,0.3)} style={{marginLeft:"auto",padding:"3px 9px",fontSize:"9px",fontWeight:"700",borderRadius:"5px",border:"1.5px solid #16a34a",background:"transparent",color:"#16a34a",cursor:"pointer"}}>+ Adicionar prainha</button>}
              </div>
              {fP&&<>
                <div className="vv-pool-grid" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"10px"}}>
                  <NumIn key={`av${fP.id}`} label="Avanço (m)" valor={cur.avanco} onCommit={n=>aplica(cur.lado,n,profAtual)} t={t} placeholder="1,50"/>
                  <NumIn key={`pr${fP.id}`} label="Prof. da prainha (m)" valor={profAtual} onCommit={n=>aplica(cur.lado,cur.avanco,n)} t={t} placeholder="0,30"/>
                  <Sel label="Parede" value={{esquerda:"Esquerda",direita:"Direita",cima:"Cima",baixo:"Baixo"}[cur.lado]} onChange={lb=>aplica({Esquerda:"esquerda",Direita:"direita",Cima:"cima",Baixo:"baixo"}[lb],cur.avanco,profAtual)} options={["Esquerda","Direita","Cima","Baixo"]} t={t}/>
                </div>
                <div style={{fontSize:"8.5px",color:t.textMuted,marginTop:"6px",lineHeight:1.45}}>
                  Avanço = quanto a prainha entra na piscina antes de cair para a parte funda. Ela é aparada pelo contorno, então acompanha parede reta ou arredondada (Romana, Feijão, cantos curvos) sem deixar vão. Chão, paredes e volume já saem calculados do desenho real. Para posicionar livre, use o editor de desenho abaixo.
                </div>
              </>}
            </div>;
          })()}

          {/* MODELOS DE PISCINA — galeria + editor de desenho livre */}
          <div style={{marginTop:"14px",background:t.sectionBg,borderRadius:"10px",padding:"12px",border:`1px solid ${t.cardBorder}`}}>
            <div style={{display:"flex",alignItems:"center",gap:"8px",flexWrap:"wrap",marginBottom:"8px"}}>
              <label style={{fontFamily:"'Archivo',sans-serif",fontSize:"10px",fontWeight:"700",color:t.textSec,textTransform:"uppercase",letterSpacing:".7px"}}>Modelos de Piscina</label>
              {desenho&&<span style={{fontSize:"9px",fontWeight:"700",color:"#16a34a",background:"#16a34a18",padding:"2px 8px",borderRadius:"10px"}}>✓ desenho ativo — áreas reais no cálculo</span>}
              {desenho&&<div style={{marginLeft:"auto",display:"flex",gap:"6px"}}>
                <button onClick={()=>setShowFormaEd(v=>!v)} style={{padding:"4px 10px",borderRadius:"7px",border:`1.5px solid ${blue}`,background:showFormaEd?blue:"transparent",color:showFormaEd?"#fff":blue,fontSize:"10px",fontWeight:"700",cursor:"pointer"}}>{showFormaEd?"Fechar editor":"✏️ Editar desenho"}</button>
                <button onClick={()=>{setDesenho(null);setShowFormaEd(false);setFbMsg("Desenho removido — cálculo paramétrico");setTimeout(()=>setFbMsg(""),2500)}} style={{padding:"4px 10px",borderRadius:"7px",border:`1.5px solid ${t.cardBorder}`,background:"transparent",color:t.textSec,fontSize:"10px",fontWeight:"600",cursor:"pointer"}}>✕ Remover</button>
              </div>}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(94px,1fr))",gap:"8px"}}>
              {MODELOS.map(mo=>{
                const mL=parseFloat(pool.length)||8,mW=parseFloat(pool.width)||4;
                const dm=mo.build(mL,mW);
                return <button key={mo.id} onClick={()=>{setDesenho(mo.build(mL,mW));setShowFormaEd(true);if(!["Personalizado"].includes(poolFmt))setPF("Personalizado");setFbMsg("Modelo aplicado! Ajuste no editor abaixo");setTimeout(()=>setFbMsg(""),2500)}} style={{padding:"8px 6px 6px",borderRadius:"9px",border:`1.5px solid ${t.cardBorder}`,background:t.card,cursor:"pointer",textAlign:"center"}}>
                  <MiniForma desenho={dm} dark={dark}/>
                  <div style={{fontSize:"8.5px",fontWeight:"700",color:t.textSec,marginTop:"4px",lineHeight:1.2}}>{mo.nome}</div>
                </button>;
              })}
            </div>
            <div style={{fontSize:"9px",color:t.textMuted,marginTop:"8px"}}>Toque num modelo para aplicar com as medidas atuais (C×L). Depois ajuste vértices, prainha, spa e escada no editor — chão, paredes e volume passam a ser calculados do desenho real.</div>
            {desenho&&showFormaEd&&<div style={{marginTop:"12px"}}>
              <FormaEditor desenho={desenho} profundidade={ar.depthInfo.avg||1.4} onChange={setDesenho} t={t} dark={dark}/>
            </div>}
          </div>
          {poolFmt==="Com Spa"&&<div style={{marginTop:"10px",background:"#fef9e7",borderRadius:"8px",padding:"12px",border:`1px solid #e8b10055`}}>
            <div style={{fontSize:"10px",fontWeight:"700",color:blue,marginBottom:"8px"}}>🌊 Configuração dos Spas</div>
            {/* SPA QUADRADO */}
            <div style={{marginBottom:"10px",background:spaType.quadrado?"#fff":"transparent",borderRadius:"6px",padding:"8px",border:`1px solid ${spaType.quadrado?blue+"44":"#e2e8f0"}`}}>
              <label style={{display:"flex",alignItems:"center",gap:"6px",cursor:"pointer",fontSize:"11px",fontWeight:"600",color:spaType.quadrado?blue:t.textMuted,marginBottom:spaType.quadrado?"8px":"0"}}><button onClick={()=>setSpaType(p=>({...p,quadrado:!p.quadrado}))} style={{width:"18px",height:"18px",borderRadius:"4px",border:`2px solid ${spaType.quadrado?blue:"#cbd5e1"}`,background:spaType.quadrado?blue:"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",padding:0}}>{spaType.quadrado&&<span style={{color:"#fff",fontSize:"12px",lineHeight:1}}>✓</span>}</button>◻️ Spa Quadrado</label>
              {spaType.quadrado&&<><div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"6px",marginBottom:"6px"}}><Inp label="Comp. (m)" value={spaType.qComp} onChange={uSpaT("qComp")} t={t}/><Inp label="Larg. (m)" value={spaType.qLarg} onChange={uSpaT("qLarg")} t={t}/><Inp label="Prof. (m)" value={spaType.qProf} onChange={uSpaT("qProf")} t={t}/></div><div style={{fontSize:"9px",fontWeight:"700",color:t.textSec,marginBottom:"4px",textTransform:"uppercase",letterSpacing:".4px"}}>Canto:</div><div style={{display:"flex",gap:"4px",flexWrap:"wrap"}}>{[["top-left","↖ Sup. Esq."],["top-right","↗ Sup. Dir."],["bottom-left","↙ Inf. Esq."],["bottom-right","↘ Inf. Dir."]].map(([c,lb])=><button key={c} onClick={()=>uSpaT("qCanto")(c)} style={{padding:"4px 8px",borderRadius:"12px",border:`1.5px solid ${spaType.qCanto===c?blue:"#cbd5e1"}`,background:spaType.qCanto===c?blue:"#fff",color:spaType.qCanto===c?"#fff":"#64748b",fontSize:"9px",fontWeight:"600",cursor:"pointer"}}>{lb}</button>)}</div><div style={{fontSize:"9px",color:t.textSec,marginTop:"4px"}}>Chão: {ar.sqChao}m² | Paredes: {ar.sqPar}m²</div></>}
            </div>
            {/* SPA DE CANTO */}
            <div style={{background:spaType.redondo?"#fff":"transparent",borderRadius:"6px",padding:"8px",border:`1px solid ${spaType.redondo?blue+"44":"#e2e8f0"}`}}>
              <label style={{display:"flex",alignItems:"center",gap:"6px",cursor:"pointer",fontSize:"11px",fontWeight:"600",color:spaType.redondo?blue:t.textMuted,marginBottom:spaType.redondo?"8px":"0"}}><button onClick={()=>setSpaType(p=>({...p,redondo:!p.redondo}))} style={{width:"18px",height:"18px",borderRadius:"4px",border:`2px solid ${spaType.redondo?blue:"#cbd5e1"}`,background:spaType.redondo?blue:"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",padding:0}}>{spaType.redondo&&<span style={{color:"#fff",fontSize:"12px",lineHeight:1}}>✓</span>}</button>🌊 Spa de Canto</label>
              {spaType.redondo&&<><div style={{fontSize:"9px",fontWeight:"700",color:t.textSec,marginBottom:"4px",textTransform:"uppercase",letterSpacing:".4px"}}>Formato:</div><div style={{display:"flex",gap:"6px",marginBottom:"8px"}}>{[["redondo","⬭ Redondo"],["quadrado","◻️ Quadrado"]].map(([f,lb])=><button key={f} onClick={()=>uSpaT("rFormato")(f)} style={{padding:"4px 10px",borderRadius:"12px",border:`1.5px solid ${spaType.rFormato===f?blue:"#cbd5e1"}`,background:spaType.rFormato===f?blue:"#fff",color:spaType.rFormato===f?"#fff":"#64748b",fontSize:"10px",fontWeight:"600",cursor:"pointer"}}>{lb}</button>)}</div>{spaType.rFormato==="redondo"?<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px",marginBottom:"6px"}}><Inp label="Diâmetro (m)" value={spaType.rDiam} onChange={uSpaT("rDiam")} t={t}/><Inp label="Prof. (m)" value={spaType.rProf} onChange={uSpaT("rProf")} t={t}/></div>:<div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"6px",marginBottom:"6px"}}><Inp label="Comp. (m)" value={spaType.rComp} onChange={uSpaT("rComp")} t={t}/><Inp label="Larg. (m)" value={spaType.rLarg} onChange={uSpaT("rLarg")} t={t}/><Inp label="Prof. (m)" value={spaType.rProf} onChange={uSpaT("rProf")} t={t}/></div>}<div style={{fontSize:"9px",fontWeight:"700",color:t.textSec,marginBottom:"4px",textTransform:"uppercase",letterSpacing:".4px"}}>Canto:</div><div style={{display:"flex",gap:"4px",flexWrap:"wrap"}}>{[["top-left","↖ Sup. Esq."],["top-right","↗ Sup. Dir."],["bottom-left","↙ Inf. Esq."],["bottom-right","↘ Inf. Dir."]].map(([c,lb])=><button key={c} onClick={()=>uSpaT("rCanto")(c)} style={{padding:"4px 8px",borderRadius:"12px",border:`1.5px solid ${spaType.rCanto===c?blue:"#cbd5e1"}`,background:spaType.rCanto===c?blue:"#fff",color:spaType.rCanto===c?"#fff":"#64748b",fontSize:"9px",fontWeight:"600",cursor:"pointer"}}>{lb}</button>)}</div><div style={{fontSize:"9px",color:t.textSec,marginTop:"4px"}}>Chão: {ar.srChao}m² | Paredes: {ar.srPar}m²</div></>}
            </div>
            {!spaType.quadrado&&!spaType.redondo&&<div style={{fontSize:"9px",color:"#dc2626",marginTop:"6px"}}>⚠ Selecione pelo menos um tipo de spa</div>}
          </div>}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px",marginTop:"10px"}}><Sel label="Vinil" value={vinilT} onChange={v=>{setVT(v);const vo=VOPTS.find(o=>o.t===v);if(vo)setG(prev=>prev.map(g=>g.it==="Vinil (fabricação)"?{...g,y:vo.w}:g));setItems(prev=>aplicarItensVinil(prev,!!vo?.armada,v));}} options={opcoesVinil(vinilT)} t={t}/><Inp label="Prazo (dias)" value={execDays} onChange={setED} t={t}/></div>
          <div style={{marginTop:"10px"}}><CatalogoPicker value={stamp} onChange={setSt} t={t} dark={dark} vinilT={vinilT}/></div>

          {/* MODO PAREDES */}
          <div style={{marginTop:"14px",background:t.sectionBg,borderRadius:"8px",padding:"12px",border:`1px solid ${t.cardBorder}`}}>
            <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"8px"}}>
              <span style={{fontSize:"11px",fontWeight:"700",color:blue}}>📐 Cálculo das Paredes:</span>
              <button onClick={()=>setWM("regular")} style={{padding:"4px 10px",borderRadius:"14px",border:`1.5px solid ${wMode==="regular"?blue:"#cbd5e1"}`,background:wMode==="regular"?blue:"#fff",color:wMode==="regular"?"#fff":"#64748b",fontSize:"10px",fontWeight:"600",cursor:"pointer"}}>Esquadro (padrão)</button>
              <button onClick={()=>setWM("irregular")} style={{padding:"4px 10px",borderRadius:"14px",border:`1.5px solid ${wMode==="irregular"?blue:"#cbd5e1"}`,background:wMode==="irregular"?blue:"#fff",color:wMode==="irregular"?"#fff":"#64748b",fontSize:"10px",fontWeight:"600",cursor:"pointer"}}>Fora de Esquadro</button>
            </div>
            {wMode==="irregular"&&<div>
              <div style={{fontSize:"9px",color:t.textSec,marginBottom:"6px"}}>Defina cada parede com comprimento e altura diferentes:</div>
              {walls.map((w,i)=><div key={i} style={{display:"flex",gap:"6px",alignItems:"center",marginBottom:"4px"}}>
                <span style={{fontSize:"10px",fontWeight:"600",color:blue,minWidth:"30px"}}>P{i+1}</span>
                <Inp label="" value={w.l} onChange={v=>uWall(i,"l",v)} placeholder="Comp." style={{flex:1}} t={t}/>
                <span style={{fontSize:"10px",color:t.textMuted}}>×</span>
                <Inp label="" value={w.h} onChange={v=>uWall(i,"h",v)} placeholder="Alt." style={{flex:1}} t={t}/>
                <span style={{fontSize:"9px",color:t.textMuted}}>m</span>
                <span style={{fontSize:"10px",color:blue,fontWeight:"700"}}>{((parseFloat(w.l)||0)*(parseFloat(w.h)||0)).toFixed(1)}m²</span>
                {walls.length>2&&<button onClick={()=>rmWall(i)} style={{background:"none",border:"none",color:"#ef4444",cursor:"pointer",fontSize:"12px"}}>✕</button>}
              </div>)}
              <Btn onClick={addWall} style={{marginTop:"4px",fontSize:"9px"}}>+ Parede</Btn>
              {/* DIAGONAIS (achado 4.2c, 26/10/2026): 4 lados não dizem se a
                  piscina está torta; a diagonal diz. Com uma, a forma fecha; com
                  as duas, a segunda confere a trena. */}
              {walls.length===4&&(()=>{
                const qd=ar.quadrilatero;
                const f2=v=>v.toFixed(2).replace(".",",");
                return <div style={{marginTop:"10px",paddingTop:"9px",borderTop:`1px dashed ${t.cardBorder}`}}>
                  <div style={{fontSize:"10px",fontWeight:"700",color:blue,marginBottom:"4px"}}>Diagonais</div>
                  <div style={{fontSize:"9px",color:t.textSec,marginBottom:"6px",lineHeight:1.45}}>Cantos: <b>A</b> = P4 com P1 · <b>B</b> = P1 com P2 · <b>C</b> = P2 com P3 · <b>D</b> = P3 com P4. Uma diagonal já dá a forma real; a segunda confere a medida.</div>
                  <div className="vv-pool-grid" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}>
                    <Inp label="Diagonal A→C (m)" value={pool.diagAC||""} onChange={up("diagAC")} t={t} placeholder={qd&&!qd.erro&&!(parseFloat(String(pool.diagAC||"").replace(",","."))>0)?f2(qd.diagonais.AC):"medida na obra"}/>
                    <Inp label="Diagonal B→D (m)" value={pool.diagBD||""} onChange={up("diagBD")} t={t} placeholder={qd&&!qd.erro&&!(parseFloat(String(pool.diagBD||"").replace(",","."))>0)?f2(qd.diagonais.BD):"medida na obra"}/>
                  </div>
                  <div style={{fontSize:"8.5px",marginTop:"6px",lineHeight:1.45,color:ar.invalido?"#dc2626":t.textMuted,fontWeight:ar.invalido?"700":"400"}}>
                    {ar.invalido?`⚠ ${ar.invalido}`
                      :qd?<>Forma real: <b>{f2(qd.area)} m²</b> de chão em planta (no esquadro seriam {f2((parseFloat(walls[0].l)||0)*(parseFloat(walls[1].l)||0))}). Ângulos: {angulosDosCantos(qd.vertices).map((g,i)=>`${"ABCD"[i]} ${g.toFixed(1).replace(".",",")}°`).join(" · ")}.
                        {qd.conferencia&&<span style={{color:qd.conferencia.ok?"#15803d":"#b45309",fontWeight:"700"}}> {qd.conferencia.ok?"✓":"⚠"} B→D medida {f2(qd.conferencia.medida)}, a forma pede {f2(qd.conferencia.calculada)} ({qd.conferencia.diferenca>=0?"+":"−"}{Math.abs(qd.conferencia.diferenca*100).toFixed(1).replace(".",",")} cm){qd.conferencia.ok?"":": remeça uma das diagonais"}.</span>}</>
                      :"Sem diagonal o chão sai comprimento × largura, como se estivesse no esquadro."}
                  </div>
                </div>;
              })()}
            </div>}
            {wMode==="regular"&&<div style={{fontSize:"10px",color:t.textSec}}>{poolFmt==="Oval"?`Paredes calculadas automaticamente: Perímetro elipse × profundidade (Diâm. maior: ${pool.length}m, Diâm. menor: ${pool.width}m)`:`Paredes calculadas automaticamente: 2×(${pool.length}×${pool.depth}) + 2×(${pool.width}×${pool.depth})`}</div>}
          </div>

          {/* EXTRAS: cada peça = topo (L×W) + face (L×H), H = da borda até o topo da peça */}
          <div style={{marginTop:"14px",background:t.sectionBg,borderRadius:"8px",padding:"12px",border:`1px solid ${t.cardBorder}`}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"8px",marginBottom:"8px"}}>
              <div>
                <span style={{fontSize:"11px",fontWeight:"700",color:blue}}>➕ Peças extras (prainha, degrau, banco)</span>
                <div style={{fontSize:"9px",color:t.textSec,marginTop:"2px"}}>Cada peça gera 2 cortes de vinil: <b>Topo</b> (L×W, chão da peça) e <b>Face</b> (L×H, parede da borda até o topo da peça). <b>H = medido sempre da borda pra baixo</b> até encontrar a peça.</div>
              </div>
              <div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>
                <Btn onClick={()=>addPeca("Prainha")} style={{fontSize:"10px",background:"#dbeafe",color:"#1e40af"}}>+ Prainha</Btn>
                <Btn onClick={()=>addPeca("Degrau")} style={{fontSize:"10px",background:"#dbeafe",color:"#1e40af"}}>+ Degrau</Btn>
                <Btn onClick={()=>addPeca("Banco")} style={{fontSize:"10px",background:"#dbeafe",color:"#1e40af"}}>+ Banco</Btn>
              </div>
            </div>
            {extras.length>0&&<div style={{marginTop:"8px"}}>
              <div style={{display:"grid",gridTemplateColumns:"2fr 60px 60px 60px 90px 90px 30px",gap:"6px",fontSize:"8px",fontWeight:"700",color:t.textSec,textTransform:"uppercase",marginBottom:"4px",padding:"0 4px"}}>
                <span>Descrição</span><span>L (m)</span><span>W (m)</span><span>H (m)</span><span>Topo L×W</span><span>Face L×H</span><span></span>
              </div>
              {extras.map(e=>{
                const pf=v=>parseFloat(String(v||"").replace(",","."))||0;
                const l=pf(e.l),w=pf(e.w),h=pf(e.h);
                const topo=l*w,face=l*h;
                return <div key={e.id} style={{display:"grid",gridTemplateColumns:"2fr 60px 60px 60px 90px 90px 30px",gap:"6px",alignItems:"center",marginBottom:"4px"}}>
                  <input value={e.desc} onChange={ev=>uExtra(e.id,"desc",ev.target.value)} placeholder="Ex: Prainha" style={{padding:"6px 8px",border:`1.5px solid ${t.inputBorder}`,borderRadius:"5px",fontSize:"10px",background:t.inputBg,color:t.text}}/>
                  <input value={e.l} onChange={ev=>uExtra(e.id,"l",ev.target.value)} placeholder="L" style={{padding:"6px 8px",border:`1.5px solid ${t.inputBorder}`,borderRadius:"5px",fontSize:"10px",background:t.inputBg,color:t.text}}/>
                  <input value={e.w} onChange={ev=>uExtra(e.id,"w",ev.target.value)} placeholder="W" style={{padding:"6px 8px",border:`1.5px solid ${t.inputBorder}`,borderRadius:"5px",fontSize:"10px",background:t.inputBg,color:t.text}}/>
                  <input value={e.h} onChange={ev=>uExtra(e.id,"h",ev.target.value)} placeholder="H" style={{padding:"6px 8px",border:`1.5px solid ${t.inputBorder}`,borderRadius:"5px",fontSize:"10px",background:t.inputBg,color:t.text}}/>
                  <span style={{fontSize:"10px",fontWeight:"700",color:"#16a34a",textAlign:"right"}}>+{topo.toFixed(2)} m²</span>
                  <span style={{fontSize:"10px",fontWeight:"700",color:"#16a34a",textAlign:"right"}}>+{face.toFixed(2)} m²</span>
                  <button onClick={()=>rmExtra(e.id)} style={{background:"none",border:"none",color:"#ef4444",cursor:"pointer",fontSize:"12px"}}>✕</button>
                </div>;
              })}
              <div style={{marginTop:"6px",padding:"6px 8px",background:t.card,borderRadius:"5px",fontSize:"9px",display:"flex",justifyContent:"space-between",gap:"10px"}}>
                <span>Vinil extra p/ topos: <b style={{color:"#16a34a"}}>+{ar.extraChao} m²</b></span>
                <span>Vinil extra p/ faces: <b style={{color:"#16a34a"}}>+{ar.extraPar} m²</b></span>
              </div>
            </div>}
          </div>

          {/* SPA */}
          <div style={{marginTop:"14px",background:spa.on?"#fef9e7":"#f8fafc",borderRadius:"8px",padding:"12px",border:`1px solid ${spa.on?gold+"55":"#e2e8f0"}`}}>
            <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:spa.on?"10px":"0"}}>
              <button onClick={()=>setSpa(p=>({...p,on:!p.on,integrado:p.integrado===undefined?true:p.integrado}))} style={{width:"36px",height:"20px",borderRadius:"10px",border:"none",background:spa.on?gold:"#cbd5e1",cursor:"pointer",position:"relative"}}><div style={{width:"16px",height:"16px",borderRadius:"50%",background:"#fff",position:"absolute",top:"2px",left:spa.on?"18px":"2px",transition:"left .2s",boxShadow:"0 1px 3px rgba(0,0,0,.2)"}}/></button>
              <span style={{fontSize:"11px",fontWeight:"700",color:blue}}>🌊 Spa Externo</span>
              {!spa.on&&<span style={{fontSize:"9px",color:t.textMuted}}>— Clique para adicionar</span>}
            </div>
            {spa.on&&<><div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"8px"}}><Inp label="Comp. Spa (encosta)" value={spa.length} onChange={uSpa("length")} t={t}/><Inp label="Larg. Spa (m)" value={spa.width} onChange={uSpa("width")} t={t}/><Inp label="Prof. Spa (m)" value={spa.depth} onChange={uSpa("depth")} t={t}/></div><div style={{marginTop:"8px",display:"flex",alignItems:"center",gap:"8px",flexWrap:"wrap"}}><div style={{fontSize:"9px",fontWeight:"700",color:t.textSec,textTransform:"uppercase",letterSpacing:".4px"}}>Construcao:</div><div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>{[[true,"▣ Mesmo tanque (degrau)"],[false,"◫ Tanque separado (parede)"]].map(([v,lb])=><button key={String(v)} onClick={()=>setSpa(p=>({...p,integrado:v}))} style={{padding:"5px 12px",borderRadius:"14px",border:`1.5px solid ${(spa.integrado===true)===v?blue:"#cbd5e1"}`,background:(spa.integrado===true)===v?blue:"#fff",color:(spa.integrado===true)===v?"#fff":"#64748b",fontSize:"10px",fontWeight:"600",cursor:"pointer"}}>{lb}</button>)}</div><span style={{fontSize:"8px",color:t.textMuted,fontStyle:"italic"}}>{spa.integrado===true?"sem parede entre os dois: so o degrau entre os niveis":"parede de alvenaria revestida dos dois lados"}</span></div><div style={{marginTop:"8px",display:"flex",alignItems:"center",gap:"8px"}}><div style={{fontSize:"9px",fontWeight:"700",color:t.textSec,textTransform:"uppercase",letterSpacing:".4px"}}>Posicao:</div><div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>{[["top","⬆ Topo"],["bottom","⬇ Baixo"],["left","⬅ Esquerda"],["right","➡ Direita"]].map(([s,lb])=><button key={s} onClick={()=>{setSpa(p=>({...p,side:s}));setCustomPos(p=>({...p,spaExt:{side:s,pos:0.5,special:true}}))}} style={{padding:"5px 12px",borderRadius:"14px",border:`1.5px solid ${(customPos?.spaExt?.side||spa.side||"top")===s?blue:"#cbd5e1"}`,background:(customPos?.spaExt?.side||spa.side||"top")===s?blue:"#fff",color:(customPos?.spaExt?.side||spa.side||"top")===s?"#fff":"#64748b",fontSize:"10px",fontWeight:"600",cursor:"pointer"}}>{lb}</button>)}</div><span style={{fontSize:"8px",color:t.textMuted,fontStyle:"italic"}}>ou arraste na planta</span></div></>}
          </div>

          {/* Stamp catalog */}
          {stamp===""&&<div style={{marginTop:"14px",background:t.sectionBg,borderRadius:"8px",padding:"12px",border:`1px solid ${t.cardBorder}`}}><div style={{fontSize:"11px",fontWeight:"700",color:blue,marginBottom:"8px"}}>🎨 Estampas ACQUALINER</div>{STAMPS.map((cat,ci2)=><div key={ci2} style={{marginBottom:"6px"}}><div style={{fontSize:"10px",fontWeight:"700",color:t.text,marginBottom:"3px"}}>{cat.c}</div><div style={{display:"flex",gap:"3px",flexWrap:"wrap"}}>{cat.i.map((s,si)=><button key={si} onClick={()=>setSt(s)} style={{padding:"3px 8px",borderRadius:"12px",border:"1.5px solid #c7d2fe",background:t.stampBg,color:blue,fontSize:"9px",fontWeight:"600",cursor:"pointer"}}>{s}</button>)}</div></div>)}</div>}
          {stamp&&<div style={{marginTop:"10px",background:t.stampBg,borderRadius:"8px",padding:"8px 10px",display:"flex",alignItems:"center",justifyContent:"space-between"}}><div><span style={{fontSize:"10px",color:t.textSec}}>Estampa:</span> <b style={{color:blue,fontSize:"13px"}}>{stamp}</b></div><Btn onClick={()=>setSt("")} style={{fontSize:"9px",padding:"3px 6px"}}>✕</Btn></div>}

          {/* Medida que não fecha: a área zera (motor/areas.js) em vez de cobrar
              o retângulo escondido. O aviso diz o que falta e por que o salvar
              e o PDF estão travados. */}
          {ar.invalido&&<div style={{marginTop:"14px",background:"#fef2f2",border:"1px solid #fecaca",borderRadius:"8px",padding:"9px 12px",fontSize:"11px",fontWeight:"700",color:"#b91c1c",lineHeight:1.45}}>
            ⚠ {ar.invalido}. A área fica zerada e o orçamento não salva nem gera PDF até corrigir a medida.
          </div>}
          {/* SUMMARY */}
          <div style={{marginTop:"14px",background:t.areaBg,borderRadius:"10px",padding:"14px"}}>
            <div style={{display:"flex",justifyContent:"center",gap:"12px",flexWrap:"wrap",alignItems:"center"}}>
              <div style={{textAlign:"center"}}><div style={{fontSize:"15px",fontWeight:"800",color:blue}}>{poolFmt==="Triangular"?`${pool.triA||"—"}/${pool.triB||"—"}/${pool.triC||"—"} × ${pool.depth||"—"}m`:poolFmt==="Circular"?`Ø${pool.diametro||"—"} × ${pool.depth||"—"}m`:`${pool.length}×${pool.width}×${pool.depth}m`}</div><div style={{fontSize:"8px",color:t.textSec}}>{poolFmt==="Triangular"?"Triângulo × prof.":poolFmt==="Circular"?"Diâmetro × prof.":"Piscina"}</div></div>
              {praiInfo&&<><div style={{width:"1px",height:"24px",background:"#cbd5e1"}}/><div style={{textAlign:"center"}}><div style={{fontSize:"15px",fontWeight:"800",color:"#b45309"}}>{praiInfo.txt}</div><div style={{fontSize:"8px",color:t.textSec}}>{praiInfo.rot||"Prainha"}</div></div></>}
              {bancoInfo&&<><div style={{width:"1px",height:"24px",background:"#cbd5e1"}}/><div style={{textAlign:"center"}}><div style={{fontSize:"15px",fontWeight:"800",color:"#4338ca"}}>{bancoInfo.txt}</div><div style={{fontSize:"8px",color:t.textSec}}>{bancoInfo.rot||`Banco (${bancoInfo.lado})`}</div></div></>}
              <div style={{width:"1px",height:"24px",background:"#cbd5e1"}}/>
              <div style={{textAlign:"center"}}><div style={{fontSize:"15px",fontWeight:"800",color:blue}}>{ar.chao} m²</div><div style={{fontSize:"8px",color:t.textSec}}>Chão</div></div>
              <div style={{width:"1px",height:"24px",background:"#cbd5e1"}}/>
              <div style={{textAlign:"center"}}><div style={{fontSize:"15px",fontWeight:"800",color:blue}}>{ar.par} m²</div><div style={{fontSize:"8px",color:t.textSec}}>Paredes{wMode==="irregular"?" ⚠️":""}</div></div>
              {spa.on&&<><div style={{width:"1px",height:"24px",background:"#cbd5e1"}}/><div style={{textAlign:"center"}}><div style={{fontSize:"15px",fontWeight:"800",color:"#b45309"}}>{(parseFloat(ar.sChao)+parseFloat(ar.sPar)).toFixed(1)} m²</div><div style={{fontSize:"8px",color:t.textSec}}>Spa</div></div></>}
              <div style={{width:"1px",height:"24px",background:"#cbd5e1"}}/>
              <div style={{textAlign:"center",background:gold,borderRadius:"8px",padding:"4px 12px"}}><div style={{fontSize:"18px",fontWeight:"800",color:navy}}>{ar.tot} m²</div><div style={{fontSize:"8px",color:"#1a1a2e",fontWeight:"600"}}>Área Total</div></div>
              <div style={{width:"1px",height:"24px",background:"#cbd5e1"}}/>
              <div style={{textAlign:"center"}}><div style={{fontSize:"14px",fontWeight:"800",color:blue}}>{ar.perim} m</div><div style={{fontSize:"8px",color:t.textSec}}>Perímetro</div></div>
              <div style={{width:"1px",height:"24px",background:"#cbd5e1"}}/>
              <div style={{textAlign:"center"}}><div style={{fontSize:"14px",fontWeight:"800",color:blue}}>{ar.vol} m³</div><div style={{fontSize:"8px",color:t.textSec}}>Volume</div></div>
            </div>
          </div>

          {/* ═══ PLANO DE CORTE — MANTA ARMADA 1,5 mm ═══
              Aparece só com a manta selecionada. O bolsão 0,7/0,8 segue por área. */}
          {manta&&(()=>{
            const m2=v=>Number(v).toFixed(2).replace(".",",");
            const linha={display:"flex",justifyContent:"space-between",gap:"10px",padding:"3px 0",fontSize:"11px"};
            return <div style={{marginTop:"14px",borderRadius:"10px",padding:"14px",background:t.sectionBg,border:`1.5px solid ${gold}66`}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"8px",marginBottom:"10px"}}>
                <div style={{fontSize:"11.5px",fontWeight:"800",color:navy,letterSpacing:".3px"}}>
                  ✂️ PLANO DE CORTE · MANTA ARMADA 1,5mm
                </div>
                <div style={{fontSize:"9px",color:t.textMuted}}>bobina 1,55 × 25 m</div>
              </div>

              {/* PRAINHA QUE NAO ENTROU NO CORTE — achado em 25/09/2026.
                  Um orcamento de 6,00x3,00x1,40 com prainha de 1,00 saiu com
                  47,18 m2 de manta em vez de 53,54: o plano recebeu praiComp=0
                  (motor/orcamento.js:64) e cortou a piscina como lisa — 4
                  paredes inteiras e o chao numa regiao so. A tela nao dizia
                  nada, e a planta desenha a prainha mesmo sem medida
                  (prainhaCfg cai no default de 25%). Sao 6,36 m2 de manta e
                  5,09 m de solda a menos no orcamento. */}
              {(()=>{
                const pf=v=>parseFloat(String(v??"").replace(",","."))||0;
                const cPrai=pf(pool.prainhaComp),cL=pf(pool.length);
                const temDegraus=(pool.degraus||[]).some(x=>pf(x?.avanco)>0);
                const semMedida=poolFmt==="Com prainha"&&!temDegraus&&!(cPrai>0&&cPrai<cL);
                // medida da prainha digitada, mas o formato foi trocado depois:
                // os campos somem da tela e o valor fica salvo sem efeito nenhum
                const fmtTrocado=poolFmt!=="Com prainha"&&(cPrai>0||temDegraus);
                const rasas=(desenho?.formas||[]).filter(x=>["prainha","escada","spa"].includes(x.tipo));
                const desenhoLiso=!!manta.contorno&&rasas.length>0;
                if(!semMedida&&!fmtTrocado&&!desenhoLiso)return null;
                return <div style={{marginBottom:"10px",background:"#fef2f2",border:"1px solid #fecaca",borderRadius:"6px",padding:"8px 10px",fontSize:"10.5px",color:"#991b1b",lineHeight:1.55}}>
                  ⚠ <b>Este plano saiu como piscina lisa.</b>{" "}
                  {fmtTrocado
                    ?<>Há {cPrai>0?<>uma prainha de <b>{m2(cPrai)} m</b></>:<b>degraus da ponta</b>} gravada{cPrai>0?"":"s"} nas medidas, mas o formato está em <b>"{poolFmt}"</b> — e só o formato "Com prainha" leva a prainha para o corte. Troque o formato em <b>Medidas</b>, ou apague a medida da prainha se ela não existe.</>
                    :semMedida
                    ?<>O formato é "Com prainha", mas <b>Comp. da prainha</b> está vazio (ou não é menor que o comprimento). Sem a medida o corte não quebra as paredes em dois níveis nem separa o chão do fundo do piso da prainha — o orçamento cobra manta e solda a menos. Preencha em <b>Medidas</b> e o plano refaz sozinho.</>
                    :<>A {rasas.map(x=>x.tipo).join("/")} está desenhada no editor de forma, mas o plano de corte segue o contorno com <b>profundidade única</b> — a parte rasa não entra. Para o corte certo use o formato <b>"Com prainha"</b> com as medidas.</>}
                </div>;
              })()}

              {/* PONTA EM NÍVEIS (24/10/2026). A faixa única é a do Marcos: "às
                  vezes dá para passar a faixa inteira, começar de um lado,
                  rodear toda a piscina e retornar para o degrau, mas às vezes
                  não". Nasce desligada; fora de esquadro não liga (manta não vinca). */}
              {manta.niveis&&<div style={{marginBottom:"10px",background:t.card,borderRadius:"8px",padding:"9px 10px",border:`1px solid ${t.cardBorder}`}}>
                <div style={{fontSize:"10px",color:t.textSec,lineHeight:1.5,marginBottom:"6px"}}>
                  Ordem da obra: primeiro os <b>espelhos</b> do lado dos degraus, depois as paredes. Parede com pé em escada sai <b>inteira</b>, na altura maior, e é recortada na obra. Pisadas estreitas saem lado a lado na mesma passada.
                </div>
                <label style={{display:"flex",alignItems:"center",gap:"7px",cursor:wMode==="irregular"?"not-allowed":"pointer",fontSize:"10.5px",fontWeight:"600",color:wMode==="irregular"?t.textMuted:t.text}}>
                  <input type="checkbox" disabled={wMode==="irregular"} checked={!!pool.paredeFaixaUnica&&wMode!=="irregular"} onChange={e=>setPool(p=>({...p,paredeFaixaUnica:e.target.checked}))} style={{cursor:"inherit",width:"15px",height:"15px"}}/>
                  Paredes numa faixa só (lateral + fundo + lateral, vincada nos cantos)
                </label>
                <div style={{fontSize:"9px",color:t.textMuted,marginTop:"4px",lineHeight:1.45}}>
                  {wMode==="irregular"?"Paredes fora de esquadro: a manta não acomoda no vinco, então sai em 3 peças.":"Só quando a piscina deixa — estrutura no esquadro e parede que não seja grande demais. Sem marcar, saem 2 comprimentos e 1 largura."}
                </div>
              </div>}
              {(()=>{
                // Banco/escada lateral junto com prainha ou degraus da ponta: o plano
                // ainda não junta os dois (a prainha manda, como desde 22/09) — dizer
                // em vez de cobrar a menos em silêncio.
                const pf=v=>parseFloat(String(v??"").replace(",","."))||0;
                const comPonta=poolFmt==="Com prainha"&&((pf(pool.prainhaComp)>0&&pf(pool.prainhaComp)<pf(pool.length))||(pool.degraus||[]).some(x=>pf(x?.avanco)>0));
                const bc=bancoCfg(pool,poolFmt,pf(pool.length),pf(pool.width),ar.depthInfo?.avg||pf(pool.depth));
                if(!comPonta||!bc?.medida)return null;
                return <div style={{marginBottom:"10px",background:"#fffbeb",border:"1px solid #fcd34d",borderRadius:"6px",padding:"8px 10px",fontSize:"10.5px",color:"#92400e",lineHeight:1.55}}>
                  ⚠ <b>{(bc.niveis||[]).length>1?"A escada lateral":"O banco lateral"} não entrou neste plano de corte.</b> Com prainha ou degraus na ponta o plano corta a ponta; as peças {(bc.niveis||[]).length>1?"da escada":"do banco"} ({textoBanco(bc)}) ficam para cortar à parte na obra. A área do vinil (bolsão) já conta tudo.
                </div>;
              })()}

              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}} className="vv-g2">
                <div>
                  <div style={{fontSize:"9px",fontWeight:"700",color:t.textSec,textTransform:"uppercase",letterSpacing:".5px",marginBottom:"5px"}}>Paredes — {manta.paredes.qtdPecas} peças</div>
                  {/* Fundo inclinado e faixinha (26/10/2026): a peça diz que é
                      recortada na rampa, e a faixinha aparece com a medida dela —
                      corre a peça inteira, do começo ao fim. */}
                  {manta.paredes.pecas.map((p,i)=><div key={i}>
                    <div style={linha}>
                      <span style={{color:t.textSec}}>{p.nome}{p.corrida?<span style={{color:"#b45309",fontWeight:"700"}}> ↩ vincada</span>:""}{p.recorte?<span style={{color:"#4338ca",fontWeight:"700"}}>{p.recorte.degraus?.length?` ✂ inteira, recortada em ${p.recorte.degraus.length} degrau${p.recorte.degraus.length===1?"":"s"} na obra`:` ✂ recorte ${m2(p.recorte.larg)}×${m2(p.recorte.alt)}`}</span>:""}{p.rampa?<span style={{color:"#4338ca",fontWeight:"700"}}> ✂ recortada na rampa ({m2(p.rampa.de)} → {m2(p.rampa.ate)})</span>:""}</span>
                      <b style={{color:t.text,whiteSpace:"nowrap"}}>{m2(p.comp)} × {m2(p.altura)}</b>
                    </div>
                    {(p.complementos||[]).map((c,j)=><div key={j} style={{fontSize:"9px",color:t.textMuted,paddingLeft:"6px"}}>+ faixinha {m2(c.comp)} × {m2(c.largura)} (bobina de {m2(p.alturaPrincipal)} + {m2(c.coberto)}, peça inteira)</div>)}
                  </div>)}
                  <div style={{fontSize:"9px",color:t.textMuted,marginTop:"3px"}}>{m2(manta.paredes.metrosLineares)} m lineares{manta.passadas?.length?" (peça por peça)":""}</div>
                </div>
                <div>
                  <div style={{fontSize:"9px",fontWeight:"700",color:t.textSec,textTransform:"uppercase",letterSpacing:".5px",marginBottom:"5px"}}>Chão</div>
                  {manta.chao.partes.map((p,i)=><div key={i}>
                    <div style={linha}>
                      <span style={{color:t.textSec}}>{p.nome}</span>
                      <b style={{color:t.text,whiteSpace:"nowrap"}}>{p.faixas} × {m2(p.compFaixa)}</b>
                    </div>
                    {p.contorno&&<div style={{fontSize:"9px",color:t.textMuted,paddingLeft:"6px"}}>faixas: {p.pecas.map(f=>m2(f.comp)).join(" · ")}</div>}
                    <div style={{fontSize:"9px",color:t.textMuted,paddingLeft:"6px"}}>{p.sentido}, {p.emendas} emenda{p.emendas===1?"":"s"}</div>
                  </div>)}
                  <div style={{fontSize:"9px",color:t.textMuted,marginTop:"3px"}}>{m2(manta.chao.metrosLineares)} m lineares{manta.passadas?.length?" (peça por peça)":""}</div>
                </div>
              </div>

              {/* SPA NO PLANO (28/10/2026). O spa entrava nos Lineares, na manta e
                  na solda, mas as peças dele não apareciam: no 4×3×1,40 com spa
                  1×1×0,60 a tela listava 14,40 + 8,04 m e o total dizia 25,66 —
                  os 3,22 m do spa sem nome. A opção da peça só é do Marcos: no
                  spa as paredes dão para sair inteiras, vincadas nos cantos. */}
              {(manta.anexos||[]).map((a,i)=><div key={i} style={{marginTop:"12px",paddingTop:"10px",borderTop:`1px solid ${t.cardBorder}`}}>
                <div style={{fontSize:"9px",fontWeight:"700",color:t.textSec,textTransform:"uppercase",letterSpacing:".5px",marginBottom:"5px"}}>{a.nome} — piso + {a.paredes.qtdPecas} peça{a.paredes.qtdPecas===1?"":"s"} de parede</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}} className="vv-g2">
                  <div>
                    {a.paredes.pecas.map((p,j)=><div key={j} style={linha}>
                      <span style={{color:t.textSec}}>{p.nome.replace(`${a.nome} · `,"")}{p.corrida?<span style={{color:"#b45309",fontWeight:"700"}}> ↩ vincada</span>:""}</span>
                      <b style={{color:t.text,whiteSpace:"nowrap"}}>{m2(p.comp)} × {m2(p.altura)}</b>
                    </div>)}
                  </div>
                  <div>
                    <div style={linha}>
                      <span style={{color:t.textSec}}>piso</span>
                      <b style={{color:t.text,whiteSpace:"nowrap"}}>{a.piso.compFaixa!=null?`${a.piso.faixas} × ${m2(a.piso.compFaixa)}`:(a.piso.pecas||[]).map(f=>m2(f.comp)).join(" · ")}</b>
                    </div>
                    <div style={{fontSize:"9px",color:t.textMuted,paddingLeft:"6px"}}>solda do {a.nome.toLowerCase()}: {m2(a.solda.total)} m</div>
                  </div>
                </div>
              </div>)}
              {manta.anexoNinho?.metrosLineares>0&&<div style={{fontSize:"9px",color:t.textMuted,marginTop:"3px"}}>{m2(manta.anexoNinho.metrosLineares)} m lineares{manta.anexoNinho.passadas?.some(x=>(x.itens||[]).length>1)?" (peças baixas saem lado a lado na largura da bobina)":""}</div>}
              {spa?.on&&(manta.anexos||[]).some(a=>a.nome==="Spa")&&<div style={{marginTop:"8px",background:t.card,borderRadius:"8px",padding:"9px 10px",border:`1px solid ${t.cardBorder}`}}>
                <label style={{display:"flex",alignItems:"center",gap:"7px",cursor:wMode==="irregular"?"not-allowed":"pointer",fontSize:"10.5px",fontWeight:"600",color:wMode==="irregular"?t.textMuted:t.text}}>
                  <input type="checkbox" disabled={wMode==="irregular"} checked={!!spa.faixaUnica&&wMode!=="irregular"} onChange={e=>setSpa(p=>({...p,faixaUnica:e.target.checked}))} style={{cursor:"inherit",width:"15px",height:"15px"}}/>
                  Paredes do spa numa peça só (vincada nos cantos)
                </label>
                <div style={{fontSize:"9px",color:t.textMuted,marginTop:"4px",lineHeight:1.45}}>
                  {wMode==="irregular"?"Paredes fora de esquadro: a manta não acomoda no vinco, então o spa sai em peças.":"Tira a solda dos cantos. Em spa pequeno pode gastar mais bobina: as peças soltas saem duas lado a lado na largura, a faixa comprida sai sozinha. Confira os Lineares marcando e desmarcando."}
                </div>
              </div>}

              {/* PASSADAS NA BOBINA — a soma delas é que vira os "Lineares".
                  As listas de cima somam peça por peça e, quando duas peças saem
                  lado a lado na MESMA passada (triângulo, redonda, oitavada com
                  banco), não fecham com o total: na hidro 4,10/3,10/2,80 a tela
                  mostrava 14,84 + 11,77 = 26,61 e o total 17,22, sem dizer por
                  quê (pergunta do Marcos, 24/09). O retangular corta uma peça
                  por passada e não tem este bloco. */}
              {manta.passadas?.length>0&&(()=>{
                const larg={};
                manta.paredes.pecas.forEach(p=>{larg[p.nome]={w:p.altura}});
                manta.chao.partes.forEach(p=>{larg[p.nome]=p.faixas>1?{faixas:p.faixas,comp:p.compFaixa}:{w:p.alvo}});
                const semJuntar=+(manta.paredes.metrosLineares+manta.chao.metrosLineares).toFixed(2);
                return <div style={{marginTop:"12px",paddingTop:"10px",borderTop:`1px solid ${t.cardBorder}`}}>
                  <div style={{fontSize:"9px",fontWeight:"700",color:t.textSec,textTransform:"uppercase",letterSpacing:".5px",marginBottom:"5px"}}>Passadas na bobina — {manta.passadas.length}</div>
                  {manta.passadas.map((ps,i)=>{
                    const ws=ps.pecas.map(n=>larg[n]||{});
                    const detalhe=ps.pecas.length>1&&ws.every(x=>x.w>0)
                      ?`lado a lado: ${ws.map(x=>m2(x.w)).join(" + ")} de 1,55`
                      :(ws.length===1&&ws[0].faixas?`${ws[0].faixas} faixas de ${m2(ws[0].comp)}`:null);
                    return <div key={i} style={linha}>
                      <span style={{color:t.textSec}}>{i+1}. {ps.pecas.join(" + ")}{detalhe&&<span style={{color:t.textMuted,fontSize:"9.5px"}}> · {detalhe}</span>}</span>
                      <b style={{color:t.text,whiteSpace:"nowrap"}}>{m2(ps.comp)} m</b>
                    </div>;
                  })}
                  <div style={{fontSize:"9px",color:t.textMuted,marginTop:"3px",lineHeight:1.45}}>
                    Soma das passadas: <b style={{color:t.text}}>{m2(manta.metrosLineares)} m</b> — é o que sai da bobina.{semJuntar>manta.metrosLineares+0.004?` Cortando cada peça sozinha seriam ${m2(semJuntar)} m: o que cabe junto na largura de 1,55 sai na mesma passada.`:""}
                  </div>
                </div>;
              })()}

              <div style={{display:"flex",gap:"10px",flexWrap:"wrap",marginTop:"12px",paddingTop:"10px",borderTop:`1px solid ${t.cardBorder}`}}>
                <div style={{textAlign:"center",background:gold,borderRadius:"8px",padding:"5px 14px"}}>
                  <div style={{fontSize:"17px",fontWeight:"800",color:navy}}>{m2(manta.areaCobravel)} m²</div>
                  <div style={{fontSize:"8px",fontWeight:"600",color:"#1a1a2e"}}>Manta cortada</div>
                  {(()=>{const tiras=(manta.passadas?.length?manta.passadas.flatMap(x=>x.faixinhas||[]):manta.paredes.complementos?.passadas?.flatMap(x=>x.itens)||[]).reduce((s2,f)=>s2+f.largura*f.comp,0);
                    return tiras>0?<div style={{fontSize:"7.5px",color:"#1a1a2e"}}>inclui {m2(tiras)} m² de faixinha, só na largura dela</div>:null;})()}
                </div>
                <div style={{textAlign:"center",padding:"5px 4px"}}>
                  <div style={{fontSize:"15px",fontWeight:"800",color:blue}}>{m2(manta.metrosLineares)} m</div>
                  <div style={{fontSize:"8px",color:t.textSec}}>Lineares</div>
                </div>
                <div style={{textAlign:"center",padding:"5px 4px"}}>
                  <div style={{fontSize:"15px",fontWeight:"800",color:blue}}>{manta.pedido.qtd}</div>
                  <div style={{fontSize:"8px",color:t.textSec}}>Bobinas</div>
                </div>
                <div style={{textAlign:"center",padding:"5px 4px"}}>
                  <div style={{fontSize:"15px",fontWeight:"800",color:"#b45309"}}>{m2(manta.solda.total)} m</div>
                  <div style={{fontSize:"8px",color:t.textSec}}>Solda</div>
                </div>
                <div style={{textAlign:"center",padding:"5px 4px"}}>
                  <div style={{fontSize:"15px",fontWeight:"800",color:t.textMuted}}>{m2(manta.pedido.sobraLinear)} m</div>
                  <div style={{fontSize:"8px",color:t.textSec}}>Ponta da bobina</div>
                </div>
              </div>

              <div style={{fontSize:"9.5px",color:t.textSec,marginTop:"8px",lineHeight:1.5}}>
                Solda: {m2(manta.solda.emendaChao)} m de emenda no chão · {m2(manta.solda.chaoNaParede)} m de chão na parede · {m2(manta.solda.cantosParede)} m de canto vertical{(manta.anexos||[]).length>0&&manta.solda.anexos>0?<> · {m2(manta.solda.anexos)} m {(manta.anexos||[]).length===1?`do ${manta.anexos[0].nome.toLowerCase()}`:"dos anexos"}</>:""}.
                A ponta da bobina volta para a prateleira e <b>não</b> entra no orçamento.
              </div>

              {manta.pedido.naoCabem.length>0&&<div style={{marginTop:"8px",background:"#fef2f2",border:"1px solid #fecaca",borderRadius:"6px",padding:"7px 9px",fontSize:"10px",color:"#991b1b"}}>
                ⚠ Peça maior que a bobina de 25 m: {manta.pedido.naoCabem.map(p=>p.nome).join(", ")} — vai precisar de emenda no meio.
              </div>}

              {manta.oportunidades.length>0&&<div style={{marginTop:"10px",background:t.card,borderRadius:"8px",padding:"9px 10px",border:`1px solid ${t.cardBorder}`}}>
                {manta.oportunidades.map((o,i)=><div key={i} style={{fontSize:"10px",color:t.textSec,marginBottom:"5px",lineHeight:1.5}}>
                  Sobra uma tira de <b style={{color:t.text}}>{m2(o.tira.largura)} × {m2(o.tira.comp)} m</b> da última faixa de "{o.de}" — cabe: {o.cabem.map(c=>c.nome).join(", ")}.
                </div>)}
                <label style={{display:"flex",alignItems:"center",gap:"7px",cursor:"pointer",fontSize:"10.5px",fontWeight:"600",color:t.text}}>
                  <input type="checkbox" checked={mantaAproveita} onChange={e=>setMantaAproveita(e.target.checked)} style={{cursor:"pointer",width:"15px",height:"15px"}}/>
                  Aproveitar a tira (tira {m2(manta.economiaAproveitamento||0)} m do pedido)
                </label>
                <div style={{fontSize:"9px",color:t.textMuted,marginTop:"4px",lineHeight:1.45}}>
                  Confira a peça antes de ligar: em piscina de formato diferente a tira pode não bater e o corte vira sucata.
                </div>
              </div>}
            </div>;
          })()}

          <div style={{marginTop:"14px",background:t.sectionBg,borderRadius:"8px",padding:"12px",border:"1px solid "+t.cardBorder}}>
            <div style={{fontSize:"11px",fontWeight:"700",color:blue,marginBottom:"10px"}}>PLANTA HIDRAULICA</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"6px",marginBottom:"12px"}}>
              {[["retorno","Retorno","#ef4444"],["aspiracao","Aspiracao","#ec4899"],["dreno","Dreno Fundo","#8b5cf6"],["skimmer","Skimmer","#f59e0b"],["refletor","LED","#f97316"],["nivelador","Nivelador","#06b6d4"],["hidro","Hidro","#14b8a6"],["drenoQuente","Ralo Fundo Á. Quente","#7f1d1d"],["retornoQuente","Retorno Á. Quente","#e11d48"],["cascata","Cascata","#65a30d"]].filter(([k])=>!sistemas||k!=="drenoQuente").map(([k,lb,cor])=><div key={k} style={{display:"flex",alignItems:"center",gap:"4px",background:t.card,padding:"5px 8px",borderRadius:"6px",border:"1px solid "+t.cardBorder}}>
                <div style={{width:"8px",height:"4px",borderRadius:"1px",background:cor}}/>
                <span style={{fontSize:"8px",fontWeight:"600",color:t.text,flex:1}}>{lb}</span>
                <button onClick={()=>{setDisps(p=>({...p,[k]:Math.max(0,(p[k]||0)-1)}));setCustomPos(p=>semPosicoesDe(p,k))}} style={{width:"16px",height:"16px",borderRadius:"3px",border:"none",background:"#fee2e2",color:"#dc2626",fontSize:"10px",cursor:"pointer",fontWeight:"700"}}>-</button>
                <span style={{fontSize:"10px",fontWeight:"800",color:t.text,minWidth:"14px",textAlign:"center"}}>{disps[k]||0}</span>
                <button onClick={()=>{setDisps(p=>({...p,[k]:(p[k]||0)+1}));setCustomPos(p=>semPosicoesDe(p,k))}} style={{width:"16px",height:"16px",borderRadius:"3px",border:"none",background:"#dcfce7",color:"#16a34a",fontSize:"10px",cursor:"pointer",fontWeight:"700"}}>+</button>
              </div>)}
            </div>
            {sistemas&&<PainelSistemas disps={disps} sistemas={sistemas} setSistemas={setSistemas} area={areaAgua} dark={dark} t={t}/>}
            <PlantaView dn={dnTubos} pool={poolV} spa={spa} disps={disps} customPos={customPos} setCustomPos={setCustomPos} dragging={dragging} setDragging={setDragging} dark={dark} poolFmt={poolFmt} ar={ar} autoPositions={autoPositions} blue={blue} t={t} tubeOffsets={tubeOffsets} setTubeOffsets={setTubeOffsets} invertSide={invertSide} wMode={wMode} walls={walls} spaType={spaTypeV} desenho={desenhoV} flipH={flipH} flipV={flipV} ladoPrainha={ladoPrainha} raloQuenteParede={raloQuenteParede} devHeights={devHeights}/>
          </div>
        </Card>}

        {/* ITENS */}
        {tab==="itens"&&<Card t={t}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"12px",flexWrap:"wrap",gap:"6px"}}><ST icon="🛒">Custos</ST><div style={{display:"flex",gap:"5px",alignItems:"center"}}><span style={{fontSize:"9px",color:t.textSec,fontWeight:"600"}}>Margem:</span><input value={gM} onChange={e=>setGM(parseFloat(e.target.value)||0)} style={{width:"38px",padding:"3px",border:`1px solid ${t.cardBorder}`,borderRadius:"4px",textAlign:"center",fontSize:"11px",fontWeight:"700"}}/><span style={{fontSize:"9px",color:t.text}}>%</span><Btn onClick={apM} style={{fontSize:"9px",padding:"3px 6px"}}>Aplicar</Btn></div></div>
          <div style={{display:"grid",gridTemplateColumns:"24px 1fr 50px 68px 44px 78px 24px",gap:"3px",padding:"4px 0",borderBottom:"2px solid #e2e8f0",fontSize:"7.5px",fontWeight:"700",color:t.textSec,textTransform:"uppercase"}}><div/><div>Item</div><div>Qtd</div><div>R$/un</div><div>%</div><div>Total</div><div/></div>
          {svcType==="construcao"&&!sistemas&&<div style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:"8px",margin:"8px 0",padding:"8px 10px",borderRadius:"6px",border:"1px solid #f59e0b",background:"#fffbeb",color:"#78350f",fontSize:"10.5px",lineHeight:1.45}}><span style={{flex:"1 1 260px"}}>Este orçamento é do modelo antigo. No padrão novo, cada sistema sai com bomba e ralos próprios, e os custos acompanham a planta.</span><button onClick={passarParaPadrao} style={{padding:"6px 12px",borderRadius:"6px",border:"none",background:"#b45309",color:"#fff",fontSize:"10.5px",fontWeight:"700",cursor:"pointer"}}>Passar para o padrão</button></div>}
          {items.map((it,ix)=>{const tituloG=it.g&&it.g!==items.slice(0,ix).reverse().find(z=>z.g)?.g?it.g:"";const eQ=effQ(it);const sell=(it.c||0)*(1+(it.m||0)/100);const lt=eQ*sell;const unLabel=it.un==="m²"?"m²":it.un==="chao"?"chão":it.un==="ml"?"ml":it.un==="solda"?"m solda":"un";const unBg=it.un==="m²"?"#dbeafe":it.un==="chao"?"#d1fae5":it.un==="ml"?"#fef3c7":it.un==="solda"?"#fde8d7":"";const unColor=it.un==="m²"?"#1e40af":it.un==="chao"?"#065f46":it.un==="ml"?"#92400e":it.un==="solda"?"#b45309":"";return(
            <React.Fragment key={it.id}>{tituloG&&<div style={{fontSize:"9.5px",fontWeight:"700",color:t.textSec,padding:"11px 0 3px"}}>{tituloG}</div>}
            <div style={{display:"grid",gridTemplateColumns:"24px 1fr 50px 68px 44px 78px 24px",gap:"3px",padding:"4px 0",borderBottom:`1px solid ${t.cardBorder}`,alignItems:"center",opacity:it.on?1:.35}}>
              <button onClick={()=>ti(it.id)} style={{width:"16px",height:"16px",borderRadius:"3px",border:`2px solid ${it.on?blue:"#cbd5e1"}`,background:it.on?blue:"#fff",color:"#fff",fontSize:"9px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>{it.on?"✓":""}</button>
              <div><input value={it.n} onChange={e=>ui(it.id,"n",e.target.value)} style={{border:"none",fontSize:"11px",fontWeight:"600",width:"100%",outline:"none",background:"transparent",color:t.text}}/><div style={{display:"flex",alignItems:"center",gap:"4px"}}><input value={it.nt||""} onChange={e=>ui(it.id,"nt",e.target.value)} placeholder="obs" style={{border:"none",fontSize:"9px",color:t.textMuted,width:"calc(100% - 35px)",outline:"none",fontStyle:"italic",background:"transparent"}}/>{it.un!=="un"&&<span style={{fontSize:"7px",background:unBg,color:unColor,padding:"1px 4px",borderRadius:"3px",fontWeight:"700",whiteSpace:"nowrap"}}>{unLabel}</span>}</div>{avFiltro?.id===it.id&&<div style={{fontSize:"9px",lineHeight:1.35,marginTop:"1px",color:corFiltro}}>{avFiltro.texto}{avFiltro.tipo==="trocar"&&<button onClick={()=>setItems(p=>p.map(i=>i.id===it.id?usarConjunto(i,filtragem,CAT):i))} style={{marginLeft:"5px",padding:"1px 7px",border:`1px solid ${corFiltro}`,borderRadius:"4px",background:"transparent",color:corFiltro,fontSize:"9px",fontWeight:"700",cursor:"pointer"}}>Usar</button>}</div>}</div>
              {it.un==="un"?<input value={it.q} onChange={e=>ui(it.id,"q",parseInt(e.target.value)||0)} style={{width:"100%",padding:"2px",border:`1px solid ${t.cardBorder}`,borderRadius:"3px",textAlign:"center",fontSize:"10px",background:t.inputBg,color:t.text}}/>:<div style={{fontSize:"9px",color:blue,fontWeight:"700",textAlign:"center"}}>{eQ.toFixed(1)}</div>}
              <input value={it.c} onChange={e=>ui(it.id,"c",parseFloat(e.target.value)||0)} type="number" step="0.01" style={{width:"100%",padding:"2px",border:`1px solid ${t.cardBorder}`,borderRadius:"3px",textAlign:"right",fontSize:"10px",background:t.inputBg,color:t.text}}/>
              <div style={{display:"flex",alignItems:"center"}}><input value={it.m} onChange={e=>ui(it.id,"m",parseFloat(e.target.value)||0)} style={{width:"28px",padding:"2px",border:`1px solid ${t.cardBorder}`,borderRadius:"3px",textAlign:"center",fontSize:"10px",background:t.inputBg,color:t.text}}/><span style={{fontSize:"8px",color:t.textMuted}}>%</span></div>
              <div style={{fontSize:"10px",fontWeight:"600",color:blue,textAlign:"right"}}>{fmt(lt)}</div>
              {sistemas&&it.pl?<span/>:<button onClick={()=>ri(it.id)} style={{background:"none",border:"none",color:"#ef4444",cursor:"pointer",fontSize:"11px"}}>✕</button>}
            </div></React.Fragment>
          )})}
          <div style={{display:"flex",gap:"5px",marginTop:"10px"}}><Btn onClick={()=>setCatO(!catO)} style={{background:blue,color:"#fff",border:"none"}}>📦 Catálogo</Btn><Btn onClick={addM}>+ Manual</Btn></div>
          {catO&&<div style={{marginTop:"10px",background:t.sectionBg,borderRadius:"8px",padding:"10px",border:`1px solid ${t.cardBorder}`}}><input value={catQ} onChange={e=>setCatQ(e.target.value)} placeholder="Buscar..." style={{width:"100%",padding:"6px 8px",border:"1.5px solid #e2e8f0",borderRadius:"5px",fontSize:"11px",marginBottom:"8px",outline:"none",background:t.inputBg,color:t.text}}/><div style={{maxHeight:"200px",overflow:"auto"}}>{CAT.filter(p=>!catQ||p.n.toLowerCase().includes(catQ.toLowerCase())||p.c.toLowerCase().includes(catQ.toLowerCase())).map(p=><div key={p.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"4px 6px",background:t.card,borderRadius:"4px",border:`1px solid ${t.cardBorder}`,marginBottom:"2px"}}><div><span style={{fontSize:"7px",background:t.stampBg,color:blue,padding:"1px 4px",borderRadius:"3px",fontWeight:"600",marginRight:"3px"}}>{p.c}</span><span onClick={()=>{const nn=prompt("Editar nome:",p.n);if(nn&&nn!==p.n){const idx=CAT.findIndex(x=>x.id===p.id);if(idx>=0)CAT[idx].n=nn;setFbMsg("Nome editado (temporario)");setTimeout(()=>setFbMsg(""),2000)}}} style={{fontSize:"11px",fontWeight:"600",color:t.text,cursor:"pointer"}} title="Clique para editar">{p.n}</span>{p.un!=="un"&&<span style={{fontSize:"7px",background:p.un==="m²"?"#dbeafe":"#fef3c7",color:p.un==="m²"?"#1e40af":"#92400e",padding:"1px 4px",borderRadius:"3px",fontWeight:"700",marginLeft:"4px"}}>/{p.un}</span>}<div style={{fontSize:"9px",color:t.textMuted}}>{p.s}</div></div><div style={{display:"flex",alignItems:"center",gap:"5px"}}><span style={{fontSize:"11px",fontWeight:"700",color:blue}}>{fmt(p.p)}{p.un!=="un"?"/"+p.un:""}</span><Btn onClick={()=>addC(p)} style={{fontSize:"9px",padding:"2px 5px",background:blue,color:"#fff",border:"none"}}>+</Btn></div></div>)}</div></div>}
          <div style={{marginTop:"14px",borderTop:"2px solid #e2e8f0",paddingTop:"12px",display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"8px"}}>
            <div style={{background:"#fef2f2",borderRadius:"8px",padding:"10px",textAlign:"center",border:"1px solid #fecaca"}}><div style={{fontSize:"8px",color:"#991b1b",fontWeight:"600",textTransform:"uppercase"}}>Custo</div><div style={{fontSize:"16px",fontWeight:"800",color:"#dc2626"}}>{fmt(matC)}</div></div>
            <div style={{background:"#f0fdf4",borderRadius:"8px",padding:"10px",textAlign:"center",border:"1px solid #bbf7d0"}}><div style={{fontSize:"8px",color:"#166534",fontWeight:"600",textTransform:"uppercase"}}>Venda</div><div style={{fontSize:"16px",fontWeight:"800",color:"#16a34a"}}>{fmt(matS)}</div></div>
            <div style={{background:"#eff6ff",borderRadius:"8px",padding:"10px",textAlign:"center",border:"1px solid #bfdbfe"}}><div style={{fontSize:"8px",color:"#1e40af",fontWeight:"600",textTransform:"uppercase"}}>Lucro</div><div style={{fontSize:"16px",fontWeight:"800",color:"#2563eb"}}>{fmt(matS-matC)}</div></div>
          </div>
          <div style={{marginTop:"16px",borderTop:"1px solid #e2e8f0",paddingTop:"12px"}}><ST icon="⚠️">Por conta do cliente</ST>
            {ci.map((c,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:"5px",padding:"3px 0",borderBottom:`1px solid ${t.cardBorder}`}}><span style={{color:"#f59e0b"}}>▸</span><span style={{flex:1,fontSize:"11px",color:t.text}}>{c}</span><button onClick={()=>setCI(p=>p.filter((_,x)=>x!==i))} style={{background:"none",border:"none",color:"#ef4444",cursor:"pointer"}}>✕</button></div>)}
            <div style={{display:"flex",gap:"5px",marginTop:"5px"}}><input value={newCI} onChange={e=>setNCI(e.target.value)} placeholder="Adicionar..." onKeyDown={e=>{if(e.key==="Enter"&&newCI.trim()){setCI(p=>[...p,newCI.trim()]);setNCI("")}}} style={{flex:1,padding:"5px 7px",border:"1.5px solid #e2e8f0",borderRadius:"5px",fontSize:"10px",outline:"none",background:t.inputBg,color:t.text}}/><Btn onClick={()=>{if(newCI.trim()){setCI(p=>[...p,newCI.trim()]);setNCI("")}}}>+</Btn></div>
          </div>
        </Card>}

        {/* GARANTIAS */}
        {tab==="garantias"&&<Card t={t}><ST icon="🛡">Garantias</ST>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:"10px"}}>{guar.map(g=>(
            <div key={g.id} style={{textAlign:"center",background:g.on?"linear-gradient(135deg,#edf2ff,#f0f4ff)":"#f9fafb",borderRadius:"10px",padding:"12px",border:`1.5px solid ${g.on?"#93c5fd":"#e5e7eb"}`,opacity:g.on?1:.5}}>
              <button onClick={()=>setG(p=>p.map(gg=>gg.id===g.id?{...gg,on:!gg.on}:gg))} style={{background:g.on?blue:"#d1d5db",color:"#fff",border:"none",borderRadius:"8px",padding:"1px 7px",fontSize:"8px",cursor:"pointer",marginBottom:"4px"}}>{g.on?"Ativo":"Off"}</button>
              <div style={{fontSize:"26px",fontWeight:"800",color:blue}}>{g.y}</div><div style={{fontSize:"9px",color:t.textSec}}>anos</div>
              <input value={g.it} onChange={e=>setG(p=>p.map(gg=>gg.id===g.id?{...gg,it:e.target.value}:gg))} style={{marginTop:"3px",textAlign:"center",border:`1px solid ${t.cardBorder}`,borderRadius:"4px",padding:"2px",fontSize:"10px",width:"100%",fontWeight:"600",background:t.inputBg,color:t.text}}/>
              <div style={{display:"flex",justifyContent:"center",gap:"3px",marginTop:"4px"}}><Btn onClick={()=>setG(p=>p.map(gg=>gg.id===g.id?{...gg,y:Math.max(1,gg.y-1)}:gg))}>−</Btn><Btn onClick={()=>setG(p=>p.map(gg=>gg.id===g.id?{...gg,y:gg.y+1}:gg))}>+</Btn></div>
            </div>
          ))}</div>
        </Card>}

        {/* PAGAMENTO */}
        {tab==="pagamento"&&<Card t={t}><ST icon="💰">Valor Final</ST>
          <div style={g2}>
            <div style={{background:"#fefce8",borderRadius:"8px",padding:"12px",border:"1.5px solid #fde68a"}}><div style={{fontSize:"9px",fontWeight:"700",color:"#92400e",marginBottom:"4px"}}>🔨 MÃO DE OBRA</div><div style={{display:"flex",alignItems:"center",gap:"3px"}}><span style={{fontSize:"12px",color:"#92400e"}}>R$</span><input value={mo} onChange={e=>setMO(e.target.value.replace(/[^\d.,]/g,""))} style={{flex:1,padding:"5px",border:"1.5px solid #fde68a",borderRadius:"5px",fontSize:"16px",fontWeight:"700",textAlign:"center",outline:"none",background:"#fffbeb",color:"#92400e"}}/></div></div>
            <div style={{background:`linear-gradient(135deg,${blue},#003d7a)`,borderRadius:"8px",padding:"12px",color:"#fff",textAlign:"center"}}><div style={{fontSize:"8px",textTransform:"uppercase",letterSpacing:"1px",opacity:.8}}>Total Calculado</div><div style={{fontSize:"22px",fontWeight:"800"}}>{fmt(tCalc)}</div><div style={{fontSize:"8px",opacity:.6}}>Material + M.O.</div></div>
          </div>
          <div style={{background:"#faf5ff",borderRadius:"8px",padding:"10px",border:"1.5px solid #e9d5ff",marginTop:"12px",marginBottom:"14px"}}><div style={{fontSize:"9px",fontWeight:"700",color:"#7e22ce",marginBottom:"4px"}}>✏️ VALOR FINAL (sobrescrever)</div><div style={{display:"flex",alignItems:"center",gap:"4px"}}><span style={{fontSize:"12px",color:"#7e22ce"}}>R$</span><input value={totOv} onChange={e=>setTO(e.target.value.replace(/[^\d.,]/g,""))} placeholder={String(Math.round(tCalc))} style={{flex:1,padding:"6px",border:"1.5px solid #e9d5ff",borderRadius:"5px",fontSize:"20px",fontWeight:"800",textAlign:"center",outline:"none",color:"#7e22ce",background:"#faf5ff"}}/></div><div style={{fontSize:"8px",color:t.textMuted,textAlign:"center",marginTop:"3px"}}>Vazio = calculado</div></div>
          <div style={g2}>
            {formasPagamento(svcType).includes("pix")&&<div style={{background:"#f0fdf4",borderRadius:"8px",padding:"10px",border:"1.5px solid #86efac"}}><div style={{fontSize:"10px",fontWeight:"700",color:"#166534",marginBottom:"5px"}}>🟢 Pix</div><div style={{display:"flex",alignItems:"center",gap:"3px"}}><input value={pay.pixD} onChange={e=>setPay(p=>({...p,pixD:parseFloat(e.target.value)||0}))} style={{width:"35px",padding:"2px",border:`1px solid ${t.cardBorder}`,borderRadius:"3px",textAlign:"center",fontSize:"11px",fontWeight:"700",background:"#fff",color:"#111"}}/><span style={{fontSize:"9px",color:t.text}}>%</span></div><div style={{fontSize:"14px",fontWeight:"800",color:blue,marginTop:"3px"}}>{fmt(total*(1-pay.pixD/100))}</div></div>}
            <div style={{background:"#fefce8",borderRadius:"8px",padding:"10px",border:"1.5px solid #fde68a"}}><div style={{fontSize:"10px",fontWeight:"700",color:"#92400e",marginBottom:"5px"}}>🟡 Parcelado</div><div style={{display:"flex",alignItems:"center",gap:"3px"}}><input value={pay.entPct} onChange={e=>{const v=parseFloat(e.target.value)||0;setPay(p=>({...p,entPct:v,balPct:100-v-(parseFloat(p.midPct)||0)}))}} style={{width:"35px",padding:"2px",border:`1px solid ${t.cardBorder}`,borderRadius:"3px",textAlign:"center",fontSize:"11px",fontWeight:"700",background:"#fff",color:"#111"}}/>{(svcType==="construcao"||(parseFloat(pay.midPct)||0)>0)&&<><span style={{fontSize:"9px",color:t.text}}>%+</span><input value={pay.midPct??0} onChange={e=>{const v=parseFloat(e.target.value)||0;setPay(p=>({...p,midPct:v,balPct:100-(parseFloat(p.entPct)||0)-v}))}} style={{width:"35px",padding:"2px",border:`1px solid ${t.cardBorder}`,borderRadius:"3px",textAlign:"center",fontSize:"11px",fontWeight:"700",background:"#fff",color:"#111"}}/></>}<span style={{fontSize:"9px",color:t.text}}>%+{pay.balPct}%</span></div><div style={{fontSize:"11px",color:"#78350f",marginTop:"3px"}}>{fmt(total*pay.entPct/100)}+{(parseFloat(pay.midPct)||0)>0&&<>{fmt(total*pay.midPct/100)}+</>}{fmt(total*pay.balPct/100)}</div></div>
            <div style={{background:"#eef2ff",borderRadius:"8px",padding:"10px",border:"1.5px solid #c7d2fe"}}><div style={{fontSize:"10px",fontWeight:"700",color:"#3730a3",marginBottom:"5px"}}>🔵 Cartão</div><div style={{display:"flex",alignItems:"center",gap:"3px",marginBottom:"2px"}}><input value={pay.noFee} onChange={e=>setPay(p=>({...p,noFee:parseInt(e.target.value)||0}))} style={{width:"28px",padding:"2px",border:`1px solid ${t.cardBorder}`,borderRadius:"3px",textAlign:"center",fontSize:"11px",fontWeight:"700",background:"#fff",color:"#111"}}/><span style={{fontSize:"9px",color:t.text}}>x s/juros</span></div><div style={{display:"flex",alignItems:"center",gap:"3px"}}><input value={pay.wFee} onChange={e=>setPay(p=>({...p,wFee:parseInt(e.target.value)||0}))} style={{width:"28px",padding:"2px",border:`1px solid ${t.cardBorder}`,borderRadius:"3px",textAlign:"center",fontSize:"11px",fontWeight:"700",background:"#fff",color:"#111"}}/><span style={{fontSize:"9px",color:t.text}}>x c/juros</span></div></div>
            {formasPagamento(svcType).includes("btc")&&<div style={{background:"#fdf4ff",borderRadius:"8px",padding:"10px",border:"1.5px solid #e9d5ff"}}><div style={{fontSize:"10px",fontWeight:"700",color:"#7e22ce",marginBottom:"5px"}}>🟣 Bitcoin</div><div style={{display:"flex",alignItems:"center",gap:"3px"}}><input value={pay.btcD} onChange={e=>setPay(p=>({...p,btcD:parseFloat(e.target.value)||0}))} style={{width:"35px",padding:"2px",border:`1px solid ${t.cardBorder}`,borderRadius:"3px",textAlign:"center",fontSize:"11px",fontWeight:"700",background:"#fff",color:"#111"}}/><span style={{fontSize:"9px",color:t.text}}>%</span></div><div style={{fontSize:"14px",fontWeight:"800",color:"#7e22ce",marginTop:"3px"}}>{fmt(total*(1-pay.btcD/100))}</div></div>}
          </div>
        </Card>}

        {/* HISTÓRICO - POR TIPO + FECHADOS */}
        {tab==="historico"&&<Card t={t}>{(()=>{
          const isFechado=q=>["cliente","fechou","execucao","concluido"].includes(q.status);
          const searchLower=histSearch.toLowerCase();
          const matchSearch=q=>!histSearch||[q.cN,q.ps,q.cC,q.stamp].filter(Boolean).some(v=>v.toLowerCase().includes(searchLower));
          const histTabs=[
            {id:"construcao",icon:"🏗️",label:"Construção",color:"#0369a1"},
            {id:"revestimento",icon:"🎨",label:"Revestimento",color:"#7c3aed"},
            {id:"reforma",icon:"🔧",label:"Reforma",color:"#b45309"},
            {id:"fechados",icon:"🤝",label:"Fechados",color:"#16a34a"},
          ];
          const getList=()=>{
            if(histTab==="fechados") return hist.filter(q=>isFechado(q)&&matchSearch(q));
            return hist.filter(q=>!isFechado(q)&&q.type===histTab&&matchSearch(q));
          };
          const filtered=getList();
          const countFor=id=>{
            if(id==="fechados") return hist.filter(isFechado).length;
            return hist.filter(q=>!isFechado(q)&&q.type===id).length;
          };
          return <>
          {/* HEADER */}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"12px",flexWrap:"wrap",gap:"6px"}}>
            <ST icon="📋">Orçamentos</ST>
            <div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>
              <Btn onClick={()=>setShowManualOrc(true)} style={{fontSize:"9px",padding:"4px 10px",background:"#7c3aed",color:"#fff",border:"none"}}>+ Registrar Manual</Btn>
              {hist.length>0&&<Btn onClick={exportCSV} style={{fontSize:"9px",padding:"4px 10px",background:"#16a34a",color:"#fff",border:"none"}}>📊 Exportar CSV</Btn>}
              <Btn onClick={exportarDados} style={{fontSize:"9px",padding:"4px 10px",background:"#0369a1",color:"#fff",border:"none"}}>⬇️ Backup</Btn>
              <label style={{fontSize:"9px",padding:"4px 10px",background:"#b45309",color:"#fff",borderRadius:"6px",cursor:"pointer",fontWeight:"600"}}>⬆️ Restaurar<input type="file" accept=".json" onChange={importarDados} style={{display:"none"}}/></label>
            </div>
          </div>
          {/* BUSCA */}
          <input value={histSearch} onChange={e=>setHistSearch(e.target.value)} placeholder="🔍 Buscar por nome, dimensões (10x5), cidade, identificador..." style={{width:"100%",padding:"8px 12px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"8px",fontSize:"11px",background:t.inputBg,color:t.text,outline:"none",marginBottom:"10px",boxSizing:"border-box"}}/>
          {/* SUB-ABAS */}
          <div style={{display:"flex",gap:"4px",marginBottom:"12px",flexWrap:"wrap"}}>
            {histTabs.map(ht=>{const cnt=countFor(ht.id);return <button key={ht.id} onClick={()=>setHistTab(ht.id)} style={{padding:"6px 12px",borderRadius:"8px",border:`1.5px solid ${histTab===ht.id?ht.color:"#e2e8f0"}`,background:histTab===ht.id?ht.color+"15":"transparent",color:histTab===ht.id?ht.color:t.textSec,fontSize:"10px",fontWeight:"700",cursor:"pointer",display:"flex",alignItems:"center",gap:"4px"}}>{ht.icon} {ht.label} <span style={{background:histTab===ht.id?ht.color+"22":t.cardBorder,padding:"1px 6px",borderRadius:"10px",fontSize:"9px",fontWeight:"800",color:histTab===ht.id?ht.color:t.textMuted}}>{cnt}</span></button>})}
          </div>
          {/* LISTA */}
          {hist.length===0?<div style={{textAlign:"center",padding:"24px",color:t.textMuted}}><div style={{fontSize:"28px"}}>📭</div><div style={{fontSize:"11px"}}>Nenhum salvo.</div></div>:
          filtered.length===0?<div style={{textAlign:"center",padding:"20px",color:t.textMuted}}><div style={{fontSize:"24px"}}>{histSearch?"🔍":"📭"}</div><div style={{fontSize:"11px",marginTop:"4px"}}>{histSearch?"Nenhum resultado para a busca":"Nenhum orçamento nesta categoria"}</div></div>:
          <div style={{display:"flex",flexDirection:"column",gap:"4px"}}>
            {filtered.map(q=>{
              const fechado=isFechado(q);
              const borderColor=fechado?"#16a34a":histTabs.find(h=>h.id===q.type)?.color||"#f59e0b";
              return <div key={q.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 10px",background:t.sectionBg,borderRadius:"7px",border:`1.5px solid ${t.cardBorder}`,borderLeft:`3px solid ${borderColor}`}}>
                <div onClick={()=>load(q)} style={{flex:1,cursor:"pointer",minWidth:0}}>
                  <div style={{fontSize:"11px",fontWeight:"700",color:t.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{fechado?"🤝 ":""}{q.cN||"Sem nome"} {q.stamp?`· ${q.stamp}`:""}</div>
                  <div style={{fontSize:"8.5px",color:t.textMuted}}>{q.date} · {SVC.find(s=>s.id===q.type)?.label} · {q.ps}m · {q.cC}</div>
                  {fechado&&<div style={{fontSize:"8px",color:t.textMuted}}>Fechou: {q.closedDate||"—"} · CPF: {q.data?.client?.cpf||"—"} · Tel: {q.data?.client?.phone||"—"}</div>}
                </div>
                <div style={{display:"flex",alignItems:"center",gap:"5px",flexShrink:0}}>
                  <div style={{fontSize:"13px",fontWeight:"800",color:borderColor}}>{fmt(parseFloat(q.tot)||0)}</div>
                  {/* enviarOrcamento, não sendOrcWA cru: o botão do Histórico era o
                      único caminho de PDF que não registrava interação nem movia a
                      etapa, mesmo quando o envio confirmava. */}
                  {!fechado&&<><Btn onClick={()=>enviarOrcamento(q)} style={{fontSize:"8px",padding:"3px 7px",background:"#128c7e",color:"#fff",border:"none",display:"flex",alignItems:"center",gap:"3px"}}><FileTextIcon size={12} color="#fff"/>PDF</Btn>
                  <Btn onClick={()=>msgWA(q)} style={{fontSize:"8px",padding:"3px 7px",background:"#25d366",color:"#fff",border:"none",display:"flex",alignItems:"center",gap:"3px"}}><MessageCircleIcon size={12} color="#fff"/>Zap</Btn>
                  <Btn onClick={()=>toClient(q.id)} style={{fontSize:"8px",padding:"3px 7px",background:"#16a34a",color:"#fff",border:"none",display:"flex",alignItems:"center",gap:"3px"}}><CheckIcon size={12} color="#fff"/>Fechou</Btn></>}
                  {fechado&&<><Btn onClick={()=>{setVC(q);initCE(q);setTab("contratos")}} style={{fontSize:"8px",padding:"3px 7px",background:"#7c3aed",color:"#fff",border:"none"}}>📝 Contrato</Btn>
                  <Btn onClick={()=>toBack(q.id)} style={{fontSize:"8px",padding:"3px 5px",background:"#f59e0b",color:"#fff",border:"none"}}>↩ Lead</Btn></>}
                  <Btn onClick={()=>load(q)} style={{fontSize:"8px",padding:"3px 5px",background:blue,color:"#fff",border:"none"}}>Abrir</Btn>
                  <Btn onClick={()=>cloneQ(q)} style={{fontSize:"8px",padding:"3px 5px",background:"#8b5cf6",color:"#fff",border:"none"}}>Clonar</Btn>
                  <button title="Excluir orçamento" onClick={e=>{e.stopPropagation();delQ(q)}} style={{background:"none",border:"none",color:"#ef4444",cursor:"pointer",fontSize:"12px"}}>🗑</button>
                </div>
              </div>;
            })}
          </div>}
          </>;
        })()}</Card>}

        {/* CRM */}
        {tab==="crm"&&<Card t={t}><CercaDeErro area="CRM">{(()=>{ try {
          const activePipe=PIPE.filter(p=>p.id!=="perdido");
          // Cache getDaysSince per lead to avoid repeated date parsing
          const daysCache={};
          const getCachedDays=(qId)=>{if(daysCache[qId]===undefined)daysCache[qId]=getDaysSince(qId);return daysCache[qId]};
          // Mesmo motivo do cache acima: ultimaMov cruza interações e conversas,
          // e a ordenação chama a função O(n log n) vezes.
          const movCache={};
          const getCachedMov=(q)=>{if(movCache[q.id]===undefined)movCache[q.id]=ultimaMov(q);return movCache[q.id]};
          const fechados=hist.filter(q=>["fechou","execucao","concluido"].includes(q.status));
          const ativos=hist.filter(q=>!["concluido","perdido"].includes(q.status));
          const perdidos=hist.filter(q=>q.status==="perdido");
          // Contagem por CLIENTE, nao por documento: dois orcamentos do mesmo
          // cliente sao um lead so, e quando fecha vale o que fechou
          // (services/leadUnico.js). Os arrays acima seguem existindo para os
          // detalhes que sao por orcamento mesmo.
          const mFunil=metricasFunil(hist);
          const gruposLead=agruparLeads(hist);
          const dupMap=mapaDuplicados(hist);
          const receita=mFunil.receita;
          // Taxa de vitória: só sobre leads DECIDIDOS (fechados+perdidos) — a taxa
          // antiga dividia pelo total e era diluída pelos leads ainda em aberto
          const txConv=mFunil.txConv;
          const winRate=mFunil.winRate;
          const ticketMedio=mFunil.ticketMedio;
          // Maior orçamento em aberto — normaliza o peso do valor no lead score
          const maiorValorPipe=mFunil.maiorValorAtivo;
          const followUps=hist.filter(q=>{const s=q.status||"lead";if(!["lead","negociacao"].includes(s))return false;const d=getCachedDays(q.id);return d>=REGUA.followUp&&d<REGUA.desconhecido});
          const overdueNC=Object.keys(crmNextContact).filter(id=>isNextContactOverdue(id)&&hist.find(q=>q.id==id&&!["concluido","perdido"].includes(q.status)));

          const filteredHist=hist.filter(q=>{
            if(!crmShowLost&&q.status==="perdido")return false;
            if(crmSearch&&!q.cN?.toLowerCase().includes(crmSearch.toLowerCase())&&!q.data?.client?.city?.toLowerCase().includes(crmSearch.toLowerCase()))return false;
            if(crmSvcF!=="todos"&&q.type!==crmSvcF)return false;
            return true;
          });

          const notePanelProps={t,crmNoteType,setCrmNoteType,noteInputRef:crmNoteInputRef,newNote,setNewNote,addInteracao,crmNextContact,isNextContactOverdue,setNextContact,crmTags,setLeadTag,interacoes};

          return <>
          {/* HEADER */}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"14px",flexWrap:"wrap",gap:"8px"}}>
            <div style={{display:"flex",alignItems:"center",gap:"10px",flexWrap:"wrap"}}>
              <span style={{fontSize:"14px",fontWeight:"800",color:blue}}>📈 CRM — Pipeline de Vendas</span>
              <CanalStatus/>
              {suportaNotificacao()&&notifPerm!=="granted"&&
                <button onClick={async()=>{const p=await pedirPermissao();setNotifPerm(p)}} title="Avisa quando um cliente ficar esperando resposta (só com o painel aberto)" style={{padding:"4px 9px",borderRadius:"20px",border:`1px solid ${t.cardBorder}`,background:"transparent",color:t.textSec,fontSize:"9px",fontWeight:"700",cursor:"pointer"}}>🔔 Ativar avisos</button>}
            </div>
            <div style={{display:"flex",gap:"4px",alignItems:"center"}}>
              <button onClick={syncGoogleContacts} disabled={syncingContacts} style={{padding:"5px 10px",borderRadius:"6px",border:`1.5px solid ${t.cardBorder}`,background:"transparent",color:t.textSec,fontSize:"9px",fontWeight:"700",cursor:syncingContacts?"wait":"pointer",opacity:syncingContacts?0.6:1}}>{syncingContacts?"⏳ Sincronizando...":"🔄 Contatos Google"}</button>
              {syncMsg&&<span style={{fontSize:"9px",color:syncMsg.includes("Erro")?"#e74c3c":"#27ae60"}}>{syncMsg}</span>}
              {[["pipeline","🗂️","Pipeline"],["agenda","📅","Agenda"],["funil","🔻","Funil"],["lista","☰","Lista"],["dashboard","📊","Analytics"],["origem","📣","Origem"],["perdas","🔍","Perdas"]].map(([k,ic,lb])=><button key={k} onClick={()=>setCrmView(k)} style={{padding:"5px 10px",borderRadius:"6px",border:`1.5px solid ${crmView===k?(k==="perdas"?"#dc2626":blue):t.cardBorder}`,background:crmView===k?(k==="perdas"?"#fef2f2":blue):"transparent",color:crmView===k?(k==="perdas"?"#dc2626":"#fff"):t.textSec,fontSize:"9px",fontWeight:"700",cursor:"pointer"}}>{ic} {lb}</button>)}
            </div>
          </div>

          {hist.length===0?<div style={{textAlign:"center",padding:"32px",color:t.textMuted}}><div style={{fontSize:"40px"}}>📈</div><div style={{fontSize:"12px",marginTop:"8px"}}>Salve orçamentos para gerenciar no CRM</div></div>:<>

          {/* ── ANALYTICS ── */}
          {crmView==="dashboard"&&<>
            {/* KPIs */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"8px",marginBottom:"14px"}}>
              {[
                {label:mFunil.orcamentosExtras>0?`Clientes (${hist.length} orcamentos)`:"Clientes",val:mFunil.leads,color:blue,bg:"linear-gradient(135deg,#0055a4,#003d7a)"},
                {label:"Ativos",val:mFunil.ativos,color:"#f97316",bg:"linear-gradient(135deg,#f97316,#ea580c)"},
                {label:"Fechados",val:mFunil.fechados,color:"#16a34a",bg:"linear-gradient(135deg,#16a34a,#15803d)"},
                {label:`Conversão real (geral ${txConv}%)`,val:winRate+"%",color:"#8b5cf6",bg:"linear-gradient(135deg,#8b5cf6,#7c3aed)"},
                {label:"Ticket Médio",val:fmt(ticketMedio),color:"#f59e0b",bg:"linear-gradient(135deg,#f59e0b,#d97706)"},
                {label:"Follow-up",val:followUps.length+(overdueNC.length>0?"  ⏰"+overdueNC.length:""),color:"#dc2626",bg:"linear-gradient(135deg,#dc2626,#991b1b)"},
              ].map((k,i)=><div key={i} style={{borderRadius:"10px",padding:"12px",color:"#fff",background:k.bg}}><div style={{fontSize:"18px",fontWeight:"800"}}>{k.val}</div><div style={{fontSize:"8px",opacity:.85,marginTop:"2px",fontWeight:"600",textTransform:"uppercase",letterSpacing:".5px"}}>{k.label}</div></div>)}
            </div>
            {/* Receita total */}
            <div style={{background:"linear-gradient(135deg,#001d3d,#0055a4)",borderRadius:"10px",padding:"14px",marginBottom:"14px",color:"#fff",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div><div style={{fontSize:"9px",opacity:.7,fontWeight:"600",textTransform:"uppercase",letterSpacing:"1px"}}>Receita Total Fechada</div><div style={{fontSize:"26px",fontWeight:"800"}}>{fmt(receita)}</div></div>
              <div style={{textAlign:"right"}}><div style={{fontSize:"9px",opacity:.7}}>Perdidos</div><div style={{fontSize:"16px",fontWeight:"700",color:"#fca5a5"}}>{mFunil.perdidos} leads</div></div>
            </div>
            {/* Funil */}
            <div style={{background:t.sectionBg,borderRadius:"10px",padding:"12px",border:`1px solid ${t.cardBorder}`,marginBottom:"14px"}}>
              <div style={{fontSize:"11px",fontWeight:"700",color:t.text,marginBottom:"10px"}}>Funil de Vendas</div>
              {activePipe.map(stage=>{const doStage=gruposLead.filter(g=>(g.status||"lead")===stage.id);const cnt=doStage.length;const pct=gruposLead.length>0?Math.round((cnt/gruposLead.length)*100):0;const val=doStage.reduce((s,g)=>s+g.valor,0);return <div key={stage.id} style={{marginBottom:"6px"}}><div style={{display:"flex",justifyContent:"space-between",fontSize:"9px",marginBottom:"2px"}}><span style={{fontWeight:"700",color:stage.color}}>{stage.icon} {stage.label}</span><span style={{color:t.textSec}}>{cnt} leads · {fmt(val)}</span></div><div style={{height:"10px",background:t.cardBorder,borderRadius:"5px",overflow:"hidden"}}><div style={{height:"100%",width:pct+"%",background:stage.color,borderRadius:"5px",transition:"width .5s"}}/></div></div>})}
            </div>
            {/* Tempo médio por etapa — só conta leads com stageSince gravado */}
            {(()=>{
              const porEtapa=activePipe.map(stage=>{
                const comData=hist.filter(q=>(q.status||"lead")===stage.id&&diasNaEtapa(q)!==null);
                if(comData.length===0)return null;
                const media=Math.round(comData.reduce((s2,q)=>s2+diasNaEtapa(q),0)/comData.length);
                return{stage,media,n:comData.length};
              }).filter(Boolean);
              if(porEtapa.length===0)return null;
              const maxM=Math.max(...porEtapa.map(p=>p.media),1);
              return <div style={{background:t.sectionBg,borderRadius:"10px",padding:"12px",border:`1px solid ${t.cardBorder}`,marginBottom:"14px"}}>
                <div style={{fontSize:"11px",fontWeight:"700",color:t.text,marginBottom:"3px"}}>⏱️ Tempo Médio em Cada Etapa</div>
                <div style={{fontSize:"8px",color:t.textMuted,marginBottom:"9px"}}>Onde os negócios ficam parados. Conta só os leads movidos depois desta atualização.</div>
                {porEtapa.map(({stage,media,n})=><div key={stage.id} style={{marginBottom:"6px"}}>
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:"9px",marginBottom:"2px"}}>
                    <span style={{fontWeight:"700",color:stage.color}}>{stage.icon} {stage.label}</span>
                    <span style={{color:t.textSec}}>{media}d em média · {n} lead{n!==1?"s":""}</span>
                  </div>
                  <div style={{height:"8px",background:t.cardBorder,borderRadius:"4px",overflow:"hidden"}}>
                    <div style={{height:"100%",width:Math.round((media/maxM)*100)+"%",background:stage.color,borderRadius:"4px"}}/>
                  </div>
                </div>)}
              </div>;
            })()}
            {/* Por tipo de serviço */}
            <div style={{background:t.sectionBg,borderRadius:"10px",padding:"12px",border:`1px solid ${t.cardBorder}`,marginBottom:"14px"}}>
              <div style={{fontSize:"11px",fontWeight:"700",color:t.text,marginBottom:"10px"}}>Receita por Tipo de Serviço</div>
              {SVC.map(sv=>{const items=fechados.filter(q=>q.type===sv.id);const val=items.reduce((s,q)=>s+(parseFloat(q.tot)||0),0);const pct=receita>0?Math.round((val/receita)*100):0;return <div key={sv.id} style={{marginBottom:"6px"}}><div style={{display:"flex",justifyContent:"space-between",fontSize:"9px",marginBottom:"2px"}}><span style={{fontWeight:"600",color:t.text}}>{sv.icon} {sv.label}</span><span style={{color:t.textSec}}>{items.length}x · {fmt(val)} ({pct}%)</span></div><div style={{height:"8px",background:t.cardBorder,borderRadius:"4px",overflow:"hidden"}}><div style={{height:"100%",width:pct+"%",background:blue,borderRadius:"4px"}}/></div></div>})}
            </div>
            {/* Top cidades */}
            <div style={{background:t.sectionBg,borderRadius:"10px",padding:"12px",border:`1px solid ${t.cardBorder}`,marginBottom:"14px"}}>
              <div style={{fontSize:"11px",fontWeight:"700",color:t.text,marginBottom:"10px"}}>Top Cidades</div>
              {(()=>{const cc={};hist.forEach(q=>{const c=q.data?.client?.city||q.cC||"Não informada";cc[c]=(cc[c]||0)+1});return Object.entries(cc).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([c,n])=><div key={c} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"4px 0",borderBottom:`1px solid ${t.cardBorder}`}}><span style={{fontSize:"10px",fontWeight:"600",color:t.text}}>📍 {c}</span><span style={{fontSize:"10px",fontWeight:"800",color:blue,background:blue+"15",padding:"1px 7px",borderRadius:"9px"}}>{n}</span></div>)})()}
            </div>
            {/* Clientes por ano */}
            <div style={{background:t.sectionBg,borderRadius:"10px",padding:"12px",border:`1px solid ${t.cardBorder}`}}>
              <div style={{fontSize:"11px",fontWeight:"700",color:t.text,marginBottom:"10px"}}>📅 Clientes por Ano</div>
              {(()=>{
                const byYear={};
                hist.forEach(q=>{const y=q.id?new Date(parseInt(q.id)).getFullYear():new Date().getFullYear();byYear[y]=(byYear[y]||0)+1});
                const entries=Object.entries(byYear).sort((a,b)=>b[0]-a[0]);
                const maxV=Math.max(...entries.map(e=>e[1]),1);
                return entries.map(([y,n])=>{
                  const receitaAno=hist.filter(q=>{const yr=q.id?new Date(parseInt(q.id)).getFullYear():new Date().getFullYear();return yr==y&&["fechou","execucao","concluido"].includes(q.status);}).reduce((s,q)=>s+(parseFloat(q.tot)||0),0);
                  return <div key={y} style={{marginBottom:"8px"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:"9px",marginBottom:"3px"}}>
                      <span style={{fontWeight:"700",color:t.text}}>📅 {y}</span>
                      <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
                        <span style={{color:t.textSec}}>{n} lead{n!==1?"s":""}</span>
                        {receitaAno>0&&<span style={{color:"#16a34a",fontWeight:"700"}}>{fmt(receitaAno)}</span>}
                      </div>
                    </div>
                    <div style={{height:"10px",background:t.cardBorder,borderRadius:"5px",overflow:"hidden"}}>
                      <div style={{height:"100%",width:Math.round((n/maxV)*100)+"%",background:blue,borderRadius:"5px",transition:"width .5s"}}/>
                    </div>
                  </div>;
                });
              })()}
            </div>
          </>}

          {/* ── PIPELINE ── */}
          {crmView==="pipeline"&&<>
            {/* Filtros */}
            <div style={{display:"flex",gap:"6px",marginBottom:"10px",flexWrap:"wrap",alignItems:"center"}}>
              <input value={crmSearch} onChange={e=>setCrmSearch(e.target.value)} placeholder="🔍 Buscar cliente ou cidade..." style={{flex:1,minWidth:"140px",padding:"6px 10px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"6px",fontSize:"10px",background:t.inputBg,color:t.text,outline:"none"}}/>
              <select value={crmSvcF} onChange={e=>setCrmSvcF(e.target.value)} style={{padding:"6px 8px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"6px",fontSize:"9px",background:t.inputBg,color:t.text}}>
                <option value="todos">Todos serviços</option>
                {SVC.map(sv=><option key={sv.id} value={sv.id}>{sv.label}</option>)}
              </select>
              <button onClick={()=>setCrmShowLost(p=>!p)} style={{padding:"6px 10px",borderRadius:"6px",border:`1.5px solid ${crmShowLost?"#dc2626":t.cardBorder}`,background:crmShowLost?"#fef2f2":"transparent",color:crmShowLost?"#dc2626":t.textSec,fontSize:"9px",fontWeight:"700",cursor:"pointer"}}>❌ Perdidos</button>
            </div>
            {/* Funil desalinhado: leads que o motor diz estar na coluna errada */}
            <RevisaoEtapas automaticas={etapasSugeridas.automaticas} revisar={etapasSugeridas.revisar}
              t={t} fmt={fmt} auto={crmEtapaAuto} setAuto={(v)=>patchCrmMeta({etapaAuto:v})}
              onAplicar={(item)=>aplicarEtapas([item])} onAplicarTodas={()=>aplicarEtapas(etapasSugeridas.automaticas)}
              onIgnorar={ignorarEtapa}/>
            {/* Rascunhos que o Vini deixou prontos pela conversa */}
            <RascunhosBot rascunhos={rascunhosBot} t={t} fmtPhone={waFmtPhone}
              onAbrir={(r)=>{abrirRascunhoBot(r);setTab("cliente")}} onDescartar={descartarRascunhoBot}/>
            {/* SLA: cliente esperando resposta humana há mais de 1h */}
            <AlertaSLA waConvs={waConvs} t={t} fmtPhone={waFmtPhone} onAbrirConversa={(ph)=>{setTab("whatsapp");setWaChat(ph)}}/>
            {/* Tarefas de Hoje — follow-up acionável em 1 clique */}
            <TodayTasks hist={hist} getDays={getCachedDays} fmt={fmt} t={t} blue={blue} crmNextContact={crmNextContact} setNextContact={setNextContact} addInteracao={addInteracao} onResumo={notificarResumoDiario} achaConversa={(q)=>conversaDoLead(q,waConvs,crmVinculos)}/>
            {/* Ordenação das colunas.
                O padrão passou a ser "movimentação": abrir o CRM depois de
                atender alguém e achar a pessoa no topo da coluna vale mais no
                dia a dia do que a ordem teórica de prioridade — que continua
                a um clique, para quando a pergunta for "quem eu ligo primeiro?". */}
            <div style={{display:"flex",gap:"6px",alignItems:"center",marginBottom:"6px"}}>
              <span style={{fontSize:"9px",color:t.textMuted,fontWeight:"600"}}>Ordenar colunas:</span>
              {[["mov","🕒 Movimentação","Quem foi mexido por último aparece primeiro"],["score","🔥 Prioridade","Valor × etapa × tempo parado × engajamento"]].map(([k,lb,tt])=>
                <button key={k} title={tt} onClick={()=>setCrmPipeSort(k)} style={{padding:"4px 9px",borderRadius:"6px",border:`1.5px solid ${crmPipeSort===k?blue:t.cardBorder}`,background:crmPipeSort===k?blue:"transparent",color:crmPipeSort===k?"#fff":t.textSec,fontSize:"9px",fontWeight:"700",cursor:"pointer"}}>{lb}</button>)}
            </div>
            {/* Pipeline columns */}
            <div style={{display:"flex",gap:"8px",overflowX:"auto",paddingBottom:"8px"}}>
              {(crmShowLost?PIPE:activePipe).map(stage=>{
                const items=filteredHist
                  .filter(q=>(q.status||"lead")===stage.id||(stage.id==="lead"&&!PIPE.find(p=>p.id===(q.status||"lead"))))
                  .map(q=>({q,_s:crmPipeSort==="score"
                    ?leadScore({q,dias:getCachedDays(q.id),conv:conversaDoLead(q,waConvs,crmVinculos),maiorValor:maiorValorPipe})
                    :getCachedMov(q)}))
                  .sort((a,b)=>b._s-a._s)
                  .map(x=>x.q);
                const stageVal=items.reduce((s,q)=>s+(parseFloat(q.tot)||0),0);
                return <div key={stage.id} style={{minWidth:"175px",flex:1}}>
                  <div style={{background:stage.color+"22",borderRadius:"8px 8px 0 0",padding:"8px 10px",borderBottom:`3px solid ${stage.color}`}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <div style={{fontSize:"11px",fontWeight:"700",color:stage.color}}>{stage.icon} {stage.label}</div>
                      <div style={{fontSize:"10px",fontWeight:"800",color:stage.color,background:stage.color+"22",borderRadius:"10px",padding:"1px 6px"}}>{items.length}</div>
                    </div>
                    <div style={{fontSize:"8px",color:stage.color,opacity:.8,fontWeight:"600",marginTop:"2px"}}>{fmt(stageVal)}</div>
                  </div>
                  <div
                    onDragOver={e=>{e.preventDefault();if(dragOverStage!==stage.id)setDragOverStage(stage.id)}}
                    onDragLeave={()=>setDragOverStage(null)}
                    onDrop={e=>{e.preventDefault();if(dragLead&&(dragLead.status||"lead")!==stage.id)movePipe(dragLead.id,stage.id);setDragLead(null);setDragOverStage(null)}}
                    style={{background:dragOverStage===stage.id?stage.color+"18":t.sectionBg,borderRadius:"0 0 8px 8px",padding:"6px",minHeight:"80px",border:`1px ${dragOverStage===stage.id?"dashed":"solid"} ${dragOverStage===stage.id?stage.color:t.cardBorder}`,borderTop:"none",display:"flex",flexDirection:"column",gap:"5px",transition:"background .15s"}}>
                    {items.length===0?<div style={{fontSize:"9px",color:t.textMuted,textAlign:"center",padding:"16px"}}>—</div>:
                    items.map(q=>{
                      const days=getCachedDays(q.id);
                      const temp=getTemp(q.id,q.status,days);
                      const overdue=isNextContactOverdue(q.id);
                      const tags=crmTags[q.id]||[];
                      const isFollowUp=["lead","negociacao"].includes(q.status||"lead")&&days>=REGUA.followUp&&days<REGUA.desconhecido;
                      const score=leadScore({q,dias:days,conv:conversaDoLead(q,waConvs,crmVinculos),maiorValor:maiorValorPipe});
                      const faixa=faixaScore(score);
                      const naEtapa=diasNaEtapa(q);
                      return <div key={q.id}
                        draggable
                        onDragStart={()=>setDragLead(q)}
                        onDragEnd={()=>{setDragLead(null);setDragOverStage(null)}}
                        style={{background:t.card,borderRadius:"8px",padding:"8px",border:`1px solid ${overdue?"#fca5a5":t.cardBorder}`,boxShadow:"0 1px 3px rgba(0,0,0,.04)",opacity:dragLead?.id===q.id?0.4:1,cursor:"grab"}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"3px"}}>
                          <div style={{flex:1,minWidth:0}}>
                            <div style={{fontSize:"11px",fontWeight:"700",color:t.text,lineHeight:"1.2",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:"4px"}}>
                              <span style={{overflow:"hidden",textOverflow:"ellipsis"}}>{q.cN||"Sem nome"}</span>
                              {/* Mesmo cliente com mais de um orcamento: o funil ja
                                  conta os dois como UM lead, e o selo evita tratar o
                                  segundo card como cliente novo. */}
                              {dupMap[q.id]&&<span title={`${dupMap[q.id].quantos} orcamentos deste mesmo cliente — no funil conta como 1 lead${dupMap[q.id].ehPrincipal?"":". Este nao e o mais avancado."}`} style={{fontSize:"6px",background:dupMap[q.id].ehPrincipal?"#0055a41f":"#94a3b81f",color:dupMap[q.id].ehPrincipal?"#0055a4":"#64748b",padding:"1px 3px",borderRadius:"3px",fontWeight:"800",flexShrink:0}}>{dupMap[q.id].ehPrincipal?`1 de ${dupMap[q.id].quantos}`:`2º orc.`}</span>}
                            </div>
                            <div style={{fontSize:"8px",color:t.textMuted,marginTop:"2px"}}>{[q.data?.client?.city,q.ps&&q.ps+"m",days<999&&(days+"d"),naEtapa!==null&&`${naEtapa}d nesta etapa`].filter(Boolean).join(" · ")}</div>
                          </div>
                          <div style={{textAlign:"right",flexShrink:0,marginLeft:"6px"}}>
                            <div style={{fontSize:"12px",fontWeight:"800",color:stage.color}}>{fmt(parseFloat(q.tot)||0)}</div>
                            <div style={{display:"flex",gap:"2px",justifyContent:"flex-end",marginTop:"1px"}}>
                              {temp&&<span style={{fontSize:"10px"}}>{temp.icon}</span>}
                              <span title={`Prioridade ${faixa.label} (${score}/100): valor x etapa x tempo parado x engajamento`} style={{fontSize:"6px",background:faixa.cor+"1f",color:faixa.cor,padding:"1px 3px",borderRadius:"3px",fontWeight:"800"}}>{score}</span>
                              {isFollowUp&&<span style={{fontSize:"6px",background:"#fef2f2",color:"#dc2626",padding:"1px 3px",borderRadius:"3px",fontWeight:"700"}}>UP</span>}
                              {overdue&&<span style={{fontSize:"6px",background:"#fef2f2",color:"#dc2626",padding:"1px 3px",borderRadius:"3px",fontWeight:"700"}}>⏰</span>}
                            </div>
                          </div>
                        </div>
                        {tags.length>0&&<div style={{display:"flex",gap:"2px",flexWrap:"wrap",marginBottom:"4px"}}>{tags.map(tg=><span key={tg} style={{fontSize:"6px",padding:"1px 4px",borderRadius:"8px",background:blue+"15",color:blue,fontWeight:"700"}}>{tg}</span>)}</div>}
                        {crmNextContact[q.id]&&<div style={{fontSize:"7px",marginBottom:"4px",color:overdue?"#dc2626":"#16a34a",fontWeight:"600"}}>📅 {overdue?"Atrasado":"Próx"}: {new Date(crmNextContact[q.id]+"T12:00").toLocaleDateString("pt-BR")}</div>}
                        <div style={{display:"flex",gap:"2px",marginTop:"4px"}}>
                          <button title="Abrir Chat WhatsApp" onClick={()=>{const conv=conversaDoLead(q,waConvs,crmVinculos);if(conv){setCrmChatPhone(conv.phone)}else{msgWA(q)}}} style={{flex:1,fontSize:"8px",padding:"3px",borderRadius:"4px",border:"none",background:"#25d366",color:"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><MessageCircleIcon size={13} color="#fff"/></button>
                          <button title="PDF" onClick={()=>enviarOrcamento(q)} style={{flex:1,fontSize:"8px",padding:"3px",borderRadius:"4px",border:"none",background:"#128c7e",color:"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><FileTextIcon size={13} color="#fff"/></button>
                          <RescueButton q={q} daysSince={days} onClick={(q)=>setRescueModal({q,days:getCachedDays(q.id)})} compact={true}/>
                          {!["concluido","perdido"].includes(stage.id)&&<select title="Mover" value="" onChange={e=>{if(e.target.value)movePipe(q.id,e.target.value);e.target.value=""}} style={{flex:2,fontSize:"7px",padding:"2px",borderRadius:"4px",border:`1px solid ${t.cardBorder}`,background:t.inputBg,color:t.text,cursor:"pointer"}}>
                            <option value="">→ Mover</option>
                            {PIPE.filter(p=>p.id!==(q.status||"lead")).map(p=><option key={p.id} value={p.id}>{p.icon} {p.label}</option>)}
                          </select>}
                          <button title="Notas" onClick={()=>setCrmDetail(crmDetail===q.id?null:q.id)} style={{flex:1,fontSize:"8px",padding:"3px",borderRadius:"4px",border:`1px solid ${crmDetail===q.id?blue:t.cardBorder}`,background:crmDetail===q.id?blue:"transparent",color:crmDetail===q.id?"#fff":t.text,cursor:"pointer"}}>📋</button>
                        </div>
                        {crmDetail===q.id&&<NotePanel q={q} conv={conversaDoLead(q,waConvs,crmVinculos)} {...notePanelProps}/>}
                      </div>
                    })}
                  </div>
                </div>
              })}
            </div>
          </>}

          {/* ── FUNIL VISUAL ── */}
          {crmView==="funil"&&<>
            <div style={{background:t.sectionBg,borderRadius:"12px",padding:"20px",border:`1px solid ${t.cardBorder}`,marginBottom:"14px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"16px"}}>
                <div style={{fontSize:"14px",fontWeight:"700",color:t.text}}>Funil de Vendas</div>
                <div style={{fontSize:"10px",color:t.textMuted}}>{hist.length} leads no total</div>
              </div>
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:"0"}}>
                {activePipe.filter(p=>p.id!=="perdido").map((stage,idx,arr)=>{
                  const cnt=hist.filter(q=>(q.status||"lead")===stage.id).length;
                  const pct=hist.length>0?Math.round((cnt/hist.length)*100):0;
                  const val=hist.filter(q=>(q.status||"lead")===stage.id).reduce((s,q)=>s+(parseFloat(q.tot)||0),0);
                  const widthPct=100-((idx/(arr.length-1||1))*55);
                  const colors=["#f7dc6f","#f0b27a","#e67e22","#e74c3c","#5dade2","#2ecc71"];
                  const bgColor=colors[idx%colors.length];
                  return <div key={stage.id} style={{width:"100%",display:"flex",alignItems:"center",gap:"12px"}}>
                    <div style={{flex:1,display:"flex",justifyContent:"center"}}>
                      <div onClick={()=>{setCrmView("pipeline");setCrmSearch("");setCrmSvcF("todos")}} style={{width:widthPct+"%",minWidth:"120px",height:"52px",background:bgColor,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",transition:"all 0.3s",clipPath:idx===0?"polygon(0 0, 100% 0, 97% 100%, 3% 100%)":idx===arr.length-1?"polygon(3% 0, 97% 0, 50% 100%, 50% 100%)":"polygon(3% 0, 97% 0, 94% 100%, 6% 100%)",position:"relative"}} onMouseEnter={e=>e.currentTarget.style.opacity="0.85"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
                        <span style={{fontSize:"13px",fontWeight:"700",color:"#fff",textShadow:"0 1px 2px rgba(0,0,0,0.3)"}}>{stage.icon} {stage.label} ({pct}%)</span>
                      </div>
                    </div>
                    <div style={{width:"180px",textAlign:"right",flexShrink:0}}>
                      <div style={{fontSize:"13px",fontWeight:"700",color:t.text}}>{cnt} lead{cnt!==1?"s":""}</div>
                      <div style={{fontSize:"11px",color:t.textSec}}>{fmt(val)}</div>
                    </div>
                  </div>;
                })}
              </div>
              {/* Conversão entre etapas */}
              <div style={{marginTop:"20px",padding:"12px",background:t.card,borderRadius:"8px",border:`1px solid ${t.cardBorder}`}}>
                <div style={{fontSize:"11px",fontWeight:"700",color:t.text,marginBottom:"8px"}}>Taxa de Conversão por Etapa</div>
                <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}>
                  {activePipe.filter(p=>p.id!=="perdido").map((stage,idx,arr)=>{
                    if(idx===0)return null;
                    const prev=arr[idx-1];
                    const prevCnt=hist.filter(q=>(q.status||"lead")===prev.id).length;
                    const currCnt=hist.filter(q=>(q.status||"lead")===stage.id).length;
                    const convRate=prevCnt>0?Math.round((currCnt/prevCnt)*100):0;
                    return <div key={stage.id} style={{flex:1,minWidth:"100px",background:t.sectionBg,borderRadius:"8px",padding:"8px",textAlign:"center",border:`1px solid ${t.cardBorder}`}}>
                      <div style={{fontSize:"8px",color:t.textMuted}}>{prev.icon} → {stage.icon}</div>
                      <div style={{fontSize:"18px",fontWeight:"800",color:convRate>=50?"#16a34a":convRate>=25?"#f59e0b":"#dc2626"}}>{convRate}%</div>
                      <div style={{fontSize:"8px",color:t.textMuted}}>{prev.label} → {stage.label}</div>
                    </div>;
                  })}
                </div>
              </div>
            </div>
            {/* Perdidos separado */}
            {(()=>{const cnt=hist.filter(q=>q.status==="perdido").length;const val=hist.filter(q=>q.status==="perdido").reduce((s,q)=>s+(parseFloat(q.tot)||0),0);return cnt>0?<div style={{background:"#fef2f2",borderRadius:"10px",padding:"12px",border:"1px solid #fecaca",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{display:"flex",alignItems:"center",gap:"8px"}}><span style={{fontSize:"16px"}}>❌</span><div><div style={{fontSize:"12px",fontWeight:"700",color:"#dc2626"}}>Perdidos</div><div style={{fontSize:"10px",color:"#991b1b"}}>{cnt} leads · {fmt(val)}</div></div></div>
              <div style={{fontSize:"20px",fontWeight:"800",color:"#dc2626"}}>{hist.length>0?Math.round((cnt/hist.length)*100):0}%</div>
            </div>:null})()}
          </>}

          {/* ── LISTA ── */}
          {crmView==="lista"&&<>
            <div style={{display:"flex",gap:"6px",marginBottom:"10px",flexWrap:"wrap",alignItems:"center"}}>
              <input value={crmSearch} onChange={e=>setCrmSearch(e.target.value)} placeholder="🔍 Buscar..." style={{flex:1,minWidth:"130px",padding:"6px 10px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"6px",fontSize:"10px",background:t.inputBg,color:t.text,outline:"none"}}/>
              <select value={crmSvcF} onChange={e=>setCrmSvcF(e.target.value)} style={{padding:"6px 8px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"6px",fontSize:"9px",background:t.inputBg,color:t.text}}>
                <option value="todos">Todos serviços</option>
                {SVC.map(sv=><option key={sv.id} value={sv.id}>{sv.label}</option>)}
              </select>
              <select value={crmSort} onChange={e=>setCrmSort(e.target.value)} style={{padding:"6px 8px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"6px",fontSize:"9px",background:t.inputBg,color:t.text}}>
                <option value="mov">Última movimentação</option>
                <option value="envio">Data do orçamento</option>
                <option value="data">Cadastro mais recente</option>
                <option value="valor">Maior valor</option>
                <option value="nome">Nome A-Z</option>
                <option value="followup">Follow-up</option>
              </select>
              <button onClick={()=>setCrmShowLost(p=>!p)} style={{padding:"6px 8px",borderRadius:"6px",border:`1.5px solid ${crmShowLost?"#dc2626":t.cardBorder}`,background:crmShowLost?"#fef2f2":"transparent",color:crmShowLost?"#dc2626":t.textSec,fontSize:"9px",fontWeight:"700",cursor:"pointer"}}>❌</button>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:"4px"}}>
              {[...filteredHist].sort((a,b)=>{
                if(crmSort==="valor")return (parseFloat(b.tot)||0)-(parseFloat(a.tot)||0);
                if(crmSort==="nome")return (a.cN||"").localeCompare(b.cN||"");
                if(crmSort==="followup")return getCachedDays(a.id)-getCachedDays(b.id);
                if(crmSort==="data")return b.id-a.id;
                // "envio": quem ainda não teve orçamento entregue vai para o fim,
                // em vez de se misturar com quem foi atendido hoje.
                if(crmSort==="envio")return (Number(b.sentAt)||0)-(Number(a.sentAt)||0)||b.id-a.id;
                return getCachedMov(b)-getCachedMov(a);
              }).map(q=>{
                const stage=PIPE.find(p=>p.id===(q.status||"lead"))||PIPE[0];
                const days=getCachedDays(q.id);
                const temp=getTemp(q.id,q.status,days);
                const tags=crmTags[q.id]||[];
                const overdue=isNextContactOverdue(q.id);
                const isFollowUp=["lead","negociacao"].includes(q.status||"lead")&&days>=REGUA.followUp&&days<REGUA.desconhecido;
                return <div key={q.id}>
                  <div onClick={()=>setCrmDetail(crmDetail===q.id?null:q.id)} style={{display:"flex",alignItems:"center",gap:"8px",padding:"8px 10px",background:t.card,borderRadius:crmDetail===q.id?"8px 8px 0 0":"8px",border:`1px solid ${overdue?"#fca5a5":t.cardBorder}`,cursor:"pointer"}}>
                    <div style={{width:"8px",height:"8px",borderRadius:"50%",background:stage.color,flexShrink:0}}/>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{display:"flex",alignItems:"center",gap:"4px"}}>
                        <span style={{fontSize:"11px",fontWeight:"700",color:t.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{q.cN||"Sem nome"}</span>
                        {temp&&<span style={{fontSize:"10px"}}>{temp.icon}</span>}
                        {isFollowUp&&<span style={{fontSize:"6px",background:"#fef2f2",color:"#dc2626",padding:"1px 3px",borderRadius:"3px",fontWeight:"700"}}>UP</span>}
                      </div>
                      <div style={{fontSize:"8px",color:t.textMuted,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{[q.data?.client?.city,SVC.find(s=>s.id===q.type)?.label,q.ps&&q.ps+"m"].filter(Boolean).join(" · ")}</div>
                      {tags.length>0&&<div style={{display:"flex",gap:"2px",marginTop:"2px",flexWrap:"wrap"}}>{tags.map(tg=><span key={tg} style={{fontSize:"6px",padding:"1px 4px",borderRadius:"8px",background:blue+"15",color:blue,fontWeight:"700"}}>{tg}</span>)}</div>}
                    </div>
                    <div style={{textAlign:"right",flexShrink:0}}>
                      <div style={{fontSize:"12px",fontWeight:"800",color:stage.color}}>{fmt(parseFloat(q.tot)||0)}</div>
                      <span style={{fontSize:"7px",background:stage.color+"22",color:stage.color,padding:"1px 5px",borderRadius:"8px",fontWeight:"700",display:"inline-block",whiteSpace:"nowrap"}}>{stage.icon} {stage.label}</span>
                    </div>
                    <div style={{fontSize:"10px",fontWeight:"700",color:days<=5?"#16a34a":days<=10?"#f59e0b":"#dc2626",flexShrink:0,minWidth:"26px",textAlign:"right"}}>{days<999?days+"d":"—"}</div>
                    <div style={{display:"flex",gap:"3px",flexShrink:0}}>
                      <button title="Abrir Chat WhatsApp" onClick={e=>{e.stopPropagation();const conv=conversaDoLead(q,waConvs,crmVinculos);if(conv){setCrmChatPhone(conv.phone)}else{msgWA(q)}}} style={{fontSize:"9px",padding:"4px 6px",borderRadius:"4px",border:"none",background:"#25d366",color:"#fff",cursor:"pointer",display:"flex",alignItems:"center"}}><MessageCircleIcon size={14} color="#fff"/></button>
                      <button title="PDF" onClick={e=>{e.stopPropagation();enviarOrcamento(q)}} style={{fontSize:"9px",padding:"4px 6px",borderRadius:"4px",border:"none",background:"#128c7e",color:"#fff",cursor:"pointer",display:"flex",alignItems:"center"}}><FileTextIcon size={14} color="#fff"/></button>
                      <RescueButton q={q} daysSince={days} onClick={(q)=>setRescueModal({q,days:getCachedDays(q.id)})} compact={false}/>
                    </div>
                  </div>
                  {crmDetail===q.id&&<div style={{padding:"8px 10px",background:t.card,borderRadius:"0 0 8px 8px",border:`1px solid ${t.cardBorder}`,borderTop:`1px dashed ${t.cardBorder}`,marginTop:"-1px"}}><NotePanel q={q} conv={conversaDoLead(q,waConvs,crmVinculos)} {...notePanelProps}/></div>}
                </div>
              })}
              {filteredHist.length===0&&<div style={{textAlign:"center",padding:"24px",color:t.textMuted,fontSize:"11px"}}>Nenhum lead encontrado</div>}
            </div>
          </>}

          {/* ── ANÁLISE DE PERDAS ── */}
          {crmView==="agenda"&&<Agenda
            agendamentos={agendamentos} hist={hist} t={t} blue={blue}
            onNovo={novoAgendamento}
            onMarcarFeito={(a)=>mudarAgendamento(a,{status:"feito",feitoEm:new Date().toISOString()},"Marcado como feito")}
            onRemarcar={(a,data)=>mudarAgendamento(a,{data},"Remarcado para "+data)}
            onCancelar={(a)=>mudarAgendamento(a,{status:"cancelado"},"Compromisso cancelado")}
            onAbrirLead={(quoteId)=>{setCrmView("pipeline");setCrmDetail(quoteId)}}/>}
          {crmView==="origem"&&<OrigemReport hist={hist} achaConversa={(q)=>conversaDoLead(q,waConvs,crmVinculos)} t={t} fmt={fmt} blue={blue}/>}
          {crmView==="perdas"&&<LossAnalysis hist={hist} interacoes={interacoes} t={t} blue={blue}/>}

          </>}

          {/* ── CHAT WHATSAPP INLINE NO CRM ── */}
          {crmChatPhone&&(()=>{
            const conv=waConvs.find(c=>c.phone===crmChatPhone);
            if(!conv)return <div style={{marginTop:"12px",padding:"12px",background:"#fef2f2",borderRadius:"8px",border:"1px solid #fecaca",fontSize:"12px",color:"#dc2626",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span>Conversa não encontrada no WhatsApp</span>
              <button onClick={()=>setCrmChatPhone(null)} style={{background:"none",border:"none",cursor:"pointer",fontSize:"14px",color:"#dc2626"}}>✕</button>
            </div>;
            const chatData=crmChatPhone===waChat?waChatData:conv;
            const nome=conv.leadData?.nome||waFmtPhone(conv.phone);
            return <div style={{marginTop:"12px",borderRadius:"8px",overflow:"hidden",border:"1px solid #e2ddd1",height:"450px",display:"flex",flexDirection:"column"}}>
              {/* Header */}
              <div style={{padding:"8px 14px",background:"#008069",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
                  <div style={{width:"36px",height:"36px",borderRadius:"50%",background:"rgba(255,255,255,0.15)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <svg width="20" height="20" viewBox="0 0 212 212" fill="#cfd6da"><path d="M106 0C47.5 0 0 47.5 0 106s47.5 106 106 106 106-47.5 106-106S164.5 0 106 0zm0 40.2c18.2 0 33 14.8 33 33s-14.8 33-33 33-33-14.8-33-33 14.8-33 33-33zm0 150.4c-26.6 0-50.1-13.6-63.8-34.2 .3-21.2 42.6-32.8 63.8-32.8s63.5 11.6 63.8 32.8c-13.7 20.6-37.2 34.2-63.8 34.2z"/></svg>
                  </div>
                  <div>
                    <div style={{fontWeight:"600",fontSize:"13px",color:"#fff"}}>{nome}</div>
                    <div style={{fontSize:"11px",color:"#aebac1"}}>{waFmtPhone(crmChatPhone)} · {conv.status||"coletando"}</div>
                  </div>
                </div>
                <div style={{display:"flex",gap:"6px",alignItems:"center"}}>
                  <button onClick={()=>{botFetch(`/api/bot-on/${crmChatPhone}`,{method:"POST"})}} style={{padding:"4px 8px",borderRadius:"4px",border:"1px solid rgba(255,255,255,0.2)",background:"rgba(255,255,255,0.1)",color:"#25d366",fontSize:"10px",fontWeight:"600",cursor:"pointer"}}>🤖 Bot ON</button>
                  <button onClick={()=>{botFetch(`/api/handoff/${crmChatPhone}`,{method:"POST"})}} style={{padding:"4px 8px",borderRadius:"4px",border:"1px solid rgba(255,255,255,0.2)",background:"rgba(255,255,255,0.1)",color:"#ffc107",fontSize:"10px",fontWeight:"600",cursor:"pointer"}}>✋ Assumir</button>
                  <button onClick={()=>{setTab("whatsapp");setWaChat(crmChatPhone);setCrmChatPhone(null)}} style={{padding:"4px 8px",borderRadius:"4px",border:"1px solid rgba(255,255,255,0.2)",background:"rgba(255,255,255,0.1)",color:"#aebac1",fontSize:"10px",fontWeight:"600",cursor:"pointer"}}>↗️ Expandir</button>
                  <button onClick={()=>setCrmChatPhone(null)} style={{background:"none",border:"none",cursor:"pointer",padding:"4px",display:"flex"}}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#aebac1" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>
              </div>
              {/* Mensagens */}
              <div style={{flex:1,overflowY:"auto",padding:"12px 40px",display:"flex",flexDirection:"column",gap:"2px",background:"#efeae2",backgroundImage:"url('data:image/svg+xml,%3Csvg width=\"400\" height=\"400\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cdefs%3E%3Cpattern id=\"p\" width=\"40\" height=\"40\" patternUnits=\"userSpaceOnUse\"%3E%3Ccircle cx=\"20\" cy=\"20\" r=\"1.5\" fill=\"%23d1cfc3\" opacity=\"0.3\"/%3E%3C/pattern%3E%3C/defs%3E%3Crect width=\"400\" height=\"400\" fill=\"%23efeae2\"/%3E%3Crect width=\"400\" height=\"400\" fill=\"url(%23p)\"/%3E%3C/svg%3E')",backgroundSize:"400px 400px"}} ref={el=>{if(el)el.scrollTop=el.scrollHeight}}>
                {(chatData?.history||conv.history||[]).map((msg,i)=>{
                  const isOut=msg.role==="assistant";
                  const isManual=isOut&&msg.content?.startsWith("[Marcos]");
                  const content=isManual?msg.content.replace("[Marcos] ",""):msg.content;
                  const time=msg.timestamp?new Date(msg.timestamp).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}):"";
                  return <div key={i} style={{alignSelf:isOut?"flex-end":"flex-start",maxWidth:"70%",marginBottom:"2px"}}>
                    <div style={{padding:"5px 7px 6px 8px",borderRadius:isOut?"7.5px 7.5px 0 7.5px":"7.5px 7.5px 7.5px 0",background:isOut?"#d9fdd3":"#fff",boxShadow:"0 1px 0.5px rgba(0,0,0,0.13)"}}>
                      <span style={{fontSize:"13px",color:"#111b21",lineHeight:"1.4",whiteSpace:"pre-wrap",wordBreak:"break-word"}}>{content}</span>
                      <span style={{float:"right",marginLeft:"10px",marginTop:"3px",display:"inline-flex",alignItems:"center",gap:"2px"}}>
                        <span style={{fontSize:"10px",color:"#667781"}}>{time}</span>
                        {isOut&&<svg width="14" height="9" viewBox="0 0 16 11" fill="none"><path d="M11.07 0L9.95 1.12 3.82 7.25 1.54 4.97.42 6.09l3.4 3.4 7.25-7.25z" fill={isManual?"#53bdeb":"#8696a0"}/><path d="M15.07 0L13.95 1.12 7.82 7.25 7.25 6.68 6.13 7.8l1.69 1.69 7.25-7.25z" fill={isManual?"#53bdeb":"#8696a0"}/></svg>}
                      </span>
                    </div>
                    {isOut&&!isManual&&<div style={{fontSize:"9px",color:"#8696a0",textAlign:"right",marginTop:"1px"}}>🤖 Bot</div>}
                  </div>;
                })}
              </div>
              {/* Input */}
              <div style={{padding:"6px 12px",background:"#f0f2f5",display:"flex",gap:"6px",alignItems:"center"}}>
                <div style={{flex:1,background:"#fff",borderRadius:"8px",display:"flex",alignItems:"center",padding:"0 10px",minHeight:"38px"}}>
                  <input value={waMsg} onChange={e=>setWaMsg(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();waSendMessage(crmChatPhone)}}} placeholder="Digite uma mensagem..." style={{flex:1,border:"none",outline:"none",fontSize:"13px",color:"#111b21",background:"transparent",padding:"8px 0"}}/>
                </div>
                <button onClick={()=>waSendMessage(crmChatPhone)} disabled={waSending||!waMsg.trim()} style={{width:"38px",height:"38px",borderRadius:"50%",background:"#008069",border:"none",cursor:waSending?"wait":"pointer",display:"flex",alignItems:"center",justifyContent:"center",opacity:waSending||!waMsg.trim()?0.5:1}}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                </button>
              </div>
            </div>;
          })()}

          </>;
        } catch(e) {
          // O conteudo do CRM e avaliado por esta funcao ANTES de a cerca de erro
          // existir (children sao argumento), entao a excecao nasce no render do
          // App e a cerca nunca a ve — vira tela branca. Este try/catch pega no
          // unico lugar que alcanca.
          console.error("[CRM] erro ao montar a tela:", e);
          const linhas = String((e && e.stack) || "").split(String.fromCharCode(10)).slice(1, 5).join(" | ");
          return <div style={{background:"#fef2f2",border:"1px solid #fecaca",borderRadius:"10px",padding:"16px",color:"#7f1d1d"}}>
            <div style={{fontSize:"13px",fontWeight:"800",marginBottom:"6px"}}>O CRM nao conseguiu montar esta tela</div>
            <div style={{fontSize:"11px",marginBottom:"9px"}}>O resto do sistema continua funcionando — da pra trocar de aba. Mande a mensagem abaixo para o suporte.</div>
            <div style={{fontSize:"10px",fontFamily:"monospace",background:"#fff",border:"1px solid #fecaca",borderRadius:"6px",padding:"8px",wordBreak:"break-word"}}>
              <div style={{fontWeight:"700"}}>{String((e && e.message) || e)}</div>
              <div style={{marginTop:"5px",opacity:.8}}>{linhas}</div>
            </div>
            <button onClick={()=>window.location.reload()} style={{marginTop:"10px",padding:"6px 12px",borderRadius:"6px",border:"none",background:"#dc2626",color:"#fff",fontSize:"11px",fontWeight:"700",cursor:"pointer"}}>Recarregar</button>
          </div>;
        } })()}</CercaDeErro></Card>}

        {/* ESTOQUE */}
        {tab==="whatsapp"&&<Card t={t} pad="10px">
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"10px",flexWrap:"wrap",marginBottom:"6px"}}>
            <ST icon="💬">WhatsApp</ST>
            <CanalStatus/>
          </div>
          {/* Altura: desconta topbar (54) + paddings + a linha do título. O
              minHeight impede que a tela vire uma faixa em notebook baixo. */}
          <div style={{display:"flex",height:"calc(100vh - 150px)",minHeight:"420px",gap:"0",borderRadius:"4px",overflow:"hidden",boxShadow:"0 1px 3px rgba(0,0,0,0.08)"}} onClick={()=>{setWaCtxMenu(null);setWaConvCtx(null)}}>
            {/* === PAINEL ESQUERDO - Lista de Conversas === */}
            <div className={"wa-list"+(waChat?" has-chat":"")} style={{display:"flex",flexDirection:"column",borderRight:"1px solid #e2ddd1",background:"#fff"}}>
              {/* Header verde escuro */}
              <div style={{padding:"10px 16px",background:"#008069",display:"flex",justifyContent:"space-between",alignItems:"center",minHeight:"56px"}}>
                <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
                  <div style={{width:"40px",height:"40px",borderRadius:"50%",background:"rgba(255,255,255,0.2)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <svg width="22" height="22" viewBox="0 0 212 212" fill="#aebac1"><path d="M106 0C47.5 0 0 47.5 0 106s47.5 106 106 106 106-47.5 106-106S164.5 0 106 0zm0 40.2c18.2 0 33 14.8 33 33s-14.8 33-33 33-33-14.8-33-33 14.8-33 33-33zm0 150.4c-26.6 0-50.1-13.6-63.8-34.2 .3-21.2 42.6-32.8 63.8-32.8s63.5 11.6 63.8 32.8c-13.7 20.6-37.2 34.2-63.8 34.2z"/></svg>
                  </div>
                  <span style={{color:"#e9edef",fontSize:"15px",fontWeight:"600"}}>Vinil Vale</span>
                </div>
                <div style={{display:"flex",gap:"12px",alignItems:"center"}}>
                  <button onClick={async()=>{const el=document.getElementById("wa-full-area");if(!el)return;const {html2canvas}=await loadPdfLibs();const canvas=await html2canvas(el,{backgroundColor:null,scale:2});const link=document.createElement("a");link.download=`whatsapp-${new Date().toLocaleDateString("pt-BR").replace(/\//g,"-")}.png`;link.href=canvas.toDataURL("image/png");link.click()}} title="Capturar PNG" style={{background:"none",border:"none",cursor:"pointer",padding:"6px",display:"flex",borderRadius:"50%"}}>
                    <DownloadIcon size={20} color="#aebac1"/>
                  </button>
                  <button title="Nova conversa" style={{background:"none",border:"none",cursor:"pointer",padding:"6px",display:"flex",borderRadius:"50%"}}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#aebac1" strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
                  </button>
                  <button title="Menu" style={{background:"none",border:"none",cursor:"pointer",padding:"6px",display:"flex",borderRadius:"50%"}}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="#aebac1"><circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/></svg>
                  </button>
                </div>
              </div>

              {/* Barra de busca */}
              <div style={{padding:"8px 12px",background:"#f0f2f5"}}>
                <div style={{display:"flex",alignItems:"center",background:"#fff",borderRadius:"8px",padding:"0 12px",height:"35px"}}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#54656f" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  <input value={waSearch} onChange={e=>setWaSearch(e.target.value)} placeholder="Pesquisar ou começar uma nova conversa" style={{flex:1,border:"none",outline:"none",padding:"0 10px",fontSize:"13px",color:"#111b21",background:"transparent"}}/>
                  {waSearch&&<button onClick={()=>setWaSearch("")} style={{background:"none",border:"none",cursor:"pointer",padding:"2px"}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8696a0" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>}
                </div>
              </div>

              {/* Filtros */}
              <div style={{padding:"6px 12px",background:"#f0f2f5",display:"flex",gap:"6px",flexWrap:"wrap",borderBottom:"1px solid #e2ddd1"}}>
                {[["all","Tudo"],["unread","Não lidas"],["quentes","🔥 Quentes"],["handed_off","Assumidos"],["qualified","Qualificados"],["starred","Favoritas"],["archived","Arquivadas"]].map(([k,lb])=>
                  <button key={k} onClick={()=>{if(k==="archived"){setWaShowArchived(!waShowArchived);setWaFilter("all")}else{setWaFilter(k);setWaShowArchived(false)}}} style={{padding:"4px 12px",borderRadius:"16px",border:"none",background:(waFilter===k||(k==="archived"&&waShowArchived))?"#008069":"#e9edef",color:(waFilter===k||(k==="archived"&&waShowArchived))?"#fff":"#54656f",fontSize:"12px",fontWeight:"500",cursor:"pointer"}}>{lb}</button>
                )}
              </div>

              {/* Lista de conversas */}
              <div style={{flex:1,overflowY:"auto"}}>
                {waConvs.length===0?<div style={{padding:"40px 20px",textAlign:"center",color:"#8696a0",fontSize:"13px"}}>Nenhuma conversa ainda</div>:
                (()=>{
                  const filtered=waConvs.filter(c=>{
                    const nome=(c.leadData?.nome||waFmtPhone(c.phone)).toLowerCase();
                    const searchTxt=waSearch.toLowerCase();
                    if(waSearch&&!nome.includes(searchTxt)&&!(c.history||[]).some(m=>m.content?.toLowerCase().includes(searchTxt)))return false;
                    const isArch=waArchived.includes(c.phone);
                    if(waShowArchived)return isArch;
                    if(isArch)return false;
                    if(waFilter==="all")return true;
                    if(waFilter==="unread")return waUnread.includes(c.phone);
                    // Quentes = faixa A do potencial de venda calculado pelo bot.
                    // É a fila de "quem eu atendo primeiro" antes de existir orçamento.
                    if(waFilter==="quentes")return c.qualificacao?.faixa==="A";
                    if(waFilter==="starred")return waPinned.includes(c.phone);
                    return c.status===waFilter;
                  });
                  // No filtro Quentes a ordem é a da nota, não a da última
                  // mensagem: a lista deixa de ser cronológica e vira fila.
                  if(waFilter==="quentes")filtered.sort((a,b)=>(b.qualificacao?.nota||0)-(a.qualificacao?.nota||0));
                  const pinned=filtered.filter(c=>waPinned.includes(c.phone));
                  const unpinned=filtered.filter(c=>!waPinned.includes(c.phone));
                  const renderConv=(c,isPinned)=>{
                    const lastMsg=c.history?.[c.history.length-1];
                    const nome=c.leadData?.nome||waFmtPhone(c.phone);
                    const isActive=waChat===c.phone;
                    const statusColor=c.status==="handed_off"?"#e67e22":c.status==="qualified"?"#25d366":c.status==="closed"?"#8696a0":"#53bdeb";
                    const timeDiff=c.lastActivity?Math.round((Date.now()-(typeof c.lastActivity==="number"?c.lastActivity:new Date(c.lastActivity).getTime()))/(1000*60)):0;
                    const timeStr=timeDiff<60?`${timeDiff}min`:timeDiff<1440?`${Math.round(timeDiff/60)}h`:`${Math.round(timeDiff/1440)}d`;
                    const lastMsgText=lastMsg?.content?.slice(0,55)||"";
                    const isFromBot=lastMsg?.role==="assistant";
                    const isUnread=waUnread.includes(c.phone);
                    return <div key={c.phone} onClick={()=>{setWaChat(c.phone);setWaUnread(p=>p.filter(x=>x!==c.phone))}} onContextMenu={e=>{e.preventDefault();setWaConvCtx({phone:c.phone,x:e.clientX,y:e.clientY})}} style={{padding:"10px 14px",cursor:"pointer",borderBottom:"1px solid #f0f2f5",background:isActive?"#f0f2f5":"#fff",display:"flex",gap:"12px",alignItems:"center",transition:"background 0.15s",position:"relative"}}>
                      <div style={{width:"48px",height:"48px",borderRadius:"50%",background:"#dfe5e7",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,position:"relative"}}>
                        <svg width="26" height="26" viewBox="0 0 212 212" fill="#fff"><path d="M106 0C47.5 0 0 47.5 0 106s47.5 106 106 106 106-47.5 106-106S164.5 0 106 0zm0 40.2c18.2 0 33 14.8 33 33s-14.8 33-33 33-33-14.8-33-33 14.8-33 33-33zm0 150.4c-26.6 0-50.1-13.6-63.8-34.2 .3-21.2 42.6-32.8 63.8-32.8s63.5 11.6 63.8 32.8c-13.7 20.6-37.2 34.2-63.8 34.2z"/></svg>
                        <div style={{position:"absolute",bottom:"0",right:"0",width:"13px",height:"13px",borderRadius:"50%",background:statusColor,border:"2px solid #fff"}}></div>
                      </div>
                      <div style={{flex:1,overflow:"hidden"}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
                          <div style={{display:"flex",alignItems:"center",gap:"5px",overflow:"hidden",maxWidth:"70%"}}>
                            <div style={{fontWeight:isUnread?"600":"400",fontSize:"15px",color:"#111b21",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{nome}</div>
                            <SeloPotencial qualificacao={c.qualificacao}/>
                          </div>
                          <div style={{display:"flex",alignItems:"center",gap:"4px",flexShrink:0}}>
                            {isPinned&&<svg width="14" height="14" viewBox="0 0 24 24" fill="#8696a0"><path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5v6h2v-6h5v-2z"/></svg>}
                            <span style={{fontSize:"11px",color:isUnread?"#25d366":"#8696a0"}}>{timeStr}</span>
                          </div>
                        </div>
                        <div style={{display:"flex",alignItems:"center",gap:"3px",marginTop:"2px",justifyContent:"space-between"}}>
                          <div style={{display:"flex",alignItems:"center",gap:"3px",overflow:"hidden",flex:1}}>
                            {isFromBot&&<svg width="16" height="11" viewBox="0 0 16 11" fill="none" style={{flexShrink:0}}><path d="M11.07 0L9.95 1.12 3.82 7.25 1.54 4.97.42 6.09l3.4 3.4 7.25-7.25z" fill="#53bdeb"/></svg>}
                            <div style={{fontSize:"13px",color:isUnread?"#111b21":"#8696a0",fontWeight:isUnread?"500":"400",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{lastMsgText||"..."}</div>
                          </div>
                          {isUnread&&<div style={{width:"18px",height:"18px",borderRadius:"50%",background:"#25d366",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><span style={{fontSize:"10px",color:"#fff",fontWeight:"700"}}>1</span></div>}
                        </div>
                      </div>
                    </div>;
                  };
                  return <>
                    {pinned.length>0&&<>{pinned.map(c=>renderConv(c,true))}<div style={{height:"1px",background:"#e2ddd1",margin:"0 14px"}}></div></>}
                    {unpinned.map(c=>renderConv(c,false))}
                  </>;
                })()}
              </div>
            </div>

            {/* Menu de contexto da conversa */}
            {waConvCtx&&<div onClick={e=>e.stopPropagation()} style={{position:"fixed",left:waConvCtx.x,top:waConvCtx.y,background:"#fff",borderRadius:"4px",boxShadow:"0 2px 8px rgba(0,0,0,0.2)",zIndex:9999,minWidth:"200px",padding:"8px 0"}}>
              {[
                [waPinned.includes(waConvCtx.phone)?"Desafixar conversa":"Fixar conversa",()=>setWaPinned(p=>p.includes(waConvCtx.phone)?p.filter(x=>x!==waConvCtx.phone):[...p,waConvCtx.phone])],
                [waArchived.includes(waConvCtx.phone)?"Desarquivar":"Arquivar conversa",()=>setWaArchived(p=>p.includes(waConvCtx.phone)?p.filter(x=>x!==waConvCtx.phone):[...p,waConvCtx.phone])],
                [waUnread.includes(waConvCtx.phone)?"Marcar como lida":"Marcar como não lida",()=>setWaUnread(p=>p.includes(waConvCtx.phone)?p.filter(x=>x!==waConvCtx.phone):[...p,waConvCtx.phone])],
                ["Abrir conversa",()=>{setWaChat(waConvCtx.phone);setWaUnread(p=>p.filter(x=>x!==waConvCtx.phone))}],
              ].map(([label,fn],i)=><div key={i} onClick={()=>{fn();setWaConvCtx(null)}} style={{padding:"10px 20px",cursor:"pointer",fontSize:"14px",color:"#111b21",transition:"background 0.1s"}} onMouseEnter={e=>e.target.style.background="#f0f2f5"} onMouseLeave={e=>e.target.style.background="transparent"}>{label}</div>)}
            </div>}

            {/* === PAINEL CENTRAL - Chat === */}
            {!waChat?
              <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"#f0f2f5"}}>
                <div style={{width:"320px",textAlign:"center"}}>
                  <div style={{fontSize:"60px",marginBottom:"20px",opacity:0.6}}>💬</div>
                  <div style={{fontSize:"28px",fontWeight:"300",color:"#41525d",marginBottom:"12px"}}>WhatsApp Vinil Vale</div>
                  <div style={{fontSize:"14px",color:"#8696a0",lineHeight:"1.6"}}>Envie e receba mensagens dos clientes.<br/>Selecione uma conversa para começar.</div>
                </div>
              </div>
            :
            waChatData&&<div ref={waChatRef} id="wa-full-area" style={{flex:1,display:"flex",flexDirection:"column",background:"#efeae2",position:"relative"}} onDragOver={e=>{e.preventDefault();setWaDragOver(true)}} onDragLeave={e=>{e.preventDefault();setWaDragOver(false)}} onDrop={e=>{e.preventDefault();setWaDragOver(false);const file=e.dataTransfer.files?.[0];if(file)waProcessFile(file)}}>
              {/* Drag overlay */}
              {waDragOver&&<div style={{position:"absolute",inset:0,background:"rgba(0,128,105,0.85)",zIndex:200,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",borderRadius:"4px",pointerEvents:"none"}}>
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                <div style={{color:"#fff",fontSize:"20px",fontWeight:"500",marginTop:"16px"}}>Solte o arquivo aqui</div>
                <div style={{color:"rgba(255,255,255,0.7)",fontSize:"14px",marginTop:"6px"}}>Imagens, documentos, vídeos ou áudios</div>
              </div>}

              {/* Modal preview de arquivo */}
              {waFilePreview&&<div style={{position:"absolute",inset:0,background:"#e9edef",zIndex:200,display:"flex",flexDirection:"column"}}>
                {/* Header do preview */}
                <div style={{padding:"10px 16px",background:"#008069",display:"flex",alignItems:"center",gap:"12px"}}>
                  <button onClick={()=>{setWaFilePreview(null);setWaFileCaption("")}} style={{background:"none",border:"none",cursor:"pointer",padding:"4px",display:"flex"}}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#aebac1" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                  <span style={{color:"#fff",fontSize:"15px",fontWeight:"600"}}>{waFilePreview.name}</span>
                  <span style={{color:"#aebac1",fontSize:"12px",marginLeft:"auto"}}>{(waFilePreview.size/1024).toFixed(0)} KB</span>
                </div>
                {/* Preview area */}
                <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:"20px"}}>
                  {waFilePreview.previewUrl?
                    <img src={waFilePreview.previewUrl} alt="Preview" style={{maxWidth:"100%",maxHeight:"100%",borderRadius:"8px",boxShadow:"0 2px 12px rgba(0,0,0,0.15)"}}/>
                  :
                    <div style={{textAlign:"center"}}>
                      <div style={{width:"100px",height:"100px",borderRadius:"16px",background:"#fff",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px",boxShadow:"0 2px 8px rgba(0,0,0,0.1)"}}>
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#8696a0" strokeWidth="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                      </div>
                      <div style={{fontSize:"16px",color:"#111b21",fontWeight:"500"}}>{waFilePreview.name}</div>
                      <div style={{fontSize:"13px",color:"#8696a0",marginTop:"4px"}}>{waFilePreview.type} · {(waFilePreview.size/1024).toFixed(0)} KB</div>
                    </div>
                  }
                </div>
                {/* Caption + enviar */}
                <div style={{padding:"10px 16px",background:"#f0f2f5",display:"flex",gap:"8px",alignItems:"center"}}>
                  <div style={{flex:1,background:"#fff",borderRadius:"8px",display:"flex",alignItems:"center",padding:"0 12px",minHeight:"42px"}}>
                    <input value={waFileCaption} onChange={e=>setWaFileCaption(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")waSendFile()}} placeholder="Adicionar legenda..." style={{flex:1,border:"none",outline:"none",fontSize:"14px",color:"#111b21",background:"transparent",padding:"10px 0"}}/>
                  </div>
                  <button onClick={waSendFile} disabled={waSendingFile} style={{width:"48px",height:"48px",borderRadius:"50%",background:"#008069",border:"none",cursor:waSendingFile?"wait":"pointer",display:"flex",alignItems:"center",justifyContent:"center",opacity:waSendingFile?0.6:1}}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                  </button>
                </div>
              </div>}

              {/* Header do chat */}
              <div style={{padding:"10px 16px",background:"#008069",display:"flex",justifyContent:"space-between",alignItems:"center",minHeight:"56px"}}>
                <div style={{display:"flex",alignItems:"center",gap:"12px",cursor:"pointer"}} onClick={()=>setWaInfoPanel(!waInfoPanel)}>
                  <button onClick={e=>{e.stopPropagation();setWaChat(null);setWaInfoPanel(false);setWaChatSearchOpen(false)}} style={{background:"none",border:"none",cursor:"pointer",padding:"4px",display:"flex"}}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#aebac1" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
                  </button>
                  <div style={{width:"40px",height:"40px",borderRadius:"50%",background:"rgba(255,255,255,0.15)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <svg width="22" height="22" viewBox="0 0 212 212" fill="#cfd6da"><path d="M106 0C47.5 0 0 47.5 0 106s47.5 106 106 106 106-47.5 106-106S164.5 0 106 0zm0 40.2c18.2 0 33 14.8 33 33s-14.8 33-33 33-33-14.8-33-33 14.8-33 33-33zm0 150.4c-26.6 0-50.1-13.6-63.8-34.2 .3-21.2 42.6-32.8 63.8-32.8s63.5 11.6 63.8 32.8c-13.7 20.6-37.2 34.2-63.8 34.2z"/></svg>
                  </div>
                  <div>
                    <div style={{fontWeight:"600",fontSize:"15px",color:"#fff"}}>{waChatData.leadData?.nome||waFmtPhone(waChat)}</div>
                    <div style={{fontSize:"12px",color:"#aebac1"}}>{waFmtPhone(waChat)} · {waChatData.status||"coletando"}</div>
                  </div>
                </div>
                <div style={{display:"flex",gap:"6px",alignItems:"center"}}>
                  <button onClick={()=>{setWaChatSearchOpen(!waChatSearchOpen);setWaChatSearch("")}} title="Buscar na conversa" style={{background:"none",border:"none",cursor:"pointer",padding:"8px",display:"flex",borderRadius:"50%"}}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#aebac1" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  </button>
                  <button onClick={()=>{botFetch(`/api/bot-on/${waChat}`,{method:"POST"});}} title="Ativar Bot" style={{padding:"5px 10px",borderRadius:"6px",border:"1px solid rgba(255,255,255,0.2)",background:"rgba(255,255,255,0.1)",color:"#25d366",fontSize:"11px",fontWeight:"600",cursor:"pointer"}}>🤖 Bot ON</button>
                  <button onClick={()=>{botFetch(`/api/handoff/${waChat}`,{method:"POST"});}} title="Assumir conversa" style={{padding:"5px 10px",borderRadius:"6px",border:"1px solid rgba(255,255,255,0.2)",background:"rgba(255,255,255,0.1)",color:"#ffc107",fontSize:"11px",fontWeight:"600",cursor:"pointer"}}>✋ Assumir</button>
                  <button onClick={async()=>{if(!waChatRef.current)return;const {html2canvas}=await loadPdfLibs();const canvas=await html2canvas(waChatRef.current,{backgroundColor:null,scale:2});const link=document.createElement("a");link.download=`whatsapp-${waChatData.leadData?.nome||waChat}-${new Date().toLocaleDateString("pt-BR").replace(/\//g,"-")}.png`;link.href=canvas.toDataURL("image/png");link.click()}} title="Capturar PNG" style={{background:"none",border:"none",cursor:"pointer",padding:"8px",display:"flex",borderRadius:"50%"}}>
                    <DownloadIcon size={18} color="#aebac1"/>
                  </button>
                </div>
              </div>

              {/* Busca dentro do chat */}
              {waChatSearchOpen&&<div style={{padding:"8px 16px",background:"#f0f2f5",display:"flex",alignItems:"center",gap:"8px",borderBottom:"1px solid #e2ddd1"}}>
                <div style={{flex:1,display:"flex",alignItems:"center",background:"#fff",borderRadius:"8px",padding:"0 12px",height:"35px"}}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#54656f" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  <input autoFocus value={waChatSearch} onChange={e=>setWaChatSearch(e.target.value)} placeholder="Pesquisar mensagens..." style={{flex:1,border:"none",outline:"none",padding:"0 8px",fontSize:"13px",color:"#111b21",background:"transparent"}}/>
                  {waChatSearch&&<span style={{fontSize:"12px",color:"#8696a0"}}>{(waChatData.history||[]).filter(m=>m.content?.toLowerCase().includes(waChatSearch.toLowerCase())).length} encontradas</span>}
                </div>
                <button onClick={()=>{setWaChatSearchOpen(false);setWaChatSearch("")}} style={{background:"none",border:"none",cursor:"pointer",padding:"4px"}}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#54656f" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>}

              {/* Área de mensagens */}
              <div ref={el=>{waMsgAreaRef.current=el;if(el&&!waChatSearch)el.scrollTop=el.scrollHeight}} style={{flex:1,overflowY:"auto",padding:"20px 60px",display:"flex",flexDirection:"column",gap:"2px",backgroundImage:"url('data:image/svg+xml,%3Csvg width=\"400\" height=\"400\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cdefs%3E%3Cpattern id=\"p\" width=\"40\" height=\"40\" patternUnits=\"userSpaceOnUse\"%3E%3Ccircle cx=\"20\" cy=\"20\" r=\"1.5\" fill=\"%23d1cfc3\" opacity=\"0.3\"/%3E%3C/pattern%3E%3C/defs%3E%3Crect width=\"400\" height=\"400\" fill=\"%23efeae2\"/%3E%3Crect width=\"400\" height=\"400\" fill=\"url(%23p)\"/%3E%3C/svg%3E')",backgroundSize:"400px 400px"}}>
                {/* Separador de data */}
                {(waChatData.history||[]).length>0&&<div style={{alignSelf:"center",background:"#fff",borderRadius:"8px",padding:"5px 12px",margin:"8px 0",boxShadow:"0 1px 0.5px rgba(0,0,0,0.13)"}}>
                  <span style={{fontSize:"12px",color:"#54656f",fontWeight:"500"}}>{new Date().toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric"})}</span>
                </div>}
                {(waChatData.history||[]).map((msg,i)=>{
                  const isOut=msg.role==="assistant";
                  const isManual=isOut&&msg.content?.startsWith("[Marcos]");
                  const content=isManual?msg.content.replace("[Marcos] ",""):msg.content;
                  const time=msg.timestamp?new Date(msg.timestamp).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}):"";
                  const isHighlight=waChatSearch&&content?.toLowerCase().includes(waChatSearch.toLowerCase());
                  const msgKey=`${waChat}-${i}`;
                  const isStarred=waStarred[msgKey];
                  return <div key={i} style={{alignSelf:isOut?"flex-end":"flex-start",maxWidth:"65%",marginBottom:"2px",position:"relative"}} onContextMenu={e=>{e.preventDefault();setWaCtxMenu({i,x:e.clientX,y:e.clientY,msg,isOut})}}>
                    {/* Reply preview */}
                    {msg.replyTo!=null&&<div style={{padding:"4px 8px",marginBottom:"2px",borderLeft:"4px solid #06cf9c",background:isOut?"#c8f7cd":"#f5f5f5",borderRadius:"4px",fontSize:"12px",color:"#667781",maxHeight:"40px",overflow:"hidden"}}>{(waChatData.history||[])[msg.replyTo]?.content?.slice(0,80)||"..."}</div>}
                    <div style={{padding:"6px 7px 8px 9px",borderRadius:isOut?"7.5px 7.5px 0 7.5px":"7.5px 7.5px 7.5px 0",background:isHighlight?"#fef3c7":isOut?"#d9fdd3":"#fff",boxShadow:"0 1px 0.5px rgba(0,0,0,0.13)",position:"relative",border:isHighlight?"2px solid #f59e0b":"none"}}>
                      {/* Hover menu */}
                      <div className="wa-msg-hover" style={{position:"absolute",top:"4px",right:isOut?"auto":"4px",left:isOut?"4px":"auto",opacity:0,transition:"opacity 0.15s",display:"flex",gap:"2px",zIndex:2}} onMouseEnter={e=>e.currentTarget.style.opacity=1} onMouseLeave={e=>e.currentTarget.style.opacity=0}>
                        <button onClick={e=>{e.stopPropagation();setWaCtxMenu({i,x:e.clientX,y:e.clientY,msg,isOut})}} style={{background:"rgba(0,0,0,0.05)",border:"none",borderRadius:"50%",width:"22px",height:"22px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="#8696a0"><path d="M7 10l5 5 5-5z"/></svg>
                        </button>
                      </div>
                      {isStarred&&<span style={{position:"absolute",top:"-6px",left:isOut?"auto":"-6px",right:isOut?"-6px":"auto",fontSize:"10px"}}>⭐</span>}
                      <span style={{fontSize:"14px",color:"#111b21",lineHeight:"1.4",whiteSpace:"pre-wrap",wordBreak:"break-word"}}>{content}</span>
                      <span style={{float:"right",marginLeft:"12px",marginTop:"4px",display:"inline-flex",alignItems:"center",gap:"3px"}}>
                        <span style={{fontSize:"11px",color:"#667781"}}>{time}</span>
                        {isOut&&<svg width="16" height="11" viewBox="0 0 16 11" fill="none"><path d="M11.07 0L9.95 1.12 3.82 7.25 1.54 4.97.42 6.09l3.4 3.4 7.25-7.25z" fill={isManual?"#53bdeb":"#8696a0"}/><path d="M15.07 0L13.95 1.12 7.82 7.25 7.25 6.68 6.13 7.8l1.69 1.69 7.25-7.25z" fill={isManual?"#53bdeb":"#8696a0"}/></svg>}
                      </span>
                    </div>
                    {isOut&&!isManual&&<div style={{fontSize:"10px",color:"#8696a0",textAlign:"right",marginTop:"1px",paddingRight:"4px"}}>🤖 Bot</div>}
                  </div>;
                })}
              </div>

              {/* Menu de contexto de mensagem */}
              {waCtxMenu&&<div onClick={e=>e.stopPropagation()} style={{position:"fixed",left:waCtxMenu.x,top:waCtxMenu.y,background:"#fff",borderRadius:"4px",boxShadow:"0 2px 8px rgba(0,0,0,0.2)",zIndex:9999,minWidth:"200px",padding:"8px 0"}}>
                {[
                  ["Responder",()=>setWaReply(waCtxMenu.i)],
                  [waStarred[`${waChat}-${waCtxMenu.i}`]?"Remover estrela":"Marcar com estrela",()=>setWaStarred(p=>{const k=`${waChat}-${waCtxMenu.i}`;const n={...p};if(n[k])delete n[k];else n[k]=true;return n})],
                  ["Copiar mensagem",()=>{navigator.clipboard.writeText(waCtxMenu.msg.content||"").catch(()=>{})}],
                  ["Encaminhar",()=>{const text=waCtxMenu.msg.content||"";setWaMsg(`[Encaminhada] ${text}`)}],
                ].map(([label,fn],j)=><div key={j} onClick={()=>{fn();setWaCtxMenu(null)}} style={{padding:"10px 20px",cursor:"pointer",fontSize:"14px",color:"#111b21"}} onMouseEnter={e=>e.target.style.background="#f0f2f5"} onMouseLeave={e=>e.target.style.background="transparent"}>{label}</div>)}
              </div>}

              {/* Reply preview bar */}
              {waReply!=null&&<div style={{padding:"8px 16px",background:"#f0f2f5",borderTop:"1px solid #e2ddd1",display:"flex",alignItems:"center",gap:"8px"}}>
                <div style={{flex:1,borderLeft:"4px solid #06cf9c",paddingLeft:"8px",background:"#fff",borderRadius:"4px",padding:"8px 12px"}}>
                  <div style={{fontSize:"12px",color:"#06cf9c",fontWeight:"600"}}>{(waChatData.history||[])[waReply]?.role==="assistant"?"Você":"Cliente"}</div>
                  <div style={{fontSize:"13px",color:"#667781",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{(waChatData.history||[])[waReply]?.content?.slice(0,80)||"..."}</div>
                </div>
                <button onClick={()=>setWaReply(null)} style={{background:"none",border:"none",cursor:"pointer",padding:"4px"}}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8696a0" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>}

              {/* Emoji picker */}
              {waShowEmoji&&<div style={{position:"absolute",bottom:"60px",left:"16px",background:"#fff",borderRadius:"8px",boxShadow:"0 2px 12px rgba(0,0,0,0.15)",padding:"12px",zIndex:100,width:"320px",maxHeight:"280px",overflowY:"auto"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"8px"}}>
                  <span style={{fontSize:"13px",fontWeight:"600",color:"#111b21"}}>Emojis</span>
                  <button onClick={()=>setWaShowEmoji(false)} style={{background:"none",border:"none",cursor:"pointer",fontSize:"16px",color:"#8696a0"}}>✕</button>
                </div>
                {[["Smileys","😀😃😄😁😆😅🤣😂🙂🙃😉😊😇🥰😍🤩😘😗😚😙🥲😋😛😜🤪😝🤑🤗🤭🤫🤔🫡"],
                  ["Gestos","👍👎👊✊🤛🤜👏🙌👐🤲🤝🙏✌️🤟🤘👌🤌🤏👈👉👆👇☝️✋🤚🖐️🖖👋🤙💪"],
                  ["Objetos","💼📱💻🖥️📸📹🎥📞☎️📧✉️📬📦🔑🗝️🔨🪓⛏️🔧🔩⚙️🗜️📎🖇️📐📏"],
                  ["Natureza","🌞🌝🌛🌜🌚🌕🌖🌗🌘🌑🌒🌓🌔⭐🌟💫✨☀️🌤️⛅🌥️🌦️🌈🌊💧💦"],
                  ["Corações","❤️🧡💛💚💙💜🖤🤍🤎💔❤️‍🔥❤️‍🩹💕💞💓💗💖💘💝"]
                ].map(([cat,emojis])=><div key={cat}>
                  <div style={{fontSize:"11px",color:"#8696a0",margin:"6px 0 4px",fontWeight:"600"}}>{cat}</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:"2px"}}>{[...emojis].filter((_,i,a)=>{const ch=a.slice(0,i+1).join("");return ch.length===i+1||true}).map((e,j)=><button key={j} onClick={()=>{setWaMsg(p=>p+e)}} style={{background:"none",border:"none",cursor:"pointer",fontSize:"22px",padding:"3px",borderRadius:"4px",lineHeight:1}} onMouseEnter={ev=>ev.target.style.background="#f0f2f5"} onMouseLeave={ev=>ev.target.style.background="transparent"}>{e}</button>)}</div>
                </div>)}
              </div>}

              {/* Input de mensagem */}
              <div style={{padding:"6px 16px",background:"#f0f2f5",display:"flex",gap:"8px",alignItems:"center"}}>
                <button onClick={()=>setWaShowEmoji(!waShowEmoji)} style={{background:"none",border:"none",cursor:"pointer",padding:"6px",display:"flex",borderRadius:"50%"}}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={waShowEmoji?"#008069":"#54656f"} strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>
                </button>
                <input ref={waFileInputRef} type="file" accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar" style={{display:"none"}} onChange={e=>{const f=e.target.files?.[0];if(f)waProcessFile(f);e.target.value=""}}/>
                <button title="Anexar arquivo" onClick={()=>waFileInputRef.current?.click()} style={{background:"none",border:"none",cursor:"pointer",padding:"6px",display:"flex",borderRadius:"50%"}}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#54656f" strokeWidth="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/></svg>
                </button>
                <div style={{flex:1,background:"#fff",borderRadius:"8px",display:"flex",alignItems:"center",padding:"0 12px",minHeight:"42px",position:"relative"}}>
                  {/* Respostas rápidas: "/" no início do texto abre a lista */}
                  {mostrarRespostas&&waMsg.startsWith("/")&&
                    <RespostasRapidas filtro={waMsg} respostas={respostasRapidas} lead={leadDaConversa(waChatData,hist,crmVinculos)} t={t}
                      onEscolher={(txt)=>{setWaMsg(txt);setMostrarRespostas(false)}} onFechar={()=>setMostrarRespostas(false)}/>}
                  <input value={waMsg} onChange={e=>{const v=e.target.value;setWaMsg(v);setMostrarRespostas(v.startsWith("/"))}} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!(mostrarRespostas&&waMsg.startsWith("/"))){e.preventDefault();waSendMessage();setWaReply(null)}}} placeholder="Digite uma mensagem (ou / para respostas rápidas)" style={{flex:1,border:"none",outline:"none",fontSize:"14px",color:"#111b21",background:"transparent",padding:"10px 0"}}/>
                </div>
                {waMsg.trim()?
                  <button onClick={()=>{waSendMessage();setWaReply(null)}} disabled={waSending} style={{background:"none",border:"none",cursor:waSending?"wait":"pointer",padding:"6px",display:"flex",borderRadius:"50%"}}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#008069" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                  </button>
                :
                  <button title="Mensagem de voz" style={{background:"none",border:"none",cursor:"pointer",padding:"6px",display:"flex",borderRadius:"50%"}}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#54656f" strokeWidth="2"><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
                  </button>
                }
              </div>
            </div>}

            {/* === PAINEL DO LEAD — o orçamento ao lado da conversa === */}
            {waChat&&!waInfoPanel&&(()=>{
              const leadConv=leadDaConversa(waChatData,hist,crmVinculos);
              return <LeadNoChat
                lead={leadConv} conv={waChatData} t={t} fmt={fmt}
                dias={leadConv?getDaysSince(leadConv.id):0}
                canalOficial={canalOficial}
                candidatos={leadsCandidatos(waChatData,hist)}
                onAbrirLead={(q)=>{setTab("crm");setCrmView("lista");setCrmSearch(q.cN||"")}}
                onMover={movePipe}
                onEnviarOrcamento={enviarOrcamento}
                onVincular={(quoteId)=>vincularConversa(quoteId,waChat)}
              />;
            })()}

            {/* === PAINEL DIREITO - Info do Contato === */}
            {waInfoPanel&&waChatData&&<div style={{width:"340px",background:"#fff",borderLeft:"1px solid #e2ddd1",display:"flex",flexDirection:"column",overflowY:"auto"}}>
              {/* Header info */}
              <div style={{padding:"16px",background:"#008069",display:"flex",alignItems:"center",gap:"12px",minHeight:"56px"}}>
                <button onClick={()=>setWaInfoPanel(false)} style={{background:"none",border:"none",cursor:"pointer",padding:"4px",display:"flex"}}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#aebac1" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
                <span style={{color:"#fff",fontSize:"15px",fontWeight:"600"}}>Dados do contato</span>
              </div>

              {/* Avatar e nome */}
              <div style={{padding:"28px 20px",textAlign:"center",borderBottom:"8px solid #f0f2f5"}}>
                <div style={{width:"200px",height:"200px",borderRadius:"50%",background:"#dfe5e7",margin:"0 auto 16px",display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <svg width="120" height="120" viewBox="0 0 212 212" fill="#fff"><path d="M106 0C47.5 0 0 47.5 0 106s47.5 106 106 106 106-47.5 106-106S164.5 0 106 0zm0 40.2c18.2 0 33 14.8 33 33s-14.8 33-33 33-33-14.8-33-33 14.8-33 33-33zm0 150.4c-26.6 0-50.1-13.6-63.8-34.2 .3-21.2 42.6-32.8 63.8-32.8s63.5 11.6 63.8 32.8c-13.7 20.6-37.2 34.2-63.8 34.2z"/></svg>
                </div>
                <div style={{fontSize:"22px",fontWeight:"500",color:"#111b21"}}>{waChatData.leadData?.nome||waFmtPhone(waChat)}</div>
                <div style={{fontSize:"15px",color:"#8696a0",marginTop:"4px"}}>{waFmtPhone(waChat)}</div>
                <div style={{marginTop:"8px"}}><span style={{padding:"3px 10px",borderRadius:"12px",fontSize:"12px",fontWeight:"600",background:waChatData.status==="handed_off"?"#fef3c7":waChatData.status==="qualified"?"#d1fae5":"#e0f2fe",color:waChatData.status==="handed_off"?"#92400e":waChatData.status==="qualified"?"#065f46":"#075985"}}>{waChatData.status||"coletando"}</span></div>
              </div>

              {/* PAUSA DE FOLLOW-UP — o mesmo interruptor do /pausar do celular.
                  O estado vem do onSnapshot que já roda em whatsapp_conversations,
                  então pausar pelo celular acende o botão aqui sozinho, sem
                  precisar recarregar. */}
              {(()=>{
                const pausado=!!waChatData.followupPausado;
                const porQuem=waChatData.followupPausadoPor;
                const ocupado=pausandoFup===waChat;
                return <div style={{padding:"16px 20px",borderBottom:"8px solid #f0f2f5"}}>
                  <div style={{fontSize:"14px",color:"#008069",fontWeight:"500",marginBottom:"4px"}}>Follow-up automático</div>
                  <div style={{fontSize:"12px",color:"#8696a0",marginBottom:"10px",lineHeight:"1.4"}}>
                    {pausado
                      ? (porQuem==="cliente"
                        ? "🔕 Pausado — o próprio cliente pediu pra parar de receber."
                        : "🔕 Pausado. Nenhuma mensagem automática sai pra esse número.")
                      : "🔔 Ativo: orçamento, sem-resposta, pós-venda, aniversário e fim de ano."}
                  </div>
                  <button
                    disabled={ocupado}
                    onClick={async()=>{
                      // Confirma só ao RELIGAR quem pediu pra não receber: voltar
                      // a mandar pra quem pediu pra parar é o que faz a pessoa
                      // marcar como spam — e spam derruba a qualidade do número
                      // na Meta, o que para o canal pra todo mundo.
                      if(pausado&&porQuem==="cliente"&&
                        !window.confirm("Esse cliente PEDIU pra parar de receber mensagem.\n\nReligar o follow-up faz o sistema voltar a procurá-lo automaticamente. Se ele marcar como spam, a qualidade do número na Meta cai e isso afeta os envios pra todos os clientes.\n\nReligar mesmo assim?"))return;
                      setPausandoFup(waChat);
                      const r=await pausarFollowup(waChat,!pausado);
                      setPausandoFup(null);
                      setFbMsg(r.ok
                        ?(pausado?"🔔 Follow-up religado":"🔕 Follow-up pausado pra esse contato")
                        :`⚠️ ${r.erro||"Não consegui mudar"}`);
                      setTimeout(()=>setFbMsg(""),4000);
                    }}
                    style={{width:"100%",padding:"9px",borderRadius:"6px",cursor:ocupado?"wait":"pointer",fontSize:"13px",fontWeight:"600",
                      border:`1.5px solid ${pausado?"#008069":"#dc2626"}`,
                      background:pausado?"#008069":"#fff",
                      color:pausado?"#fff":"#dc2626",opacity:ocupado?0.6:1}}>
                    {ocupado?"...":pausado?"🔔 Religar follow-up":"🔕 Pausar follow-up"}
                  </button>
                </div>;
              })()}

              {/* Dados do lead */}
              {/* A lista fixa de 9 campos virou a ficha inteira (services/fichaLead.js):
                  CEP, padrao, acesso pra maquina, prazo, aquecimento e como conheceu
                  eram coletados pelo bot e nao apareciam em lugar nenhum. */}
              {waChatData.leadData&&<div style={{padding:"16px 20px",borderBottom:"8px solid #f0f2f5"}}>
                <div style={{fontSize:"14px",color:"#008069",fontWeight:"500",marginBottom:"12px"}}>Informações do lead</div>
                <FichaLead leadData={waChatData.leadData} t={{...t,text:"#111b21",textMuted:"#8696a0",cardBorder:"#e9edef"}}/>
              </div>}

              {/* Mensagens com estrela */}
              <div style={{padding:"16px 20px",borderBottom:"8px solid #f0f2f5"}}>
                <div style={{fontSize:"14px",color:"#008069",fontWeight:"500",marginBottom:"8px"}}>Mensagens com estrela</div>
                {Object.keys(waStarred).filter(k=>k.startsWith(waChat+"-")).length===0?
                  <div style={{fontSize:"13px",color:"#8696a0"}}>Nenhuma mensagem marcada</div>
                :
                  Object.keys(waStarred).filter(k=>k.startsWith(waChat+"-")).map(k=>{
                    const idx=parseInt(k.split("-").pop());
                    const msg=(waChatData.history||[])[idx];
                    if(!msg)return null;
                    return <div key={k} style={{padding:"8px",background:"#f0f2f5",borderRadius:"6px",marginBottom:"6px",fontSize:"13px",color:"#111b21"}}>{msg.content?.slice(0,100)}</div>;
                  })
                }
              </div>

              {/* Estatísticas */}
              <div style={{padding:"16px 20px"}}>
                <div style={{fontSize:"14px",color:"#008069",fontWeight:"500",marginBottom:"12px"}}>Estatísticas</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"}}>
                  <div style={{background:"#f0f2f5",borderRadius:"8px",padding:"12px",textAlign:"center"}}>
                    <div style={{fontSize:"20px",fontWeight:"700",color:"#111b21"}}>{(waChatData.history||[]).length}</div>
                    <div style={{fontSize:"11px",color:"#8696a0"}}>Total mensagens</div>
                  </div>
                  <div style={{background:"#f0f2f5",borderRadius:"8px",padding:"12px",textAlign:"center"}}>
                    <div style={{fontSize:"20px",fontWeight:"700",color:"#111b21"}}>{(waChatData.history||[]).filter(m=>m.role==="user").length}</div>
                    <div style={{fontSize:"11px",color:"#8696a0"}}>Do cliente</div>
                  </div>
                  <div style={{background:"#f0f2f5",borderRadius:"8px",padding:"12px",textAlign:"center"}}>
                    <div style={{fontSize:"20px",fontWeight:"700",color:"#111b21"}}>{(waChatData.history||[]).filter(m=>m.role==="assistant"&&!m.content?.startsWith("[Marcos]")).length}</div>
                    <div style={{fontSize:"11px",color:"#8696a0"}}>Do Bot</div>
                  </div>
                  <div style={{background:"#f0f2f5",borderRadius:"8px",padding:"12px",textAlign:"center"}}>
                    <div style={{fontSize:"20px",fontWeight:"700",color:"#111b21"}}>{(waChatData.history||[]).filter(m=>m.content?.startsWith("[Marcos]")).length}</div>
                    <div style={{fontSize:"11px",color:"#8696a0"}}>Do Marcos</div>
                  </div>
                </div>
              </div>
            </div>}
          </div>
        </Card>}

        {tab==="estoque"&&<Card t={t}><ST icon="📦">Estoque</ST>
          <div style={{display:"flex",gap:"5px",marginBottom:"12px"}}>
            {[["dashboard","📊","Dashboard"],["estoque","📦","Estoque"],["entrada","📥","Entrada"],["historico","📜","Movim."],["fornec","🏢","Fornecedores"]].map(([k,ic,lb])=><button key={k} onClick={()=>setStkTab(k)} style={{padding:"5px 10px",borderRadius:"8px",border:`1.5px solid ${stkTab===k?blue:"#e2e8f0"}`,background:stkTab===k?blue+"15":"transparent",color:stkTab===k?blue:t.textSec,fontSize:"10px",fontWeight:"700",cursor:"pointer"}}>{ic} {lb}</button>)}
          </div>
          {stkTab==="dashboard"&&<>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px",marginBottom:"12px"}}>
              <div style={{background:"linear-gradient(135deg,#0055a4,#003d7a)",borderRadius:"10px",padding:"12px",color:"#fff"}}><div style={{fontSize:"20px",fontWeight:"800"}}>{CAT.length}</div><div style={{fontSize:"9px",opacity:.8}}>Produtos Cadastrados</div><div style={{fontSize:"12px",fontWeight:"700",marginTop:"2px"}}>{CAT.filter(p=>stk[p.id]&&stk[p.id].qty>0).length} produtos em estoque</div></div>
              <div style={{background:Object.values(stk).filter(s=>s.qty<=0).length>0?"linear-gradient(135deg,#dc2626,#991b1b)":"linear-gradient(135deg,#16a34a,#15803d)",borderRadius:"10px",padding:"12px",color:"#fff"}}><div style={{fontSize:"20px",fontWeight:"800"}}>{CAT.filter(p=>!stk[p.id]||stk[p.id].qty<=0).length}</div><div style={{fontSize:"9px",opacity:.8}}>Estoque Zerado</div><div style={{fontSize:"12px",fontWeight:"700",marginTop:"2px"}}>{Object.values(stk).filter(s=>s.qty<=0).length===0?"Tudo OK!":"Reabastecer"}</div></div>
              <div style={{background:"linear-gradient(135deg,#f59e0b,#d97706)",borderRadius:"10px",padding:"12px",color:"#fff"}}><div style={{fontSize:"20px",fontWeight:"800"}}>{Object.entries(stk).filter(([k,s])=>s.qty>0&&s.qty<=s.minQty).length}</div><div style={{fontSize:"9px",opacity:.8}}>Estoque Minimo</div><div style={{fontSize:"12px",fontWeight:"700",marginTop:"2px"}}>Abaixo do minimo</div></div>
              <div style={{background:"linear-gradient(135deg,#7c3aed,#6d28d9)",borderRadius:"10px",padding:"12px",color:"#fff"}}><div style={{fontSize:"20px",fontWeight:"800"}}>{fmt(Object.entries(stk).reduce((a,[k,s])=>a+(s.qty*(s.manualPrice!=null?s.manualPrice:(s.lastCost||0))),0))}</div><div style={{fontSize:"9px",opacity:.8}}>Investimento Total</div><div style={{fontSize:"12px",fontWeight:"700",marginTop:"2px"}}>Valor em estoque</div></div>
            </div>
            <div style={{background:t.sectionBg,borderRadius:"10px",padding:"12px",border:`1px solid ${t.cardBorder}`,marginBottom:"12px"}}>
              <div style={{fontSize:"11px",fontWeight:"700",color:t.text,marginBottom:"8px"}}>Entradas vs Saidas - Ultimos 10 dias</div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={(() => {const days=[];for(let i=9;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const ds=d.toLocaleDateString("pt-BR");const ent=stkLog.filter(l=>l.type==="entrada"&&l.date===ds).reduce((a,l)=>a+l.qty,0);const sai=stkLog.filter(l=>l.type==="saida"&&l.date===ds).reduce((a,l)=>a+l.qty,0);days.push({dia:ds.substring(0,5),entradas:ent,saidas:sai})}return days})() }>
                  <XAxis dataKey="dia" tick={{fontSize:8}} />
                  <YAxis tick={{fontSize:8}} />
                  <Tooltip contentStyle={{fontSize:10}} />
                  <Legend wrapperStyle={{fontSize:9}} />
                  <Bar dataKey="entradas" fill="#16a34a" radius={[3,3,0,0]} />
                  <Bar dataKey="saidas" fill="#dc2626" radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{fontSize:"11px",fontWeight:"700",color:t.text,marginBottom:"6px"}}>Produtos com Estoque Baixo</div>
            <div style={{display:"flex",flexDirection:"column",gap:"3px"}}>
              {CAT.filter(p=>{const s=stk[p.id];return s&&s.qty>0&&s.qty<=s.minQty}).map(p=>{const s=stk[p.id];return <div key={p.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 8px",background:"#fffbeb",borderRadius:"5px",border:"1px solid #fde68a"}}><div><span style={{fontSize:"10px",fontWeight:"600"}}>{p.n}</span><span style={{fontSize:"8px",color:"#92400e",marginLeft:"4px"}}>Min: {s.minQty}</span></div><div style={{fontSize:"14px",fontWeight:"800",color:"#f59e0b"}}>{s.qty}</div></div>})}
              {CAT.filter(p=>{const s=stk[p.id];return s&&s.qty>0&&s.qty<=s.minQty}).length===0&&<div style={{textAlign:"center",padding:"12px",color:t.textMuted,fontSize:"10px"}}>Nenhum produto abaixo do minimo</div>}
            </div>
          </>}

          {stkTab==="estoque"&&<>
            <div style={{display:"flex",gap:"3px",marginBottom:"8px",flexWrap:"wrap"}}>{["todos","Vinil 0,7mm","Vinil 0,8mm","Mantas","Perfis","Filtros","Bombas","Dispositivos","Skimmers","Iluminação","Hidraulica","Acessorios Vinil","Lona Aquatica","Equipamentos"].map(c=><button key={c} onClick={()=>setStkCat(c)} style={{padding:"3px 7px",borderRadius:"5px",border:"none",background:stkCat===c?blue:"#f1f5f9",color:stkCat===c?"#fff":"#666",fontSize:"8px",fontWeight:"600",cursor:"pointer"}}>{c==="todos"?"Todos":c}</button>)}</div>
            <input value={stkFilter} onChange={e=>setStkF(e.target.value)} placeholder="Buscar produto..." style={{width:"100%",padding:"6px 10px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"6px",fontSize:"11px",marginBottom:"10px",background:t.inputBg,color:t.text,outline:"none"}}/>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"6px",flexWrap:"wrap",gap:"4px"}}>
              <div style={{fontSize:"9px",color:t.textMuted}}>{Object.values(stk).filter(s=>s.qty>0).length} itens em estoque</div>
              <div style={{display:"flex",gap:"3px"}}>
                
                <Btn onClick={exportStkCSV} style={{fontSize:"7px",padding:"2px 6px",background:"#16a34a",color:"#fff",border:"none"}}>📊 CSV</Btn>
                <Btn onClick={()=>{saveStk(stk);stkOrderRef.current._key="";setFbMsg("Salvo!");setTimeout(()=>setFbMsg(""),2000)}} style={{fontSize:"7px",padding:"2px 6px",background:"#0055a4",color:"#fff",border:"none"}}>Salvar</Btn>
                <Btn onClick={()=>{if(confirm("Zerar TODO o estoque?")){const ns={};CAT.forEach(p=>{ns[p.id]={qty:0,minQty:2,lastCost:stk[p.id]?.lastCost||p.p}});saveStk(ns,[...stkLog,{type:"saida",name:"ZERADO",qty:0,date:new Date().toLocaleDateString("pt-BR"),ts:Date.now(),mode:"zerar"}]);setFbMsg("Estoque zerado!");setTimeout(()=>setFbMsg(""),2000)}}} style={{fontSize:"7px",padding:"2px 6px",background:"#dc2626",color:"#fff",border:"none"}}>Zerar Tudo</Btn>
              </div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:"3px",maxHeight:"400px",overflow:"auto"}}>
              {(() => {const filtered=CAT.filter(p=>(stkCat==="todos"||p.c===stkCat)&&(!stkFilter||p.n.toLowerCase().includes(stkFilter.toLowerCase())));const key=stkCat+"|"+stkFilter;if(stkOrderRef.current._key!==key){stkOrderRef.current={_key:key,ids:filtered.map(p=>p.id).sort((a,b)=>(stk[b]?.qty||0)-(stk[a]?.qty||0))};};return stkOrderRef.current.ids.map(id=>filtered.find(p=>p.id===id)).filter(Boolean)})().map(p=>{const s=stk[p.id]||{qty:0,minQty:2,lastCost:p.p};const low=s.qty>0&&s.qty<=s.minQty;const zero=s.qty<=0;const isVinil=p.c==="Vinil 0,7mm"||p.c==="Vinil 0,8mm";const isM2=isVinil||p.c==="Mantas"||p.c==="Lona Aquatica";const m2Fech=s.qty||0;const bobFech=Math.floor(m2Fech/70);const m2Ab=s.m2Aberto||0;const total=m2Fech+m2Ab;const dispPrice=s.manualPrice!=null?s.manualPrice:(s.lastCost||p.p);const unitLabel=isM2?"m²":p.un;return <div key={p.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 8px",background:zero?"#fef2f2":low?"#fffbeb":t.sectionBg,borderRadius:"6px",border:`1px solid ${zero?"#fecaca":low?"#fde68a":t.cardBorder}`}}>
                <div style={{flex:1}}>
                  <div><span style={{fontSize:"7px",background:t.stampBg,color:blue,padding:"1px 4px",borderRadius:"3px",fontWeight:"600",marginRight:"4px"}}>{p.c}</span><span style={{fontSize:"11px",fontWeight:"600",color:t.text}}>{p.n}</span></div>
                  <div style={{fontSize:"8px",color:t.textMuted,marginTop:"1px"}}>{isVinil?<><b>{bobFech}</b> bob. fech. ({m2Fech}m²){m2Ab>0?<span style={{color:"#f59e0b"}}> + {m2Ab}m² aberto</span>:""} · Total: <b>{total}m²</b></>:isM2?<><b>{m2Fech}m²</b> em estoque</>:<><b>{s.qty||0}</b> {p.un} em estoque</>}</div>
                  <div style={{display:"flex",alignItems:"center",gap:"3px",marginTop:"2px"}}>
                    <span style={{fontSize:"8px",color:t.textMuted}}>R$</span>
                    <input type="number" min="0" step="0.01" value={dispPrice} onChange={ev=>{const v=parseFloat(ev.target.value)||0;setStk(prev=>{const ns={...prev};if(!ns[p.id])ns[p.id]={qty:0,minQty:2,lastCost:p.p};ns[p.id]={...ns[p.id],manualPrice:v};return ns})}} style={{width:"58px",padding:"1px 4px",border:`1px solid ${t.cardBorder}`,borderRadius:"4px",fontSize:"9px",textAlign:"center",background:t.inputBg,color:t.text,outline:"none"}}/>
                    <span style={{fontSize:"8px",color:t.textMuted}}>/{unitLabel}</span>
                    {s.manualPrice!=null&&<button title="Voltar ao preço padrão" onClick={()=>setStk(prev=>{const ns={...prev};if(ns[p.id]){const nd={...ns[p.id]};delete nd.manualPrice;ns[p.id]=nd;}return ns})} style={{fontSize:"7px",padding:"1px 4px",border:"none",background:"#e5e7eb",borderRadius:"3px",cursor:"pointer",color:"#6b7280"}}>reset</button>}
                  </div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:"4px"}}>
                  <input type="number" min="0" value={isM2?(s.qty||0):s.qty} onChange={ev=>{const v=parseFloat(ev.target.value)||0;setStk(prev=>{const ns={...prev};if(!ns[p.id])ns[p.id]={qty:0,minQty:2,lastCost:p.p};ns[p.id]={...ns[p.id],qty:Math.max(0,v)};return ns})}} style={{width:"58px",padding:"3px 4px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"5px",textAlign:"center",fontSize:"12px",fontWeight:"700",color:zero?"#dc2626":low?"#f59e0b":"#16a34a",background:t.inputBg,outline:"none"}}/>
                  <span style={{fontSize:"8px",color:t.textMuted}}>{unitLabel}</span>
                  <div style={{display:"flex",gap:"2px"}}>
                    <button onClick={ev=>{ev.stopPropagation();setStk(prev=>{const ns={...prev};if(!ns[p.id])ns[p.id]={qty:0,minQty:2,lastCost:p.p};ns[p.id]={...ns[p.id],qty:(ns[p.id].qty||0)+1};return ns})}} style={{width:"20px",height:"20px",borderRadius:"4px",border:"none",background:"#16a34a",color:"#fff",fontSize:"11px",cursor:"pointer",fontWeight:"700"}}>+</button>
                    <button onClick={ev=>{ev.stopPropagation();setStk(prev=>{const ns={...prev};if(!ns[p.id])ns[p.id]={qty:0,minQty:2,lastCost:p.p};ns[p.id]={...ns[p.id],qty:Math.max(0,(ns[p.id].qty||0)-1)};return ns})}} style={{width:"20px",height:"20px",borderRadius:"4px",border:"none",background:"#dc2626",color:"#fff",fontSize:"11px",cursor:"pointer",fontWeight:"700"}}>-</button>
                  </div>
                </div></div>})}
            </div></>}
          {stkTab==="entrada"&&<>
            <div style={{fontSize:"11px",fontWeight:"700",color:t.text,marginBottom:"8px"}}>Entrada de Mercadoria</div>
            <div style={{display:"flex",flexDirection:"column",gap:"6px"}}>
              {entItems.map((ei,idx)=><div key={idx} style={{display:"flex",gap:"5px",alignItems:"center"}}>
                <select value={ei.catId} onChange={e=>{const n=[...entItems];n[idx].catId=e.target.value;setEntItems(n)}} style={{flex:2,padding:"5px",border:`1px solid ${t.cardBorder}`,borderRadius:"5px",fontSize:"10px",background:ei.catId?"#f0fdf4":ei._desc?"#fef2f2":t.inputBg,color:t.text}}><option value="">{ei._desc?ei._desc.substring(0,40)+"...":"Selecionar..."}</option>{CAT.map(p=><option key={p.id} value={p.id}>{p.c} - {p.n}</option>)}</select>
                <input value={ei.qty} onChange={e=>{const n=[...entItems];n[idx].qty=e.target.value;setEntItems(n)}} placeholder="Qtd" style={{width:"50px",padding:"5px",border:`1px solid ${t.cardBorder}`,borderRadius:"5px",fontSize:"10px",textAlign:"center",background:t.inputBg,color:t.text}}/>
                <input value={ei.cost} onChange={e=>{const n=[...entItems];n[idx].cost=e.target.value;setEntItems(n)}} placeholder="R$ un." style={{width:"70px",padding:"5px",border:`1px solid ${t.cardBorder}`,borderRadius:"5px",fontSize:"10px",textAlign:"center",background:t.inputBg,color:t.text}}/>
                <button onClick={()=>setEntItems(p=>p.filter((_,i)=>i!==idx))} style={{background:"none",border:"none",color:"#ef4444",cursor:"pointer",fontSize:"12px"}}>X</button>
              </div>)}
            </div>
            <div style={{display:"flex",gap:"5px",marginTop:"8px"}}><Btn onClick={()=>setEntItems(p=>[...p,{catId:"",qty:"",cost:""}])}>+ Item</Btn><Btn onClick={()=>{const valid=entItems.filter(e=>e.catId&&e.qty);if(valid.length===0){setFbMsg("Adicione itens");setTimeout(()=>setFbMsg(""),2000);return}addStock(valid,"Manual");setEntItems([{catId:"",qty:"",cost:""}])}} style={{background:"#16a34a",color:"#fff",border:"none"}}>Dar Entrada</Btn></div>
            <div style={{marginTop:"16px",padding:"12px",background:t.sectionBg,borderRadius:"8px",border:`1px solid ${t.cardBorder}`}}>
              <div style={{fontSize:"11px",fontWeight:"700",color:t.text,marginBottom:"8px"}}>Importar Nota Fiscal (XML ou PDF)</div>
              <div style={{fontSize:"9px",color:t.textMuted,marginBottom:"6px"}}>Selecione o XML ou PDF da NFe</div>
              <input type="file" accept=".xml,.pdf" onChange={async(e)=>{const file=e.target.files?.[0];if(!file)return;const fname=file.name.toLowerCase();setFbMsg("Lendo arquivo...");try{let rawItems=[];if(fname.endsWith(".xml")){const txt=await file.text();const parser=new DOMParser();const xml=parser.parseFromString(txt,"text/xml");const dets=xml.getElementsByTagName("det");for(let i=0;i<dets.length;i++){const det=dets[i];const xProd=(det.getElementsByTagName("xProd")[0]?.textContent||"");const qCom=parseFloat(det.getElementsByTagName("qCom")[0]?.textContent||"0");const vUnCom=parseFloat(det.getElementsByTagName("vUnCom")[0]?.textContent||"0");rawItems.push({desc:xProd,qty:qCom,cost:vUnCom})}}else if(fname.endsWith(".pdf")){if(!window.pdfjsLib){const sc=document.createElement("script");sc.src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";document.head.appendChild(sc);await new Promise(r=>{sc.onload=r;setTimeout(r,5000)})}if(window.pdfjsLib){window.pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";const ab=await file.arrayBuffer();const pdf=await window.pdfjsLib.getDocument({data:ab}).promise;let ft="";for(let pg=1;pg<=pdf.numPages;pg++){const page=await pdf.getPage(pg);const tc=await page.getTextContent();ft+=tc.items.map(z=>z.str).join(" ")+"\n"}ft.split("\n").forEach(row=>{const u=row.toUpperCase();if(u.includes("VINIL")||u.includes("LONA")||u.includes("MANTA")||u.includes("FILTRO")||u.includes("REFLETOR")||u.includes("SKIMMER")||u.includes("PERFIL")){const nums=row.match(/[\d]+[.,]?[\d]*/g);if(nums&&nums.length>=2){rawItems.push({desc:row,qty:parseFloat(nums[nums.length-3]?.replace(",",".")||nums[0].replace(",","."))||1,cost:parseFloat(nums[nums.length-2]?.replace(",",".")||"0")||0})}}})}else{setFbMsg("Erro leitor PDF")}}const entries=[];rawItems.forEach(it=>{const d=it.desc.toUpperCase();const is073=d.includes("0,73")||d.includes("0.73");const thick=is073?"8":"7";let matchId="";if(d.includes("LONA AQUATICA")||d.includes("LONA AQUÁTICA")){matchId=d.includes("14")?"lona14":"lona10"}else if(d.includes("VINIL")||d.includes("REVESTIMENTO")){const vinilCat=CAT.filter(p=>p.c==="Vinil 0,"+thick+"mm");for(const vc of vinilCat){const stampName=vc.n.replace(/ 0,[78]mm/,"").toUpperCase();const words=stampName.split(" ").filter(w=>w.length>2);if(words.length>0&&words.every(w=>d.includes(w))){matchId=vc.id;break}}}else{for(const p of CAT){const words=p.n.toUpperCase().split(" ").filter(w=>w.length>3);if(words.length>0&&words.every(w=>d.includes(w))){matchId=p.id;break}}}entries.push({catId:matchId,qty:String(it.qty),cost:String(it.cost),_desc:it.desc})});if(entries.length>0){setEntItems(entries);const ok=entries.filter(x=>x.catId).length;const nok=entries.filter(x=>!x.catId).length;setFbMsg(ok+" reconhecidos"+(nok>0?", "+nok+" para selecionar manual":"")+" - Confira e clique Dar Entrada")}else{setFbMsg("Nenhum item encontrado")}setTimeout(()=>setFbMsg(""),8000)}catch(err){console.error(err);setFbMsg("Erro: "+(err.message||err));setTimeout(()=>setFbMsg(""),4000)}e.target.value=""}} style={{fontSize:"11px",color:t.text}}/>
            </div></>}
          {stkTab==="historico"&&<>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"8px"}}>
              <div style={{fontSize:"11px",fontWeight:"700",color:t.text}}>Movimentações</div>
              {stkLog.length>0&&<Btn onClick={exportStkLogCSV} style={{fontSize:"7px",padding:"2px 6px",background:"#16a34a",color:"#fff",border:"none"}}>📊 Exportar CSV</Btn>}
            </div>
            {stkLog.length===0?<div style={{textAlign:"center",padding:"16px",color:t.textMuted,fontSize:"11px"}}>Nenhuma movimentacao</div>:
            <div style={{display:"flex",flexDirection:"column",gap:"3px",maxHeight:"400px",overflow:"auto"}}>
              {stkLog.slice(0,50).map((log,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 8px",background:t.sectionBg,borderRadius:"5px",border:`1px solid ${t.cardBorder}`,borderLeft:`3px solid ${log.type==="entrada"?"#16a34a":"#dc2626"}`}}>
                <div><div style={{fontSize:"10px",fontWeight:"700",color:t.text}}>{log.type==="entrada"?"IN":"OUT"} {log.name}</div><div style={{fontSize:"8px",color:t.textMuted}}>{log.date} {log.nf?" - "+log.nf:""} {log.client?" - "+log.client:""} {log.mode==="auto"?"(auto)":""}</div></div>
                <div style={{fontSize:"13px",fontWeight:"800",color:log.type==="entrada"?"#16a34a":"#dc2626"}}>{log.type==="entrada"?"+":"-"}{log.qty}</div>
              </div>)}
            </div>}
          </>}
          {stkTab==="fornec"&&<>
            <div style={{fontSize:"11px",fontWeight:"700",color:t.text,marginBottom:"8px"}}>Cadastro de Fornecedores</div>
            <div style={{display:"flex",gap:"5px",marginBottom:"10px",flexWrap:"wrap"}}>
              <input value={newFornec.name} onChange={e=>setNF2(p=>({...p,name:e.target.value}))} placeholder="Nome do fornecedor" style={{flex:2,padding:"6px 8px",border:`1px solid ${t.cardBorder}`,borderRadius:"5px",fontSize:"10px",background:t.inputBg,color:t.text}}/>
              <input value={newFornec.phone} onChange={e=>setNF2(p=>({...p,phone:e.target.value}))} placeholder="Telefone" style={{flex:1,padding:"6px 8px",border:`1px solid ${t.cardBorder}`,borderRadius:"5px",fontSize:"10px",background:t.inputBg,color:t.text}}/>
              <input value={newFornec.products} onChange={e=>setNF2(p=>({...p,products:e.target.value}))} placeholder="Produtos (ex: Vinil, Filtros)" style={{flex:2,padding:"6px 8px",border:`1px solid ${t.cardBorder}`,borderRadius:"5px",fontSize:"10px",background:t.inputBg,color:t.text}}/>
              <Btn onClick={()=>{if(!newFornec.name)return;saveFornec([...fornecedores,{id:Date.now(),...newFornec}]);setNF2({name:"",phone:"",products:""})}} style={{background:"#16a34a",color:"#fff",border:"none",fontSize:"9px"}}>+ Adicionar</Btn>
            </div>
            {fornecedores.length===0?<div style={{textAlign:"center",padding:"16px",color:t.textMuted,fontSize:"11px"}}>Nenhum fornecedor cadastrado</div>:
            <div style={{display:"flex",flexDirection:"column",gap:"4px"}}>
              {fornecedores.map(f=><div key={f.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 10px",background:t.sectionBg,borderRadius:"6px",border:`1px solid ${t.cardBorder}`}}>
                <div><div style={{fontSize:"11px",fontWeight:"700",color:t.text}}>{f.name}</div><div style={{fontSize:"9px",color:t.textMuted}}>{f.phone} {f.products?" | "+f.products:""}</div></div>
                <div style={{display:"flex",gap:"4px"}}>
                  <button onClick={()=>openWA(f.phone)} style={{fontSize:"8px",padding:"3px 6px",borderRadius:"4px",border:"none",background:"#25d366",color:"#fff",cursor:"pointer",fontWeight:"600"}}>Zap</button>
                  <button onClick={()=>saveFornec(fornecedores.filter(x=>x.id!==f.id))} style={{background:"none",border:"none",color:"#ef4444",cursor:"pointer",fontSize:"11px"}}>X</button>
                </div>
              </div>)}
            </div>}
          </>}

        </Card>}

        {/* PLANTA */}
        {tab==="planta"&&<Card t={t}><ST icon="📐">Planta Hidraulica</ST>
          <div style={{display:"flex",gap:"8px",marginBottom:"10px",alignItems:"center",flexWrap:"wrap"}}>
            {!show3D&&<label style={{display:"flex",alignItems:"center",gap:"4px",fontSize:"10px",color:t.text,cursor:"pointer"}}><input type="checkbox" checked={includePlanta} onChange={e=>setIncludePlanta(e.target.checked)}/> 2D no PDF</label>}
            {!show3D&&<label style={{display:"flex",alignItems:"center",gap:"4px",fontSize:"10px",color:t.text,cursor:"pointer"}}><input type="checkbox" checked={includeIso} onChange={e=>setIncludeIso(e.target.checked)}/> Isométrica no PDF</label>}
            {!show3D&&<label title="Lista de tubo, curva longa e te que vai embaixo da planta. Só entra no PDF marcada." style={{display:"flex",alignItems:"center",gap:"4px",fontSize:"10px",color:t.text,cursor:"pointer"}}><input type="checkbox" checked={materialNoPdf({materialPdf,svcType})} onChange={e=>setMaterialPdf(e.target.checked)}/> Material hidráulico no PDF</label>}
            {!isoView&&<label style={{display:"flex",alignItems:"center",gap:"4px",fontSize:"10px",color:t.text,cursor:"pointer"}}><input type="checkbox" checked={invertSide} onChange={e=>{setInvertSide(e.target.checked);setCustomPos({})}}/> Inverter lado</label>}
            {/* Virar a piscina: a casa de máquinas é fixa no terreno, quem gira é a piscina */}
            <div style={{display:"flex",alignItems:"center",gap:"6px",background:t.sectionBg,padding:"3px 8px",borderRadius:"6px",border:"1px solid "+t.cardBorder}}>
              <span style={{fontSize:"9px",fontWeight:"700",color:t.textSec}} title="Espelha a piscina inteira (contorno, prainha, spa, bicos e tubulação). A casa de máquinas não sai do lugar.">Virar piscina:</span>
              <button onClick={()=>{setFlipH(v=>!v);setCustomPos({})}} title="Espelhar esquerda ↔ direita" style={{padding:"3px 9px",fontSize:"10px",fontWeight:"700",borderRadius:"5px",cursor:"pointer",border:"1.5px solid "+(flipH?blue:t.cardBorder),background:flipH?blue:"transparent",color:flipH?"#fff":t.textSec}}>↔ Lado</button>
              <button onClick={()=>{setFlipV(v=>!v);setCustomPos({})}} title="Espelhar frente ↔ fundo" style={{padding:"3px 9px",fontSize:"10px",fontWeight:"700",borderRadius:"5px",cursor:"pointer",border:"1.5px solid "+(flipV?blue:t.cardBorder),background:flipV?blue:"transparent",color:flipV?"#fff":t.textSec}}>↕ Fundo</button>
            </div>
            <div style={{marginLeft:"auto",display:"flex",gap:"6px",alignItems:"center"}}>
              <div style={{display:"flex",borderRadius:"6px",overflow:"hidden",border:"1.5px solid "+t.cardBorder}}>
                <button onClick={()=>{setIsoView(false);setShow3D(false)}} title="Planta baixa 2D" style={{padding:"4px 10px",fontSize:"10px",fontWeight:"700",border:"none",cursor:"pointer",background:!isoView&&!show3D?blue:"transparent",color:!isoView&&!show3D?"#fff":t.textSec}}>2D</button>
                <button onClick={()=>{setIsoView(true);setShow3D(false)}} title="Vista isométrica" style={{padding:"4px 10px",fontSize:"10px",fontWeight:"700",border:"none",cursor:"pointer",background:isoView&&!show3D?blue:"transparent",color:isoView&&!show3D?"#fff":t.textSec}}>Isométrico</button>
                <button onClick={()=>setShow3D(true)} title="Vista 3D interativa" style={{padding:"4px 10px",fontSize:"10px",fontWeight:"700",border:"none",cursor:"pointer",background:show3D?"#7c3aed":"transparent",color:show3D?"#fff":t.textSec}}>✦ 3D</button>
              </div>
              {isoView&&!show3D&&<>
                <button onClick={()=>downloadISO(false)} title="Baixar como SVG (vetorial)" style={{padding:"4px 10px",fontSize:"10px",fontWeight:"700",borderRadius:"6px",border:"1.5px solid #16a34a",background:"#f0fdf4",color:"#16a34a",cursor:"pointer",display:"flex",alignItems:"center",gap:"4px"}}>⬇ SVG</button>
                <button onClick={()=>downloadISO(true)} title="Baixar como PNG (imagem)" style={{padding:"4px 10px",fontSize:"10px",fontWeight:"700",borderRadius:"6px",border:"1.5px solid "+blue,background:"#eff6ff",color:blue,cursor:"pointer",display:"flex",alignItems:"center",gap:"4px"}}>⬇ PNG</button>
              </>}
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"5px",marginBottom:"10px"}}>
            {[["retorno","Retorno","#3b82f6"],["aspiracao","Asp.","#ec4899"],["dreno","Dreno","#8b5cf6"],["skimmer","Skim.","#f97316"],["refletor","LED","#eab308"],["nivelador","Niv.","#06b6d4"],["hidro","Hidro","#10b981"],["drenoQuente","Ralo Quente","#7f1d1d"],["retornoQuente","Ret. Quente","#e11d48"],["cascata","Cascata","#65a30d"]].filter(([k])=>!sistemas||k!=="drenoQuente").map(([k,lb,cor])=><div key={k} style={{display:"flex",alignItems:"center",gap:"3px",background:t.card,padding:"4px 6px",borderRadius:"5px",border:"1px solid "+t.cardBorder}}>
              <div style={{width:"6px",height:"3px",background:cor,borderRadius:"2px"}}/>
              <span style={{fontSize:"7px",fontWeight:"600",color:t.text,flex:1}}>{lb}</span>
              <button onClick={()=>{setDisps(p=>({...p,[k]:Math.max(0,(p[k]||0)-1)}));setCustomPos(p=>semPosicoesDe(p,k))}} style={{width:"14px",height:"14px",borderRadius:"3px",border:"none",background:"#fee2e2",color:"#dc2626",fontSize:"9px",cursor:"pointer",fontWeight:"700"}}>-</button>
              <span style={{fontSize:"9px",fontWeight:"800",color:t.text,minWidth:"12px",textAlign:"center"}}>{disps[k]||0}</span>
              <button onClick={()=>{setDisps(p=>({...p,[k]:(p[k]||0)+1}));setCustomPos(p=>semPosicoesDe(p,k))}} style={{width:"14px",height:"14px",borderRadius:"3px",border:"none",background:"#dcfce7",color:"#16a34a",fontSize:"9px",cursor:"pointer",fontWeight:"700"}}>+</button>
            </div>)}
          </div>
          {sistemas&&<PainelSistemas disps={disps} sistemas={sistemas} setSistemas={setSistemas} area={areaAgua} dark={dark} t={t}/>}
          {/* Alturas configuráveis: Retorno e Hidro */}
          {(disps.retorno>0||disps.hidro>0)&&<div style={{display:"flex",gap:"8px",marginBottom:"10px",flexWrap:"wrap",alignItems:"center"}}>
            <span style={{fontSize:"9px",fontWeight:"700",color:t.textSec}}>Altura dos bicos (m):</span>
            {disps.retorno>0&&<label style={{display:"flex",alignItems:"center",gap:"4px",fontSize:"9px",color:t.text}}>
              <div style={{width:"6px",height:"6px",borderRadius:"50%",background:"#3b82f6",flexShrink:0}}/>
              Retorno:
              <input type="number" min="0.1" max="3" step="0.05"
                placeholder={`${((parseFloat(pool?.depth)||1.4)*0.55).toFixed(2)}`}
                value={devHeights.retorno}
                onChange={e=>setDevHeights(p=>({...p,retorno:e.target.value}))}
                style={{width:"52px",padding:"1px 4px",fontSize:"9px",border:"1px solid "+t.cardBorder,borderRadius:"3px",background:t.card,color:t.text}}/>
            </label>}
            {disps.hidro>0&&<label style={{display:"flex",alignItems:"center",gap:"4px",fontSize:"9px",color:t.text}}>
              <div style={{width:"6px",height:"6px",borderRadius:"50%",background:"#10b981",flexShrink:0}}/>
              Hidro:
              <input type="number" min="0.1" max="3" step="0.05"
                placeholder={`${((parseFloat(pool?.depth)||1.4)*0.55).toFixed(2)}`}
                value={devHeights.hidro}
                onChange={e=>setDevHeights(p=>({...p,hidro:e.target.value}))}
                style={{width:"52px",padding:"1px 4px",fontSize:"9px",border:"1px solid "+t.cardBorder,borderRadius:"3px",background:t.card,color:t.text}}/>
            </label>}
            <span style={{fontSize:"8px",color:t.textMuted}}>(vazio = padrão {((parseFloat(pool?.depth)||1.4)*0.55).toFixed(2)}m)</span>
          </div>}
          {/* Aquecimento: circuito separado, 30 cm acima do chão por padrão */}
          {(disps.drenoQuente>0||disps.retornoQuente>0)&&<div style={{display:"flex",gap:"8px",marginBottom:"10px",flexWrap:"wrap",alignItems:"center",background:t.sectionBg,padding:"6px 8px",borderRadius:"6px",border:"1px solid "+t.cardBorder}}>
            <span style={{fontSize:"9px",fontWeight:"700",color:t.textSec}}>Água quente:</span>
            {disps.retornoQuente>0&&<label style={{display:"flex",alignItems:"center",gap:"4px",fontSize:"9px",color:t.text}}>
              <div style={{width:"6px",height:"6px",borderRadius:"50%",background:"#e11d48",flexShrink:0}}/>
              Retorno (m):
              <input type="number" min="0.05" max="3" step="0.05" placeholder={ALTURA_QUENTE.toFixed(2)}
                value={devHeights.retornoQuente||""}
                onChange={e=>setDevHeights(p=>({...p,retornoQuente:e.target.value}))}
                style={{width:"52px",padding:"1px 4px",fontSize:"9px",border:"1px solid "+t.cardBorder,borderRadius:"3px",background:t.card,color:t.text}}/>
            </label>}
            {disps.drenoQuente>0&&<>
              {/* Altura só existe com o ralo na parede: no chão ele fica no nível do piso */}
              {raloQuenteParede&&<label style={{display:"flex",alignItems:"center",gap:"4px",fontSize:"9px",color:t.text}}>
                <div style={{width:"6px",height:"6px",borderRadius:"50%",background:"#7f1d1d",flexShrink:0}}/>
                Ralo (m):
                <input type="number" min="0.05" max="3" step="0.05" placeholder={ALTURA_QUENTE.toFixed(2)}
                  value={devHeights.drenoQuente||""}
                  onChange={e=>setDevHeights(p=>({...p,drenoQuente:e.target.value}))}
                  style={{width:"52px",padding:"1px 4px",fontSize:"9px",border:"1px solid "+t.cardBorder,borderRadius:"3px",background:t.card,color:t.text}}/>
              </label>}
              {!raloQuenteParede&&<span style={{display:"flex",alignItems:"center",gap:"4px",fontSize:"9px",color:t.textMuted}}><div style={{width:"6px",height:"6px",borderRadius:"50%",background:"#7f1d1d",flexShrink:0}}/>Ralo: no nível do piso</span>}
              <div style={{display:"flex",borderRadius:"5px",overflow:"hidden",border:"1.5px solid "+t.cardBorder}}>
                <button onClick={()=>{setRaloQuenteParede(false);setCustomPos(p=>{const n={...p};Object.keys(n).forEach(k=>{if(k.startsWith("drq"))delete n[k]});return n})}} title="Ralo de fundo assentado no chão da piscina" style={{padding:"2px 8px",fontSize:"9px",fontWeight:"700",border:"none",cursor:"pointer",background:!raloQuenteParede?"#7f1d1d":"transparent",color:!raloQuenteParede?"#fff":t.textSec}}>Chão</button>
                <button onClick={()=>{setRaloQuenteParede(true);setCustomPos(p=>{const n={...p};Object.keys(n).forEach(k=>{if(k.startsWith("drq"))delete n[k]});return n})}} title="Ralo de fundo embutido na parede" style={{padding:"2px 8px",fontSize:"9px",fontWeight:"700",border:"none",cursor:"pointer",background:raloQuenteParede?"#7f1d1d":"transparent",color:raloQuenteParede?"#fff":t.textSec}}>Parede</button>
              </div>
            </>}
            <span style={{fontSize:"8px",color:t.textMuted}}>(vazio = padrão {ALTURA_QUENTE.toFixed(2)}m acima do chão; ralo no chão fica rente ao piso)</span>
          </div>}
          {show3D
            ?<ChunkBoundary fallback={<div style={{height:"440px",display:"flex",alignItems:"center",justifyContent:"center",textAlign:"center",padding:"0 20px",color:t.textMuted,fontSize:"12px",background:t.sectionBg,borderRadius:"12px"}}>Não deu para carregar a visualização 3D. Atualize a página — seu orçamento está salvo.</div>}><Suspense fallback={<div style={{height:"440px",display:"flex",alignItems:"center",justifyContent:"center",color:t.textMuted,fontSize:"12px",background:t.sectionBg,borderRadius:"12px"}}>Carregando visualização 3D...</div>}><Pool3DView pool={poolV} spa={spa} disps={disps} customPos={customPos} poolFmt={poolFmt} autoPositions={autoPositions} invertSide={invertSide} dark={dark} devHeights={devHeights} stamp={stamp} spaType={spaTypeV} extras={extras} desenho={desenhoV} flipH={flipH} flipV={flipV} ladoPrainha={ladoPrainha} raloQuenteParede={raloQuenteParede}/></Suspense></ChunkBoundary>
            :isoView
              ?<IsometricView ref={isoRef} dn={dnTubos} pool={poolV} spa={spa} disps={disps} dark={dark} t={t} poolFmt={poolFmt} clientName={client.name} autoPositions={autoPositions} customPos={customPos} invertSide={invertSide} devHeights={devHeights} stamp={stamp} spaType={spaTypeV} extras={extras} desenho={desenhoV} flipH={flipH} flipV={flipV} ladoPrainha={ladoPrainha} raloQuenteParede={raloQuenteParede}/>
              :<PlantaView dn={dnTubos} pool={poolV} spa={spa} disps={disps} customPos={customPos} setCustomPos={setCustomPos} dragging={dragging} setDragging={setDragging} dark={dark} poolFmt={poolFmt} ar={ar} autoPositions={autoPositions} blue={blue} t={t} tubeOffsets={tubeOffsets} setTubeOffsets={setTubeOffsets} invertSide={invertSide} wMode={wMode} walls={walls} stamp={stamp} spaType={spaTypeV} extras={extras} desenho={desenhoV} flipH={flipH} flipV={flipV} ladoPrainha={ladoPrainha} raloQuenteParede={raloQuenteParede} devHeights={devHeights}/>}
        </Card>}

        {/* CONTRATOS */}
        {tab==="contratos"&&<Card t={t}>
          <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"18px"}}>
            <img src="/logo.jpg" alt="Vinil Vale" style={{width:"48px",height:"48px",objectFit:"contain",borderRadius:"8px"}}/>
            <div>
              <h3 style={{fontSize:"16px",fontWeight:"800",color:blue,margin:0,letterSpacing:".5px"}}>Contratos</h3>
              <div style={{fontSize:"10px",color:t.textSec,marginTop:"2px"}}>Gerencie seus contratos de prestação de serviços</div>
            </div>
          </div>
          {(() => {
            const clientes=hist.filter(q=>["cliente","fechou","execucao","concluido"].includes(q.status));
            if(clientes.length===0)return <div style={{textAlign:"center",padding:"40px 24px",color:t.textMuted}}>
              <img src="/logo.jpg" alt="Vinil Vale" style={{width:"80px",height:"auto",objectFit:"contain",opacity:.4,marginBottom:"12px"}}/>
              <div style={{fontSize:"13px",fontWeight:"600",color:t.textSec}}>Nenhum cliente fechado ainda</div>
              <div style={{fontSize:"11px",color:t.textMuted,marginTop:"6px"}}>Vá em "Salvos" e clique "Fechou" em um orçamento para gerar contratos.</div>
              <div style={{width:"40px",height:"3px",background:gold,margin:"12px auto",borderRadius:"2px",opacity:.5}}></div>
            </div>;

            const sel=viewContract||clientes[0];
            const d=sel.data;
            const incItems=(d.items||[]).filter(i=>i.on);
            const totalVal=parseFloat(sel.tot)||0;
            const today=new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"});


            // Salva as edições do contrato dentro do orçamento (Firestore + localStorage)
            const saveContract=()=>{
              const bottomEl=document.querySelector("#contract-doc [contenteditable]");
              const contract={...ce,novoServico:"",bottomHtml:bottomEl?bottomEl.innerHTML:ce.bottomHtml};
              setCE(contract);
              const nh=hist.map(q=>q.id===sel.id?{...q,contract}:q);
              setHist(nh);saveLS(nh);
              const item=nh.find(q=>q.id===sel.id);if(item)saveFS(item);
              setFbMsg("💾 Contrato salvo!");setTimeout(()=>setFbMsg(""),2500);
            };
            const resetContract=()=>{initCE(sel,true);setCeRev(r=>r+1);setFbMsg("↺ Contrato refeito a partir do orçamento (salve para gravar)");setTimeout(()=>setFbMsg(""),3500)};
            // PDF real com quebra entre cláusulas (nunca corta texto ao meio) e rodapé
            // com numeração + rubrica por página; share=true compartilha no celular
            const contractPdf=async(share)=>{
              const el=document.getElementById("contract-doc");if(!el)return;
              const clone=el.cloneNode(true);
              clone.querySelectorAll("[contenteditable]").forEach(ed=>{ed.removeAttribute("contenteditable");ed.style.border="none";ed.style.background="transparent";ed.style.padding="0";});
              clone.querySelectorAll("[data-edit-label]").forEach(lb=>lb.remove());
              clone.style.border="none";clone.style.borderRadius="0";clone.style.boxShadow="none";
              const clientName=(d.client.name||"Cliente").replace(/\s+/g,"_").replace(/[^\w\-]/g,"");
              // clone entra inteiro (outerHTML) para preservar o padding interno que o cabeçalho timbrado usa
              const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}body{margin:0;background:#fff}p{text-align:justify}</style></head><body>${clone.outerHTML}</body></html>`;
              const iframe=document.createElement("iframe");
              iframe.style.cssText="position:fixed;left:-9999px;top:0;width:820px;height:auto;border:none;visibility:hidden";
              document.body.appendChild(iframe);
              const idoc=iframe.contentDocument||iframe.contentWindow.document;
              idoc.open();idoc.write(html);idoc.close();
              await new Promise(r=>setTimeout(r,500));
              try{
                const {html2canvas,jsPDF}=await loadPdfLibs();
                const canvas=await html2canvas(idoc.body,{scale:2,useCORS:true,backgroundColor:"#ffffff",logging:false});
                const imgW=canvas.width,imgH=canvas.height;
                const pdfW=210,pdfH=297,pageW=pdfW-16;
                const pxPerMm=imgW/pageW;
                const capPx=(pdfH-16-8)*pxPerMm; // reserva 8mm para o rodapé
                // Pontos de quebra = limites dos blocos de 1º nível (títulos, parágrafos, boxes)
                const cw=idoc.body.firstElementChild;
                const bodyTop=idoc.body.getBoundingClientRect().top;
                const ratio=imgH/idoc.body.scrollHeight;
                const blocks=[...cw.children].map(b=>{const r=b.getBoundingClientRect();return{top:(r.top-bodyTop)*ratio,bottom:(r.bottom-bodyTop)*ratio,h:(r.bottom-r.top)*ratio}}).filter(b=>b.h>0);
                const headingPx=48*ratio; // blocos curtos (títulos de cláusula) não ficam órfãos no pé da página
                const pages=[];let start=0,i=0;
                while(i<blocks.length){
                  if(blocks[i].bottom-start>capPx&&blocks[i].h>capPx){ // bloco maior que a página: corte duro
                    let s=Math.max(start,blocks[i].top);
                    while(blocks[i].bottom-s>capPx){pages.push([s,s+capPx]);s+=capPx}
                    pages.push([s,blocks[i].bottom]);start=blocks[i].bottom;i++;continue;
                  }
                  let last=i;
                  while(last+1<blocks.length&&blocks[last+1].bottom-start<=capPx)last++;
                  if(last<blocks.length-1&&last>i&&blocks[last].h<headingPx)last--;
                  pages.push([start,Math.min(blocks[last].bottom+6*ratio,imgH)]);
                  start=last+1<blocks.length?blocks[last+1].top-6*ratio:imgH;
                  i=last+1;
                }
                const pdf=new jsPDF({orientation:"p",unit:"mm",format:"a4"});
                pages.forEach(([s,e],idx)=>{
                  if(idx>0)pdf.addPage();
                  const hh=Math.max(1,Math.round(e-s));
                  const c2=document.createElement("canvas");c2.width=imgW;c2.height=hh;
                  const ctx=c2.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,imgW,hh);
                  ctx.drawImage(canvas,0,Math.round(s),imgW,hh,0,0,imgW,hh);
                  pdf.addImage(c2.toDataURL("image/jpeg",0.92),"JPEG",8,8,pageW,hh/pxPerMm);
                  pdf.setFontSize(8);pdf.setTextColor(130);
                  pdf.text(`Contrato Vinil Vale — ${d.client.name||"Cliente"}`,8,pdfH-5);
                  pdf.text(`Página ${idx+1} de ${pages.length}`,pdfW-8,pdfH-5,{align:"right"});
                  if(idx<pages.length-1)pdf.text("Rubrica: ________________",pdfW/2,pdfH-5,{align:"center"});
                });
                const pdfBlob=pdf.output("blob");
                const isMobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
                if(share&&isMobile&&navigator.canShare){
                  try{
                    const file=new File([pdfBlob],`Contrato_VinilVale_${clientName}.pdf`,{type:"application/pdf"});
                    if(navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Contrato Vinil Vale"});document.body.removeChild(iframe);setFbMsg("✅ Contrato compartilhado!");setTimeout(()=>setFbMsg(""),4000);return}
                  }catch{}
                }
                const url=URL.createObjectURL(pdfBlob);
                const a=document.createElement("a");a.href=url;a.download=`Contrato_VinilVale_${clientName}.pdf`;a.style.display="none";
                document.body.appendChild(a);a.click();
                setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url)},1000);
                setFbMsg("📥 Contrato em PDF baixado!");setTimeout(()=>setFbMsg(""),4000);
              }catch(err){setFbMsg("❌ Erro ao gerar PDF");setTimeout(()=>setFbMsg(""),4000)}
              document.body.removeChild(iframe);
            };
            const dlContract=()=>contractPdf(false);
            const sendContractWA=()=>contractPdf(true);

            const cs={p:{fontSize:"14px",lineHeight:"1.9",textAlign:"justify",marginBottom:"12px",color:"#222"},h:{fontSize:"15px",fontWeight:"700",color:"#0a1f44",marginTop:"24px",marginBottom:"10px",display:"flex",alignItems:"center",gap:"8px",borderBottom:"2px solid #e2e8f0",paddingBottom:"6px"},li:{fontSize:"14px",lineHeight:"1.8",marginBottom:"6px",paddingLeft:"8px",color:"#222"},sep:{borderTop:"none",margin:"8px 0"},ed:{background:"#fffff0",border:"1px dashed #e8b100",borderRadius:"4px",padding:"2px 6px",outline:"none",fontSize:"14px"}};
            const pg=ce.pag||PAG_DEF;const pv=ceVal();

            return <>
              {/* SELETOR DE CLIENTE */}
              {clientes.length>1&&<div style={{marginBottom:"16px"}}>
                <div style={{fontSize:"10px",fontWeight:"700",color:gold,marginBottom:"8px",textTransform:"uppercase",letterSpacing:"1px",display:"flex",alignItems:"center",gap:"6px"}}><span style={{width:"18px",height:"2px",background:gold,display:"inline-block"}}></span>Selecionar Cliente<span style={{width:"18px",height:"2px",background:gold,display:"inline-block"}}></span></div>
                <div style={{display:"flex",gap:"8px",overflowX:"auto",paddingBottom:"6px"}}>
                  {clientes.map(c=>{
                    const stg=PIPE.find(p=>p.id===c.status)||PIPE[0];
                    const isSel=sel.id===c.id;
                    return <button key={c.id} onClick={()=>{setVC(c);setCeInit(null);setTimeout(()=>initCE(c),50)}} style={{flexShrink:0,padding:"10px 14px",borderRadius:"10px",border:isSel?`2px solid ${blue}`:`1.5px solid ${t.cardBorder}`,background:isSel?`linear-gradient(135deg,${blue}15,${blue}08)`:"transparent",cursor:"pointer",textAlign:"left",minWidth:"130px",transition:"all .2s",boxShadow:isSel?"0 2px 8px rgba(0,85,164,.15)":"none"}}>
                      <div style={{fontSize:"12px",fontWeight:"700",color:isSel?blue:t.text,whiteSpace:"nowrap"}}>{c.cN||"Sem nome"}</div>
                      <div style={{fontSize:"9px",color:stg.color,fontWeight:"600",marginTop:"3px",display:"flex",alignItems:"center",gap:"4px"}}>{stg.icon} {stg.label}</div>
                    </button>;
                  })}
                </div>
              </div>}

              {/* INFO DO CLIENTE SELECIONADO */}
              <div style={{background:`linear-gradient(135deg,${navy},${blue})`,borderRadius:"12px",padding:"16px 18px",marginBottom:"14px",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:"10px",boxShadow:"0 4px 15px rgba(0,85,164,.25)"}}>
                <div>
                  <div style={{fontSize:"15px",fontWeight:"800",color:"#fff",letterSpacing:".3px"}}>{d.client.name||"Cliente"}</div>
                  <div style={{fontSize:"10px",color:"rgba(255,255,255,.7)",marginTop:"3px",display:"flex",alignItems:"center",gap:"6px"}}>
                    {[d.client.city,d.client.phone,SVC.find(s=>s.id===d.svcType)?.label].filter(Boolean).join(" · ")}
                  </div>
                </div>
                <div style={{textAlign:"right",background:"rgba(255,255,255,.12)",borderRadius:"10px",padding:"8px 14px",backdropFilter:"blur(8px)"}}>
                  <div style={{fontSize:"20px",fontWeight:"800",color:gold}}>{ce.valor}</div>
                  <div style={{fontSize:"9px",color:"rgba(255,255,255,.6)",fontWeight:"600"}}>Valor do contrato</div>
                </div>
              </div>

              {/* EDITOR */}
              <div style={{background:t.sectionBg,borderRadius:"12px",padding:"16px",marginBottom:"14px",border:`1.5px solid ${t.cardBorder}`,boxShadow:"0 1px 4px rgba(0,0,0,.04)"}}>
                <div style={{fontSize:"12px",fontWeight:"700",color:navy,marginBottom:"14px",display:"flex",alignItems:"center",gap:"8px"}}><span style={{width:"3px",height:"16px",background:`linear-gradient(${blue},${navy})`,borderRadius:"2px",display:"inline-block"}}></span>Configurar Contrato</div>

                {/* Linha 1: Valor / Prazo / Data */}
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"8px",marginBottom:"10px"}}>
                  {[["VALOR TOTAL",ce.valor,"valor","fontWeight:700"],["PRAZO (DIAS)",ce.prazo,"prazo",""],["DATA DO CONTRATO",ce.data,"data",""]].map(([lb,val,key])=>(
                    <div key={key}>
                      <label style={{fontSize:"8px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"3px"}}>{lb}</label>
                      <input value={val} onChange={uce(key)} style={{width:"100%",padding:"6px 8px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"6px",fontSize:"11px",background:t.inputBg,color:t.text,outline:"none",fontWeight:key==="valor"?"700":"400"}}/>
                    </div>
                  ))}
                </div>

                {/* Linha 2: Obs / Garantias */}
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px",marginBottom:"12px"}}>
                  <div>
                    <label style={{fontSize:"8px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"3px"}}>OBS (POR CONTA DO CLIENTE)</label>
                    <input value={ce.obs} onChange={uce("obs")} style={{width:"100%",padding:"6px 8px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"6px",fontSize:"11px",background:t.inputBg,color:t.text,outline:"none"}}/>
                  </div>
                  <div>
                    <label style={{fontSize:"8px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"3px"}}>GARANTIAS (CLÁUSULA 3.1)</label>
                    <input value={ce.garantias} onChange={uce("garantias")} style={{width:"100%",padding:"6px 8px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"6px",fontSize:"11px",background:t.inputBg,color:t.text,outline:"none"}}/>
                  </div>
                </div>

                {/* Serviços */}
                <div>
                  <label style={{fontSize:"8px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"6px"}}>SERVIÇOS INCLUSOS ({ce.servicos.length})</label>
                  <div style={{display:"flex",flexDirection:"column",gap:"4px",marginBottom:"6px"}}>
                    {ce.servicos.map((s,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:"6px",background:t.inputBg,borderRadius:"6px",padding:"4px 8px",border:`1px solid ${t.cardBorder}`}}>
                      <span style={{fontSize:"10px",color:blue}}>•</span>
                      <input value={s} onChange={e=>{const n=[...ce.servicos];n[i]=e.target.value;setCE(p=>({...p,servicos:n}))}} style={{flex:1,border:"none",background:"transparent",fontSize:"11px",color:t.text,outline:"none"}}/>
                      <button onClick={()=>setCE(p=>({...p,servicos:p.servicos.filter((_,x)=>x!==i)}))} style={{background:"none",border:"none",color:"#ef4444",cursor:"pointer",fontSize:"12px",lineHeight:1,flexShrink:0}}>✕</button>
                    </div>)}
                  </div>
                  <div style={{display:"flex",gap:"6px"}}>
                    <input value={ce.novoServico} onChange={e=>setCE(p=>({...p,novoServico:e.target.value}))} onKeyDown={e=>{if(e.key==="Enter"&&ce.novoServico.trim()){setCE(p=>({...p,servicos:[...p.servicos,p.novoServico.trim()],novoServico:""}));e.preventDefault()}}} placeholder="+ Novo serviço (Enter para adicionar)..." style={{flex:1,padding:"6px 10px",border:`1.5px solid ${blue}40`,borderRadius:"6px",fontSize:"11px",background:t.inputBg,color:t.text,outline:"none"}}/>
                    <Btn onClick={()=>{if(ce.novoServico.trim()){setCE(p=>({...p,servicos:[...p.servicos,p.novoServico.trim()],novoServico:""}));}}} style={{fontSize:"10px",padding:"6px 12px",background:blue,color:"#fff",border:"none",flexShrink:0}}>Adicionar</Btn>
                  </div>
                </div>

                {/* Forma de pagamento — impressa na cláusula 5 do contrato */}
                <div style={{marginTop:"14px",paddingTop:"12px",borderTop:`1.5px dashed ${t.cardBorder}`}}>
                  <label style={{fontSize:"8px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"6px"}}>FORMA DE PAGAMENTO ACORDADA (IMPRESSA NO CONTRATO)</label>
                  <div style={{display:"flex",gap:"6px",flexWrap:"wrap",marginBottom:"8px"}}>
                    {[["parcelado","📋 Entrada + Término"],["pix","💚 Pix/Dinheiro"],["cartao","💳 Cartão"],["btc","₿ Bitcoin"]].filter(([id])=>formasPagamento(d.svcType).includes(id)||ce.pag?.forma===id).map(([id,lb])=>{
                      const on=(ce.pag?.forma||"parcelado")===id;
                      return <button key={id} onClick={()=>upag("forma",id)} style={{padding:"7px 12px",borderRadius:"8px",border:on?`2px solid ${blue}`:`1.5px solid ${t.cardBorder}`,background:on?blue+"15":"transparent",color:on?blue:t.textSec,fontSize:"10px",fontWeight:"700",cursor:"pointer"}}>{lb}</button>;
                    })}
                  </div>
                  {(()=>{const pg=ce.pag||PAG_DEF;const pv=ceVal();
                    const numIn=(lb,key,suf)=><div key={key}><label style={{fontSize:"8px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"3px"}}>{lb}</label><input type="number" min="0" value={pg[key]} onChange={e=>upag(key,e.target.value)} style={{width:"100%",padding:"6px 8px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"6px",fontSize:"11px",background:t.inputBg,color:t.text,outline:"none"}}/></div>;
                    const txtIn=(lb,key)=><div key={key}><label style={{fontSize:"8px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"3px"}}>{lb}</label><input value={pg[key]} onChange={e=>upag(key,e.target.value)} style={{width:"100%",padding:"6px 8px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"6px",fontSize:"11px",background:t.inputBg,color:t.text,outline:"none"}}/></div>;
                    if(pg.forma==="parcelado"){const eP=parseFloat(pg.entPct)||0,mP=parseFloat(pg.midPct)||0,bP=parseFloat(pg.balPct)||0;return <>
                      <div style={{display:"grid",gridTemplateColumns:"70px 1fr",gap:"8px",marginBottom:"8px"}}>{numIn("% ENTRADA","entPct")}{txtIn("ENTRADA DEVIDA...","entQuando")}</div>
                      {(d.svcType==="construcao"||mP>0)&&<div style={{display:"grid",gridTemplateColumns:"70px 1fr",gap:"8px",marginBottom:"8px"}}>{numIn("% PARCELA","midPct")}{txtIn("PARCELA DEVIDA...","midQuando")}</div>}
                      <div style={{display:"grid",gridTemplateColumns:"70px 1fr",gap:"8px",marginBottom:"8px"}}>{numIn("% SALDO","balPct")}{txtIn("SALDO DEVIDO...","balQuando")}</div>
                      <div style={{fontSize:"10px",fontWeight:"700",color:"#16a34a"}}>Entrada: {fmt(pv*eP/100)}{mP>0&&<> · Parcela: {fmt(pv*mP/100)}</>} · Saldo: {fmt(pv*bP/100)}{eP+mP+bP!==100&&<span style={{color:"#dc2626"}}> ⚠️ {eP+mP+bP}% (não soma 100%)</span>}</div>
                    </>;}
                    if(pg.forma==="pix")return <><div style={{display:"grid",gridTemplateColumns:"90px 1fr",gap:"8px",alignItems:"end",marginBottom:"8px"}}>{numIn("% DESCONTO","pixD")}<div style={{fontSize:"10px",fontWeight:"700",color:"#16a34a",paddingBottom:"7px"}}>Valor à vista: {fmt(pv*(1-(parseFloat(pg.pixD)||0)/100))}</div></div>{txtIn("PAGAMENTO DEVIDO...","pixQuando")}</>;
                    if(pg.forma==="cartao")return <><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px",marginBottom:"8px"}}>{numIn("PARCELAS SEM JUROS","noFee")}{numIn("PARCELAS COM JUROS","wFee")}</div>{txtIn("PAGAMENTO DEVIDO...","cartaoQuando")}</>;
                    return <div style={{display:"grid",gridTemplateColumns:"90px 1fr",gap:"8px",alignItems:"end"}}>{numIn("% DESCONTO","btcD")}<div style={{fontSize:"10px",fontWeight:"700",color:"#16a34a",paddingBottom:"7px"}}>Valor em BTC: {fmt(pv*(1-(parseFloat(pg.btcD)||0)/100))}</div></div>;
                  })()}
                </div>
              </div>

              {/* AÇÕES */}
              <div style={{display:"flex",gap:"10px",marginBottom:"10px"}}>
                <Btn onClick={saveContract} style={{flex:2,background:"linear-gradient(135deg,#16a34a,#15803d)",color:"#fff",border:"none",padding:"12px",fontSize:"12px",fontWeight:"700",borderRadius:"10px",boxShadow:"0 3px 10px rgba(22,163,74,.3)",letterSpacing:".3px"}}>💾 Salvar Contrato</Btn>
                <Btn onClick={resetContract} style={{flex:1,background:"transparent",border:`1.5px solid ${t.cardBorder}`,color:t.textSec,padding:"12px",fontSize:"11px",fontWeight:"600",borderRadius:"10px"}}>↺ Refazer do orçamento</Btn>
              </div>
              <div style={{display:"flex",gap:"10px",marginBottom:"16px"}}>
                <Btn onClick={dlContract} style={{flex:1,background:`linear-gradient(135deg,${navy},${blue})`,color:"#fff",border:"none",padding:"12px",fontSize:"12px",fontWeight:"700",borderRadius:"10px",display:"flex",alignItems:"center",justifyContent:"center",gap:"8px",boxShadow:"0 3px 10px rgba(0,85,164,.3)",letterSpacing:".3px"}}><DownloadIcon size={16} color="#fff"/>Baixar Contrato (PDF)</Btn>
                <Btn onClick={sendContractWA} style={{flex:1,background:"linear-gradient(135deg,#25d366,#128c7e)",color:"#fff",border:"none",padding:"12px",fontSize:"12px",fontWeight:"700",borderRadius:"10px",display:"flex",alignItems:"center",justifyContent:"center",gap:"8px",boxShadow:"0 3px 10px rgba(37,211,102,.3)",letterSpacing:".3px"}}><SendIcon size={16} color="#fff"/>Enviar Contrato (WhatsApp)</Btn>
              </div>

              {/* PREVIEW DO CONTRATO */}
              <div style={{fontSize:"10px",fontWeight:"600",color:t.textSec,textTransform:"uppercase",letterSpacing:"1px",marginBottom:"8px",display:"flex",alignItems:"center",gap:"6px"}}><span style={{fontSize:"14px"}}>👁️</span>Pré-visualização do Contrato</div>
              <div id="contract-doc" style={{background:"#fff",color:"#111",padding:"36px",borderRadius:"12px",border:`2px solid ${blue}20`,fontFamily:"'Segoe UI','Helvetica Neue',Arial,sans-serif",fontSize:"14px",lineHeight:"1.9",boxShadow:"0 4px 20px rgba(0,0,0,.08)"}}>

                {/* Cabeçalho timbrado — mesma identidade do PDF do orçamento */}
                <div style={{margin:"-36px -36px 24px",borderRadius:"10px 10px 0 0",overflow:"hidden"}}>
                  <div style={{background:`linear-gradient(135deg,${navy},${blue})`,padding:"20px 28px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div style={{display:"flex",flexDirection:"column",gap:"2px"}}>
                      <div style={{fontFamily:"'Arial Black','Arial Bold',Impact,sans-serif",fontSize:"30px",fontWeight:"900",fontStyle:"italic",letterSpacing:"-1px",lineHeight:1,background:"linear-gradient(180deg,#4fc3f7 0%,#0077cc 40%,#003d7a 100%)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text",filter:"drop-shadow(0 2px 4px rgba(0,0,0,.4))"}}>VINILVALE</div>
                      <div style={{fontSize:"8px",color:"rgba(255,255,255,.75)",letterSpacing:"2px",textTransform:"uppercase",fontStyle:"italic",marginTop:"2px"}}>Revestimento e Capas para Piscinas</div>
                    </div>
                    {(ce.propNum||d.propNum)&&<div style={{background:"rgba(255,255,255,.12)",border:"1px solid rgba(255,255,255,.2)",borderRadius:"8px",padding:"6px 14px",textAlign:"right"}}><div style={{fontSize:"6.5px",textTransform:"uppercase",letterSpacing:"1px",color:"rgba(255,255,255,.6)"}}>Proposta</div><div style={{fontSize:"18px",fontWeight:"800",color:"#fff"}}>{ce.propNum||d.propNum}</div></div>}
                  </div>
                  <div style={{background:gold,padding:"5px 28px",display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:"3px",fontSize:"8.5px",color:navy,fontWeight:"600"}}><span>CNPJ: {CO.cnpj}</span><span>IE: {CO.ie}</span><span>{CO.ph1} / {CO.ph2}</span><span>{CO.email}</span></div>
                  <div style={{textAlign:"center",fontSize:"10.5px",color:"#666",padding:"8px 28px 0"}}>{CO.addr}</div>
                </div>

                <div style={{textAlign:"center",margin:"24px 0"}}>
                  <div style={{fontSize:"20px",fontWeight:"800",color:navy,letterSpacing:"1.5px"}}>CONTRATO DE PRESTAÇÃO DE SERVIÇOS</div>
                  <div style={{width:"80px",height:"3px",background:`linear-gradient(90deg,${blue},${gold})`,margin:"8px auto",borderRadius:"2px"}}></div>
                </div>

                <div style={{background:`linear-gradient(135deg,#f0f7ff,#f8fafc)`,borderRadius:"10px",padding:"18px",marginBottom:"16px",border:"1px solid #c5d9f0",borderLeft:`4px solid ${navy}`}}>
                  <div style={{fontSize:"13px",fontWeight:"700",color:navy,marginBottom:"10px",display:"flex",alignItems:"center",gap:"6px"}}>🏢 CONTRATADA</div>
                  <div style={{fontSize:"14px",lineHeight:"1.8"}}>
                    <b>Vinil Vale Revestimentos e Capas para Piscinas Ltda.</b><br/>
                    Endereço: {CO.addr}<br/>
                    CNPJ: {CO.cnpj}<br/>
                    Inscrição Estadual: {CO.ie}<br/>
                    Telefone: {CO.ph1} / {CO.ph2}<br/>
                    E-mail: {CO.email}
                  </div>
                </div>

                <div style={{background:`linear-gradient(135deg,#fffbeb,#f8fafc)`,borderRadius:"10px",padding:"18px",marginBottom:"20px",border:"1px solid #e8d5a0",borderLeft:`4px solid ${gold}`}}>
                  <div style={{fontSize:"13px",fontWeight:"700",color:"#92400e",marginBottom:"10px",display:"flex",alignItems:"center",gap:"6px"}}>👤 CONTRATANTE</div>
                  <div style={{fontSize:"14px",lineHeight:"1.8"}}>
                    <b>{d.client.name||"_______________________________"}</b><br/>
                    Endereço: {d.client.address||"_______________________________"} – {d.client.city||"_______________"}<br/>
                    RG: {d.client.rg||"_______________"}<br/>
                    CPF/CNPJ: {d.client.cpf||"_______________"}<br/>
                    Fone: {d.client.phone||"_______________"}<br/>
                    E-mail: {d.client.email||"_______________"}
                  </div>
                </div>

                <div style={cs.sep}/>

                <div style={cs.h}>1. SERVIÇOS CONTRATADOS</div>
                <p style={cs.p}>A CONTRATADA compromete-se a realizar os seguintes serviços de <b>{ce.tipoServico||SVC.find(s=>s.id===d.svcType)?.label||""}</b> no endereço: {d.client.address||"___"} – {d.client.city||"___"}</p>

                <div style={{background:"linear-gradient(135deg,#f0f7ff,#edf5ff)",borderRadius:"10px",padding:"16px",marginBottom:"14px",border:"1px solid #b8d4f0",borderLeft:`4px solid ${blue}`}}>
                  <div style={{fontSize:"12px",fontWeight:"700",color:navy,marginBottom:"8px",display:"flex",alignItems:"center",gap:"6px"}}>🏊 ESPECIFICAÇÕES DA PISCINA</div>
                  <div style={{fontSize:"13px",lineHeight:"1.8"}}>
                    Dimensões: <b>{ce.piscina||((d.pool?.length||0)+"x"+(d.pool?.width||0)+"x"+(d.pool?.depth||0)+"m")}</b><br/>
                    {ce.spa?<>SPA Externo: <b>{ce.spa}</b><br/></>:null}
                    Revestimento: <b>{ce.vinil||"ACQUALINER"}</b><br/>
                    {(ce.estampa||d.stamp)?<>Estampa: <b>{ce.estampa||d.stamp}</b><br/></>:null}
                    Proposta nº: <b>{ce.propNum||d.propNum||""}</b>
                  </div>
                </div>

                <p style={{...cs.p,fontWeight:"600"}}>Itens e Serviços Inclusos:</p>
                <div style={{paddingLeft:"20px",marginBottom:"14px"}}>{ce.servicos.map((s,i)=><div key={i} style={cs.li}>• {s}</div>)}</div>
                <p style={cs.p}><b>Obs:</b> Ficando fora desse orçamento: {ce.obs}.</p>

                <div style={cs.sep}/>

                <div style={cs.h}>2. CONDIÇÕES DO LOCAL</div>
                <p style={cs.p}>2.1. O CONTRATANTE declara que a estrutura da piscina e o sistema de drenagem do local encontram-se em condições adequadas para a execução dos serviços, responsabilizando-se por vícios ocultos não detectáveis na vistoria da CONTRATADA, tais como infiltrações, lençol freático elevado ou falhas estruturais pré-existentes.</p>
                <p style={cs.p}>2.2. A vistoria e a medição realizadas pela CONTRATADA limitam-se às condições aparentes do local. Problemas ocultos identificados durante a execução serão tratados conforme a cláusula 8 (Serviços Adicionais).</p>

                <div style={cs.sep}/>

                <div style={cs.h}>3. GARANTIA E ASSISTÊNCIA TÉCNICA</div>
                <p style={cs.p}><b>3.1. Da Garantia:</b> {ce.garantias?<>A CONTRATADA oferece garantia de <b>{ce.garantias}</b>, conforme termos do fabricante.</>:ce.vinil&&ce.vinil.includes("0,8")?<>A CONTRATADA oferece garantia de <b>3 anos</b> para confecção das Soldas, e <b>4 anos</b> na espessura 0.8mm, conforme termos do fabricante.</>:<>A CONTRATADA oferece garantia de <b>3 anos</b> para confecção das Soldas e <b>3 anos</b> para o vinil, conforme termos do fabricante.</>}</p>
                <p style={cs.p}><b>3.2. Da Assistência Técnica:</b> Em caso de chamado para assistência, a CONTRATADA terá o prazo de até 10 (dez) dias úteis para realizar a vistoria técnica no local. A garantia cobre exclusivamente defeitos de fabricação do vinil e defeitos de instalação executada pela própria CONTRATADA. Caso a vistoria identifique que o problema decorre de fatores externos (infiltração, mau uso, intervenção de terceiros, desequilíbrio químico, etc.), será apresentado orçamento à parte para o reparo.</p>
                <p style={cs.p}><b>3.3. Exclusões da Garantia:</b> A garantia não cobre:</p>
                <div style={{paddingLeft:"20px",marginBottom:"14px"}}>
                  <div style={cs.li}>• Levantamento de manta ou bolsão causado por infiltração de água externa (lençol freático ou falta de drenagem adequada).</div>
                  <div style={cs.li}>• Rugas ou manchas causadas por desequilíbrio químico da água (pH fora do padrão ou excesso de cloro).</div>
                  <div style={cs.li}>• Danos causados pelo esvaziamento da piscina sem supervisão da CONTRATADA.</div>
                  <div style={cs.li}>• Intervenções ou reparos realizados por terceiros não autorizados, o que acarretará a extinção automática da cobertura.</div>
                </div>

                <div style={cs.sep}/>

                <div style={cs.h}>4. OBRIGAÇÕES DO CONTRATANTE</div>
                <div style={{paddingLeft:"20px",marginBottom:"14px"}}>
                  <div style={cs.li}>4.1. Realizar o pagamento dos serviços conforme cláusula "5 – Pagamento";</div>
                  <div style={cs.li}>4.2. Garantir o acesso livre ao local durante o período acordado;</div>
                  <div style={cs.li}>4.3. Cumprir integralmente as recomendações técnicas para conservação do produto;</div>
                  <div style={cs.li}>4.4. Enviar o contrato assinado com testemunhas para: <b>{CO.email}</b></div>
                </div>

                <div style={cs.sep}/>

                <div style={cs.h}>5. PAGAMENTO</div>
                <p style={cs.p}>5.1. O valor total acordado é de <b style={{fontSize:"17px",color:navy,background:"#f0f7ff",padding:"2px 8px",borderRadius:"4px"}}>{ce.valor}</b>.{(ce.propNum||d.propNum)?<> A Proposta Comercial nº <b>{ce.propNum||d.propNum}</b> é parte integrante deste contrato para todos os fins.</>:null}</p>
                {pg.forma==="pix"&&<p style={cs.p}>5.2. O pagamento será realizado <b>à vista, via Pix ou dinheiro</b>, no valor de <b>{fmt(pv*(1-(parseFloat(pg.pixD)||0)/100))}</b> (já aplicado o desconto de {pg.pixD}% sobre o valor total), devido {pg.pixQuando||"no ato da assinatura deste contrato"}.</p>}
                {pg.forma==="cartao"&&<p style={cs.p}>5.2. O pagamento será realizado por meio de <b>cartão de crédito</b>, em até <b>{pg.noFee}x sem juros</b> ou em até <b>{pg.wFee}x com juros da operadora</b>, devendo ser efetuado <b>{pg.cartaoQuando||"no ato da assinatura deste contrato"}</b>.</p>}
                {pg.forma==="parcelado"&&<p style={cs.p}>5.2. O pagamento será realizado da seguinte forma: <b>entrada de {fmt(pv*(parseFloat(pg.entPct)||0)/100)}</b> ({pg.entPct}% do valor total), devida {pg.entQuando}; {(parseFloat(pg.midPct)||0)>0&&<><b>parcela de {fmt(pv*(parseFloat(pg.midPct)||0)/100)}</b> ({pg.midPct}% do valor total), devida {pg.midQuando}; </>}e <b>saldo de {fmt(pv*(parseFloat(pg.balPct)||0)/100)}</b> ({pg.balPct}% do valor total), devido {pg.balQuando}.</p>}
                {pg.forma==="btc"&&<p style={cs.p}>5.2. O pagamento será realizado em <b>Bitcoin (BTC)</b>, no valor equivalente a <b>{fmt(pv*(1-(parseFloat(pg.btcD)||0)/100))}</b> (já aplicado o desconto de {pg.btcD}% sobre o valor total), convertido pela cotação da data do pagamento, devido no ato da assinatura deste contrato.</p>}

                <div style={cs.sep}/>

                <div style={cs.h}>6. INADIMPLÊNCIA</div>
                <p style={cs.p}>6.1. O atraso em qualquer pagamento sujeitará o CONTRATANTE a multa moratória de <b>2% (dois por cento)</b> sobre o valor em atraso, acrescida de juros de mora de <b>1% (um por cento) ao mês</b> e correção monetária pelo IPCA.</p>
                <p style={cs.p}>6.2. Havendo atraso superior a 5 (cinco) dias úteis, a CONTRATADA poderá suspender a execução dos serviços até a regularização, prorrogando-se automaticamente os prazos da cláusula 7 pelo período correspondente à suspensão.</p>

                <div style={cs.sep}/>

                <div style={cs.h}>7. PRAZO DE EXECUÇÃO</div>
                <p style={cs.p}>7.1. Os serviços de alvenaria e preparação serão executados em até <b>{ce.prazo} dias úteis</b>, contados do pagamento da entrada e da liberação do local pelo CONTRATANTE.</p>
                <p style={cs.p}>7.2. A instalação do revestimento em vinil será realizada em até <b>10 (dez) dias úteis</b> contados da medição detalhada da piscina.</p>
                <p style={cs.p}>7.3. Caso ocorram atrasos decorrentes de fatores climáticos, dificuldades técnicas não previstas ou situações excepcionais, haverá negociação imediata de novo prazo entre as partes.</p>

                <div style={cs.sep}/>

                <div style={cs.h}>8. SERVIÇOS ADICIONAIS</div>
                <p style={cs.p}>8.1. Serviços não previstos neste contrato, inclusive reparos decorrentes de condições ocultas do local (cláusula 2), serão objeto de orçamento adicional por escrito, a ser aprovado pelo CONTRATANTE antes da execução.</p>
                <p style={cs.p}>8.2. A aprovação de serviços adicionais poderá implicar ajuste proporcional do prazo de execução.</p>

                <div style={cs.sep}/>

                <div style={cs.h}>9. RESCISÃO E DESISTÊNCIA</div>
                <p style={cs.p}>9.1. Nos termos do art. 49 do Código de Defesa do Consumidor, sendo este contrato firmado fora do estabelecimento comercial, o CONTRATANTE poderá desistir no prazo de <b>7 (sete) dias corridos</b> contados da assinatura, com devolução integral dos valores pagos, desde que não iniciada a execução dos serviços nem a produção do revestimento sob medida.</p>
                <p style={cs.p}>9.2. Havendo desistência após o início da execução ou da produção do vinil sob medida, serão devidos à CONTRATADA os valores correspondentes aos serviços já executados e aos materiais já adquiridos ou produzidos, além da multa prevista na cláusula 11.</p>
                <p style={cs.p}>9.3. Qualquer das partes poderá rescindir este contrato em caso de descumprimento de obrigação pela outra parte, mediante notificação por escrito.</p>

                <div style={cs.sep}/>

                <div style={cs.h}>10. CONFIDENCIALIDADE</div>
                <p style={cs.p}>10.1. A CONTRATADA compromete-se a manter sigilo absoluto de todas as informações e documentos aos quais tiver acesso durante a execução do contrato.</p>

                <div style={cs.sep}/>

                <div style={cs.h}>11. PENALIDADES</div>
                <p style={cs.p}>11.1. O descumprimento das obrigações contratuais sujeitará a parte infratora ao pagamento de multa equivalente a <b>10% do valor total do contrato</b>, acrescidos de juros e correção monetária aplicáveis, sem prejuízo dos encargos moratórios da cláusula 6.</p>

                <div style={cs.sep}/>

                <div style={cs.h}>12. DISPOSIÇÕES GERAIS</div>
                <p style={cs.p}>12.1. Este documento, em conjunto com a Proposta Comercial que o integra, representa o acordo integral entre as partes, revogando quaisquer acordos prévios verbais ou escritos.</p>
                <p style={cs.p}>12.2. Qualquer alteração deverá ser formalizada por escrito e assinada pelas partes.</p>
                <p style={cs.p}>12.3. Este contrato é regido pelas leis brasileiras, sendo eleito o Foro da Comarca de <b>Registro-SP</b> para dirimir quaisquer controvérsias, ressalvado o direito do consumidor de optar pelo foro de seu domicílio.</p>

                {/* Data fora da área editável — reflete o campo DATA DO CONTRATO do editor */}
                <div style={{textAlign:"center",margin:"20px 0 0"}}>
                  <div style={{width:"60px",height:"3px",background:`linear-gradient(90deg,${blue},${gold})`,margin:"0 auto 12px",borderRadius:"2px"}}></div>
                  <div style={{fontSize:"15px",fontWeight:"600",color:"#333"}}>{ce.data}</div>
                </div>

                <div data-edit-label="1" style={{fontSize:"9px",color:blue,fontWeight:"700",textAlign:"center",margin:"14px 0 6px",textTransform:"uppercase",letterSpacing:".5px"}}>✏️ Área 100% editável — clique em qualquer parte abaixo para alterar</div>

                <div
                  key={`bottom-${sel.id}-${ceRev}-${ce.bottomHtml?1:0}`}
                  contentEditable
                  suppressContentEditableWarning
                  ref={el=>{if(el&&!el.dataset.init){el.innerHTML=ce.bottomHtml||`<div style="margin-top:24px"><div style="border-top:2px solid ${navy};width:55%;margin:0 auto;text-align:center;padding-top:10px"><div style="font-size:14px;font-weight:700;color:${navy}">Vinil Vale Revestimentos e Capas para Piscinas Ltda.</div><div style="font-size:12px;color:#666">CNPJ: ${CO.cnpj}</div></div></div><div style="margin-top:40px"><div style="border-top:2px solid ${navy};width:55%;margin:0 auto;text-align:center;padding-top:10px"><div style="font-size:14px;font-weight:700;color:${navy}">${escHtml(d.client.name)||"________________________"}</div><div style="font-size:12px;color:#666">CPF: ${escHtml(d.client.cpf)||"________________________"}</div></div></div><div style="margin-top:36px"><div style="font-size:14px;font-weight:700;margin-bottom:24px">TESTEMUNHAS:</div><div style="display:flex;justify-content:space-between"><div style="border-top:2px solid #333;width:42%;text-align:center;padding-top:8px;font-size:12px">Nome: _________________<br/>CPF: _________________</div><div style="border-top:2px solid #333;width:42%;text-align:center;padding-top:8px;font-size:12px">Nome: _________________<br/>CPF: _________________</div></div></div>`;el.dataset.init="1";}}}
                  style={{outline:"none",border:`2px dashed ${blue}40`,borderRadius:"10px",padding:"16px",background:"#fafcff",cursor:"text",minHeight:"100px"}}
                />
              </div>
            </>;
          })() }
        </Card>}


      {/* MODAL REVISÃO DE BAIXA NO ESTOQUE */}
      {stkReview&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.55)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",padding:"16px"}}>
        <div style={{background:t.card,borderRadius:"14px",padding:"20px",width:"100%",maxWidth:"500px",maxHeight:"85vh",overflowY:"auto",boxShadow:"0 20px 60px rgba(0,0,0,.3)"}}>
          <div style={{fontSize:"15px",fontWeight:"800",color:t.text,marginBottom:"4px"}}>📦 Revisão de Baixa no Estoque</div>
          <div style={{fontSize:"11px",color:t.textSec,marginBottom:"16px"}}>Cliente: <b>{stkReview.clientName}</b> — revise e ajuste as quantidades antes de confirmar</div>

          {stkReview.items.length>0&&<>
            <div style={{fontSize:"11px",fontWeight:"700",color:"#16a34a",marginBottom:"8px"}}>✅ Itens vinculados ({stkReview.items.length})</div>
            {stkReview.items.map((s,idx)=><div key={idx} style={{display:"grid",gridTemplateColumns:"24px 1fr 70px",gap:"8px",alignItems:"center",padding:"6px 8px",borderRadius:"8px",background:s.selected?t.sectionBg:"transparent",marginBottom:"4px",border:`1px solid ${s.selected?t.cardBorder:"transparent"}`}}>
              <input type="checkbox" checked={s.selected} onChange={e=>{const ni=[...stkReview.items];ni[idx]={...ni[idx],selected:e.target.checked};setStkReview(p=>({...p,items:ni}))}} style={{cursor:"pointer"}}/>
              <div>
                <div style={{fontSize:"11px",fontWeight:"600",color:t.text}}>{s.name}</div>
                {s._vinilM2
                  ?<div style={{fontSize:"9px"}}><span style={{color:"#16a34a",fontWeight:"600"}}>{s._obs}</span></div>
                  :<div style={{fontSize:"9px",color:t.textMuted}}>{s._obs||"unidade(s)"}</div>
                }
              </div>
              <input type="number" min="0" value={s.editQty} onChange={e=>{const ni=[...stkReview.items];ni[idx]={...ni[idx],editQty:e.target.value};setStkReview(p=>({...p,items:ni}))}} style={{padding:"4px 6px",borderRadius:"6px",border:`1.5px solid ${t.cardBorder}`,background:t.inputBg,color:t.text,fontSize:"11px",fontWeight:"700",textAlign:"center",width:"100%"}}/>
            </div>)}
          </>}

          {stkReview.unmatched.length>0&&<>
            <div style={{fontSize:"11px",fontWeight:"700",color:"#dc2626",marginBottom:"8px",marginTop:"12px"}}>⚠️ Não vinculados ({stkReview.unmatched.length})</div>
            {stkReview.unmatched.map((u,idx)=><div key={idx} style={{padding:"6px 8px",borderRadius:"8px",background:"#fef2f2",border:"1px solid #fecaca",marginBottom:"4px"}}>
              <div style={{fontSize:"11px",fontWeight:"600",color:"#991b1b"}}>{u.name}</div>
              <div style={{fontSize:"9px",color:"#dc2626"}}>{u.reason}</div>
            </div>)}
          </>}

          <div style={{display:"flex",gap:"8px",marginTop:"16px"}}>
            <Btn onClick={()=>setStkReview(null)} style={{flex:1,background:"transparent",border:`1.5px solid ${t.cardBorder}`,color:t.textSec}}>Cancelar</Btn>
            <Btn onClick={()=>{
              const toRemove=stkReview.items.filter(s=>s.selected&&parseFloat(s.editQty)>0).map(s=>({...s,qty:parseFloat(s.editQty)}));
              if(toRemove.length===0){setFbMsg("Nenhum item selecionado");setTimeout(()=>setFbMsg(""),2000);return}
              removeStock(toRemove,stkReview.clientName,"auto");
              setFbMsg("Estoque atualizado! "+toRemove.length+" itens");
              setTimeout(()=>setFbMsg(""),3000);
              setStkReview(null);
            }} style={{flex:2,background:"#16a34a",color:"#fff",border:"none",fontWeight:"700"}}>Confirmar Baixa</Btn>
          </div>
        </div>
      </div>}

      {/* MODAL REGISTRO MANUAL */}
      {showManualOrc&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.6)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",padding:"16px"}}>
        <div style={{background:t.card,borderRadius:"14px",padding:"20px",width:"100%",maxWidth:"420px",boxShadow:"0 20px 60px rgba(0,0,0,.3)"}}>
          <div style={{fontSize:"15px",fontWeight:"800",color:t.text,marginBottom:"4px"}}>📋 Registrar Orçamento Manualmente</div>
          <div style={{fontSize:"11px",color:t.textSec,marginBottom:"16px"}}>Para orçamentos feitos fora do sistema (papel, PDF, etc.)</div>
          <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"}}>
              <div>
                <label style={{fontSize:"9px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"3px"}}>NOME DO CLIENTE *</label>
                <input value={manualForm.nome} onChange={e=>setManualForm(p=>({...p,nome:e.target.value}))} placeholder="Nome completo" style={{width:"100%",padding:"7px 10px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"7px",fontSize:"12px",background:t.inputBg,color:t.text,outline:"none"}}/>
              </div>
              <div>
                <label style={{fontSize:"9px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"3px"}}>CIDADE</label>
                <input value={manualForm.cidade} onChange={e=>setManualForm(p=>({...p,cidade:e.target.value}))} placeholder="Cidade" style={{width:"100%",padding:"7px 10px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"7px",fontSize:"12px",background:t.inputBg,color:t.text,outline:"none"}}/>
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"}}>
              <div>
                <label style={{fontSize:"9px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"3px"}}>TELEFONE</label>
                <input value={manualForm.tel} onChange={e=>setManualForm(p=>({...p,tel:e.target.value}))} placeholder="(xx) xxxxx-xxxx" style={{width:"100%",padding:"7px 10px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"7px",fontSize:"12px",background:t.inputBg,color:t.text,outline:"none"}}/>
              </div>
              <div>
                <label style={{fontSize:"9px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"3px"}}>TIPO DE SERVIÇO</label>
                <select value={manualForm.tipo} onChange={e=>setManualForm(p=>({...p,tipo:e.target.value}))} style={{width:"100%",padding:"7px 10px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"7px",fontSize:"12px",background:t.inputBg,color:t.text,outline:"none"}}>
                  {SVC.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
                </select>
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"8px"}}>
              <div>
                <label style={{fontSize:"9px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"3px"}}>TAMANHO (m²)</label>
                <input value={manualForm.ps} onChange={e=>setManualForm(p=>({...p,ps:e.target.value}))} placeholder="Ex: 36" type="number" style={{width:"100%",padding:"7px 10px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"7px",fontSize:"12px",background:t.inputBg,color:t.text,outline:"none"}}/>
              </div>
              <div>
                <label style={{fontSize:"9px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"3px"}}>VALOR TOTAL *</label>
                <input value={manualForm.valor} onChange={e=>setManualForm(p=>({...p,valor:e.target.value}))} placeholder="Ex: 12500" type="number" style={{width:"100%",padding:"7px 10px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"7px",fontSize:"12px",background:t.inputBg,color:t.text,outline:"none"}}/>
              </div>
              <div>
                <label style={{fontSize:"9px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"3px"}}>DATA</label>
                <input value={manualForm.data} onChange={e=>setManualForm(p=>({...p,data:e.target.value}))} placeholder="dd/mm/aaaa" style={{width:"100%",padding:"7px 10px",border:`1.5px solid ${t.cardBorder}`,borderRadius:"7px",fontSize:"12px",background:t.inputBg,color:t.text,outline:"none"}}/>
              </div>
            </div>
            <div>
              <label style={{fontSize:"9px",fontWeight:"700",color:t.textSec,display:"block",marginBottom:"6px"}}>STATUS INICIAL</label>
              <div style={{display:"flex",gap:"6px"}}>
                {[["lead","📋 Lead"],["negociacao","💬 Negociação"],["fechou","✅ Fechado"]].map(([k,lb])=>(
                  <button key={k} onClick={()=>setManualForm(p=>({...p,status:k}))} style={{flex:1,padding:"7px",borderRadius:"7px",border:`1.5px solid ${manualForm.status===k?blue:t.cardBorder}`,background:manualForm.status===k?blue:"transparent",color:manualForm.status===k?"#fff":t.text,fontSize:"10px",fontWeight:"700",cursor:"pointer"}}>{lb}</button>
                ))}
              </div>
            </div>
          </div>
          <div style={{display:"flex",gap:"8px",marginTop:"18px"}}>
            <Btn onClick={()=>{setShowManualOrc(false);setManualForm({nome:"",cidade:"",tel:"",tipo:"vinil",ps:"",valor:"",data:new Date().toLocaleDateString("pt-BR"),status:"lead"})}} style={{flex:1,background:"transparent",border:`1.5px solid ${t.cardBorder}`,color:t.textSec}}>Cancelar</Btn>
            <Btn onClick={()=>{
              if(!manualForm.nome.trim()){setFbMsg("Informe o nome do cliente");setTimeout(()=>setFbMsg(""),2000);return;}
              if(!manualForm.valor){setFbMsg("Informe o valor");setTimeout(()=>setFbMsg(""),2000);return;}
              const id=Date.now();
              const item={
                id,cN:manualForm.nome.trim(),cC:manualForm.cidade.trim(),
                ps:manualForm.ps||"0",tot:String(parseMoney(manualForm.valor)),date:manualForm.data,
                type:manualForm.tipo,status:manualForm.status,manual:true,
                closedDate:manualForm.status==="fechou"?manualForm.data:undefined,
                data:{client:{name:manualForm.nome.trim(),city:manualForm.cidade.trim(),phone:manualForm.tel.trim(),address:"",cpf:"",rg:"",email:""},pool:{length:0,width:0,depth:0},items:[],svcType:manualForm.tipo,propNum:""},
              };
              const nh=[item,...hist];
              setHist(nh);saveLS(nh);saveFS(item);
              setShowManualOrc(false);
              setManualForm({nome:"",cidade:"",tel:"",tipo:"vinil",ps:"",valor:"",data:new Date().toLocaleDateString("pt-BR"),status:"lead"});
              setFbMsg("Orçamento registrado!");setTimeout(()=>setFbMsg(""),2500);
            }} style={{flex:2,background:blue,color:"#fff",border:"none",fontWeight:"700"}}>Registrar Orçamento</Btn>
          </div>
        </div>
      </div>}

      </div>{/* end vv-content */}
      </div>{/* end vv-main */}

      {/* TAXÍMETRO — total sempre à vista durante o orçamento */}
      {EDITOR_TABS.includes(tab)&&<div className="vv-taxi">
        <div style={{display:"flex",flexDirection:"column",gap:"1px",minWidth:0}}>
          <span className="vv-display" style={{fontSize:"8.5px",letterSpacing:"1.8px",textTransform:"uppercase",opacity:.55}}>Área vinil</span>
          <span className="vv-mono" style={{fontSize:"13px",fontWeight:"600",whiteSpace:"nowrap"}}>{ar?.tot||0} m²</span>
        </div>
        <div style={{flex:1,display:"flex",flexDirection:"column",gap:"1px",alignItems:"flex-end",minWidth:0}}>
          <span className="vv-display" style={{fontSize:"8.5px",letterSpacing:"1.8px",textTransform:"uppercase",opacity:.55}}>Total do orçamento</span>
          <span className="vv-mono" style={{fontSize:"19px",fontWeight:"600",color:gold,whiteSpace:"nowrap"}}>{fmt(total||0)}</span>
        </div>
        <button onClick={save} style={{background:agua,color:"#fff",border:"none",borderRadius:"6px",padding:"11px 18px",fontSize:"12.5px",fontWeight:"700",fontFamily:"inherit",cursor:"pointer",display:"flex",alignItems:"center",gap:"6px",flexShrink:0}}><Save size={14}/> Salvar</button>
      </div>}

      {/* NAVEGAÇÃO INFERIOR (celular) */}
      <div className="vv-bottomnav">
        <button className={EDITOR_TABS.includes(tab)?"active":""} onClick={()=>setTab("cliente")}><Ruler size={19}/>Orçamento</button>
        <button className={tab==="historico"?"active":""} onClick={()=>setTab("historico")}><FolderOpen size={19}/>Salvos</button>
        <button className={tab==="crm"?"active":""} onClick={()=>setTab("crm")}><TrendingUp size={19}/>Pipeline</button>
        <button className={tab==="whatsapp"?"active":""} onClick={()=>setTab("whatsapp")}><MessageCircle size={19}/>WhatsApp</button>
        <button onClick={()=>setSidebarOpen(true)}><Menu size={19}/>Mais</button>
      </div>

      {rescueModal&&<RescueModal q={rescueModal.q} t={t} daysSince={rescueModal.days} onClose={()=>setRescueModal(null)} addInteracao={addInteracao} setLeadTag={setLeadTag} crmTags={crmTags}/>}
      {lostReasonModal&&<LostReasonModal q={lostReasonModal.q} t={t} daysSince={lostReasonModal.days} sugestaoAutomatica={lostReasonModal.auto} onClose={()=>setLostReasonModal(null)} onConfirm={(motivo)=>{salvarMotivoPerda(lostReasonModal.q,motivo);setLostReasonModal(null)}}/>}
    </div>
  );
}
