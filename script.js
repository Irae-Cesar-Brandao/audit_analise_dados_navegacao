/* SCRIPT JS  AUDITORIA-ANÁLISE E ESTATÍSTICA DE DADOS DE NAVEGAÇÃO */
/* Desenvolvedor · Iraê César Brandão   -  Data desenvolvimento: 01-Dez-2026 */


/*
 * LWI DataScope — JavaScript comentado
 * Código comentado a partir do arquivo fornecido.
 * Campos, ids, nomes de propriedades, categorias, funções, cálculos e mensagens
 * originais foram preservados. Os comentários apenas explicam cada bloco.
 *
 * Para usar separado do HTML, salve este arquivo como script.js e inclua:
 * <script src="script.js"></script>
 * imediatamente antes de </body>.
 */

// Chave usada para identificar os dados desta aplicação no armazenamento local.
const KEY='lwi_auditoria_navegacao_v1';

// Categorias e percentuais iniciais sugeridos pelo sistema.
const initialCategories=[
{name:'Negócios, mercado e inovação',pct:5},
{name:'Notícias recompartilhadas',pct:14},
{name:'Pessoais, viagens e lazer',pct:35},
{name:'Notícias falsas',pct:6},
{name:'Enquetes e pegadinhas',pct:4},
{name:'Conteúdos sobre IA',pct:25},
{name:'Outros, debates e não classificados',pct:11}
];

// Estado central: metadados da auditoria, categorias e registros cadastrados.
let state={meta:{},categories:structuredClone(initialCategories),records:[]};

// Atalho para localizar elementos HTML pelo id.
const $=id=>document.getElementById(id);

// Escapa caracteres especiais para exibir com segurança textos inseridos pelo usuário.
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

// Formata números conforme o padrão brasileiro.
function fmt(n){if(!Number.isFinite(Number(n)))return '—';return new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(Number(n));}

// Converte bytes em unidades legíveis: B, KB, MB, GB ou TB.
function bytes(n){n=Number(n)||0;if(n<1000)return fmt(n)+' B';const u=['KB','MB','GB','TB'];let i=-1;do{n/=1000;i++;}while(n>=1000&&i<u.length-1);return fmt(n)+' '+u[i];}

// Salva todo o estado atual no LocalStorage do navegador.
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){alert('Não foi possível salvar no navegador. Verifique o espaço disponível ou as configurações de privacidade.');}}

// Recupera os dados salvos e valida a estrutura básica do estado.
function load(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&typeof x==='object')state={meta:x.meta||{},categories:Array.isArray(x.categories)?x.categories:structuredClone(initialCategories),records:Array.isArray(x.records)?x.records:[]};}catch(e){}}

// Alterna as abas da interface e atualiza o painel quando ele é aberto.
function showTab(id){document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('nav button').forEach((b,i)=>b.className=['','secondary','secondary','secondary'][['cadastro','dados','painel','ajuda'].indexOf(id)]);if(id==='painel')renderStats();window.scrollTo({top:0,behavior:'smooth'});}

// Lê e salva todos os campos de identificação da auditoria.
function saveMeta(){state.meta={plataforma:$('plataforma').value,responsavel:$('responsavel').value,data:$('dataAuditoria').value,periodo:$('periodo').value,inicio:$('inicio').value,fim:$('fim').value,totalBytes:$('totalBytes').value,qtdArquivos:$('qtdArquivos').value,qtdPastas:$('qtdPastas').value,metodo:$('metodo').value};save();renderAll();alert('Identificação salva neste navegador.');}

// Preenche os campos de identificação com os dados previamente salvos.
function loadMeta(){const m=state.meta||{};({plataforma:'plataforma',responsavel:'responsavel',data:'dataAuditoria',periodo:'periodo',inicio:'inicio',fim:'fim',totalBytes:'totalBytes',qtdArquivos:'qtdArquivos',qtdPastas:'qtdPastas',metodo:'metodo'});for(const [k,id] of Object.entries({plataforma:'plataforma',responsavel:'responsavel',data:'dataAuditoria',periodo:'periodo',inicio:'inicio',fim:'fim',totalBytes:'totalBytes',qtdArquivos:'qtdArquivos',qtdPastas:'qtdPastas',metodo:'metodo'}))$(id).value=m[k]??'';renderAll();}

// Valida e adiciona um registro com data, categoria, quantidade, bytes, tipo e observações.
function addRecord(){const cat=$('rCategoria').value;if(!cat){alert('Cadastre ao menos uma categoria.');return;}const bytesVal=$('rBytes').value;state.records.push({id:Date.now()+'_'+Math.random().toString(16).slice(2),data:$('rData').value,categoria:cat,quantidade:$('rQtd').value===''?null:Number($('rQtd').value),bytes:bytesVal===''?null:Number(bytesVal),tipo:$('rTipo').value,observacoes:$('rObs').value});save();clearRecordForm();renderAll();}

// Limpa os campos do formulário de inclusão de registros.
function clearRecordForm(){['rData','rQtd','rBytes','rTipo','rObs'].forEach(id=>$(id).value='');}

// Exclui somente o registro correspondente ao identificador recebido.
function deleteRecord(id){state.records=state.records.filter(r=>r.id!==id);save();renderAll();}

// Solicita confirmação e apaga todos os registros de coleta.
function clearRecords(){if(confirm('Excluir todos os registros de coleta?')){state.records=[];save();renderAll();}}

// Valida e adiciona uma categoria personalizada, evitando nomes duplicados.
function addCategory(){const name=$('novaCategoria').value.trim(),pct=Number($('novoPct').value);if(!name){alert('Informe o nome da categoria.');return;}if(!Number.isFinite(pct)||pct<0||pct>100){alert('Informe percentual entre 0 e 100.');return;}if(state.categories.some(c=>c.name.toLowerCase()===name.toLowerCase())){alert('Essa categoria já existe.');return;}state.categories.push({name,pct});$('novaCategoria').value='';$('novoPct').value='';save();renderAll();}

// Atualiza o percentual de uma categoria, mantendo-o entre 0 e 100.
function updatePct(i,v){state.categories[i].pct=Math.max(0,Math.min(100,Number(v)||0));save();renderAll(false);}

// Remove uma categoria e alerta se existirem registros associados a ela.
function removeCategory(i){const name=state.categories[i].name;if(state.records.some(r=>r.categoria===name)&&!confirm('Há registros nesta categoria. Remover a categoria também deixará esses registros sem correspondência. Continuar?'))return;state.categories.splice(i,1);save();renderAll();}

// Restaura as categorias iniciais sem apagar os registros existentes.
function resetCategories(){if(confirm('Restaurar as categorias iniciais? Os registros serão mantidos.')){state.categories=structuredClone(initialCategories);save();renderAll();}}

// Calcula quantidade de itens, bytes medidos e estimativas proporcionais por categoria.
function getStats(){return state.categories.map(c=>{const rs=state.records.filter(r=>r.categoria===c.name);return {...c,count:rs.reduce((a,r)=>a+(Number(r.quantidade)||0),0),measured:rs.reduce((a,r)=>a+(r.bytes==null?0:Number(r.bytes)||0),0),estimated:(Number(state.meta.totalBytes)||0)*c.pct/100};});}

// Atualiza a tabela de categorias e as opções do seletor de categoria.
function renderCategories(){$('catBody').innerHTML=state.categories.map((c,i)=>`<tr><td>${esc(c.name)}</td><td class="num"><input aria-label="Percentual de ${esc(c.name)}" type="number" min="0" max="100" step=".01" value="${c.pct}" onchange="updatePct(${i},this.value)" style="max-width:120px;text-align:right"></td><td><button class="danger no-print" onclick="removeCategory(${i})">Excluir</button></td></tr>`).join('');$('rCategoria').innerHTML=state.categories.map(c=>`<option value="${esc(c.name)}">${esc(c.name)}</option>`).join('');}

// Atualiza a tabela de registros e a indicação de lista vazia.
function renderRecords(){$('recordsBody').innerHTML=state.records.map(r=>`<tr><td>${esc(r.data||'—')}</td><td>${esc(r.categoria)}</td><td>${esc(r.tipo)}</td><td class="num">${r.quantidade==null?'—':fmt(r.quantidade)}</td><td class="num">${r.bytes==null?'—':fmt(r.bytes)}</td><td>${esc(r.observacoes)}</td><td class="no-print"><button class="danger" onclick="deleteRecord('${esc(r.id)}')">Excluir</button></td></tr>`).join('');$('emptyRecords').style.display=state.records.length?'none':'block';}

// Atualiza os indicadores resumidos da auditoria.
function renderSummary(){const m=state.meta,total=Number(m.totalBytes)||0;$('kTotal').textContent=bytes(total);$('kFiles').textContent=m.qtdArquivos?fmt(m.qtdArquivos):'—';$('kFolders').textContent=m.qtdPastas?fmt(m.qtdPastas):'—';$('kRecords').textContent=state.records.length;}

// Calcula e exibe estatísticas gerais, tabela por categoria, alertas e gráficos.
function renderStats(){const stats=getStats(),pct=stats.reduce((a,s)=>a+s.pct,0),meas=state.records.reduce((a,r)=>a+(Number(r.bytes)||0),0),items=state.records.reduce((a,r)=>a+(Number(r.quantidade)||0),0),total=Number(state.meta.totalBytes)||0;
$('pTotal').textContent=bytes(total);$('pMeasured').textContent=bytes(meas);$('pPct').textContent=fmt(pct)+'%';$('pCount').textContent=fmt(items);
$('statsBody').innerHTML=stats.map(s=>`<tr><td>${esc(s.name)}</td><td class="num">${fmt(s.count)}</td><td class="num">${bytes(s.measured)}</td><td class="num">${fmt(s.pct)}%</td><td class="num">${bytes(s.estimated)}</td></tr>`).join('');
$('pctWarning').textContent=Math.abs(pct-100)<.005?'Percentuais totalizam 100%.':pct<100?`Atenção: faltam ${fmt(100-pct)} pontos percentuais para 100%; essa parcela não foi distribuída.`:`Atenção: os percentuais excedem 100% em ${fmt(pct-100)} pontos. Revise para evitar estimativa acima do volume total.`;
$('interpretation').innerHTML=`<p>O volume total informado é <b>${bytes(total)}</b> (${fmt(total)} bytes). A soma dos bytes medidos nos registros é <b>${bytes(meas)}</b>. ${meas?'Esse total corresponde apenas aos registros em que foi digitada uma medição.':'Ainda não há bytes medidos individualmente nos registros.'}</p><p>A soma dos percentuais configurados é <b>${fmt(pct)}%</b>. As estimativas por categoria são cálculos proporcionais e não representam medição direta. ${items?`Foram informados ${fmt(items)} itens nos registros.`:'Não há quantidade de itens informada.'}</p>`;
drawPie(stats);drawBars(stats);}

// Desenha o gráfico de setores no Canvas usando os percentuais das categorias.
function drawPie(stats){const c=$('pieChart'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);const total=stats.reduce((a,s)=>a+s.pct,0);if(!total){ctx.fillText('Cadastre percentuais para visualizar.',20,30);return;}let start=-Math.PI/2;const colors=['#1769aa','#18a6bd','#54a36b','#e6a23c','#9a75c7','#d46b8c','#78909c','#3b82a0'];stats.forEach((s,i)=>{const a=s.pct/total*Math.PI*2;ctx.beginPath();ctx.moveTo(155,155);ctx.arc(155,155,112,start,start+a);ctx.closePath();ctx.fillStyle=colors[i%colors.length];ctx.fill();start+=a;});ctx.font='14px Segoe UI';stats.forEach((s,i)=>{const y=25+i*30;ctx.fillStyle=colors[i%colors.length];ctx.fillRect(300,y-11,13,13);ctx.fillStyle='#18324b';ctx.fillText(s.name.length>29?s.name.slice(0,27)+'…':s.name,321,y);ctx.fillText(fmt(s.pct)+'%',540,y);});}

// Desenha barras comparativas com as estimativas em bytes.
function drawBars(stats){const c=$('barChart'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);const max=Math.max(1,...stats.map(s=>s.estimated));const left=225,top=22,w=330,row=38;stats.forEach((s,i)=>{const y=top+i*row;ctx.fillStyle='#36556d';ctx.font='12px Segoe UI';ctx.fillText(s.name.length>27?s.name.slice(0,25)+'…':s.name,8,y+14);ctx.fillStyle='#e6f0f8';ctx.fillRect(left,y,w,19);ctx.fillStyle='#1787ad';ctx.fillRect(left,y,w*s.estimated/max,19);ctx.fillStyle='#18324b';ctx.fillText(bytes(s.estimated),left+Math.min(w*s.estimated/max+5,w-75),y+14);});}

// Atualiza os componentes da interface; as estatísticas podem ser atualizadas opcionalmente.
function renderAll(stats=true){renderCategories();renderRecords();renderSummary();if(stats)renderStats();}

// Organiza os metadados em linhas para uso nas exportações.
function metaRows(){const m=state.meta;return [['Plataforma',m.plataforma||'Não informada'],['Responsável',m.responsavel||'Não informado'],['Data da auditoria',m.data||'Não informada'],['Período',m.periodo||'Não informado'],['Início',m.inicio||'Não informado'],['Fim',m.fim||'Não informado'],['Volume total (bytes)',m.totalBytes||'0'],['Arquivos',m.qtdArquivos||'Não informado'],['Pastas',m.qtdPastas||'Não informado'],['Método/observações',m.metodo||'Não informado']];}

// Monta o relatório textual com identificação, estatísticas, metodologia e ressalvas.
function reportText(){const st=getStats(),pct=st.reduce((a,s)=>a+s.pct,0),m=state.meta;return `RELATÓRIO DE ANÁLISE DE NAVEGAÇÃO
LWI INFORMÁTICA

IDENTIFICAÇÃO
${metaRows().map(x=>x[0]+': '+x[1]).join('\n')}

ESTATÍSTICAS POR CATEGORIA
Categoria | Itens | Bytes medidos | Percentual | Estimativa em bytes
${st.map(s=>`${s.name} | ${s.count} | ${s.measured} | ${s.pct}% | ${Math.round(s.estimated)}`).join('\n')}

Soma dos percentuais: ${fmt(pct)}%
Registros: ${state.records.length}
Soma de bytes medidos: ${state.records.reduce((a,r)=>a+(Number(r.bytes)||0),0)}

METODOLOGIA E RESSALVAS
As estimativas são calculadas pela aplicação dos percentuais informados ao volume total. Não equivalem a medições individualizadas. Os bytes medidos são a soma dos valores inseridos manualmente nos registros e devem ser interpretados separadamente.

LIMITAÇÕES E RESPONSABILIDADE
Ferramenta experimental e educativa. Os resultados dependem da qualidade dos dados e dos critérios de coleta e classificação. Podem não representar integralmente a realidade da navegação, o tráfego ou o armazenamento. Análises conclusivas exigem investigação técnica aprofundada e validação. O desenvolvedor não se responsabiliza pelo uso indevido, interpretações, conclusões, decisões ou sanções decorrentes da utilização. A responsabilidade pelas deduções e pelo uso dos resultados é de cada usuário, que deve respeitar a legislação e os direitos de terceiros. Sem finalidade comercial.

Desenvolvedor: Iraê César Brandão - LWI Informática
`;}

// Cria e inicia o download de um arquivo gerado pelo navegador.
function download(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}

// Exporta o relatório em formato TXT.
function exportTXT(){download(new Blob([reportText()],{type:'text/plain;charset=utf-8'}),'relatorio_auditoria.txt');}

// Exporta um documento HTML que pode ser aberto pelo Microsoft Word.
function exportWord(){const html=`<!doctype html><html><head><meta charset="utf-8"></head><body><h1>Relatório de Análise de Navegação</h1><h2>LWI Informática</h2><pre style="font-family:Arial;white-space:pre-wrap">${esc(reportText())}</pre></body></html>`;download(new Blob(['\ufeff',html],{type:'application/msword'}),'relatorio_auditoria.doc');}

// Exporta uma cópia integral do estado da auditoria em JSON.
function exportJSON(){download(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),'backup_auditoria.json');}

// Prepara valores para CSV, protegendo aspas e delimitadores.
function csvEscape(v){return '"'+String(v??'').replace(/"/g,'""')+'"';}

// Exporta planilhas Excel com abas de auditoria, registros, categorias e estatísticas; usa CSV como alternativa.
async function exportXLSX(){const st=getStats(),meta=metaRows(),records=[['Data','Categoria','Tipo','Quantidade','Bytes','Observações'],...state.records.map(r=>[r.data,r.categoria,r.tipo,r.quantidade,r.bytes,r.observacoes])],cats=[['Categoria','Percentual'],...state.categories.map(c=>[c.name,c.pct])],stats=[['Categoria','Quantidade de itens','Bytes medidos','Percentual','Estimativa (bytes)'],...st.map(s=>[s.name,s.count,s.measured,s.pct,Math.round(s.estimated)])];
if(window.XLSX){const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Campo','Valor'],...meta]),'Auditoria');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(records),'Registros');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(cats),'Categorias');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(stats),'Estatisticas');XLSX.writeFile(wb,'analise_auditoria.xlsx');}
else{const csv=[['Campo','Valor'],...meta].map(r=>r.map(csvEscape).join(';')).join('\r\n')+'\r\n\r\n'+records.map(r=>r.map(csvEscape).join(';')).join('\r\n')+'\r\n\r\n'+stats.map(r=>r.map(csvEscape).join(';')).join('\r\n');download(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}),'analise_auditoria.csv');alert('A biblioteca Excel não foi carregada. Foi exportado um CSV que pode ser aberto no Excel.');}}

// Importa backup JSON ou registros CSV e incorpora os dados à auditoria.
function importFile(input){const f=input.files[0];if(!f)return;const reader=new FileReader();reader.onload=()=>{try{if(f.name.toLowerCase().endsWith('.json')){const x=JSON.parse(reader.result);if(!x||!Array.isArray(x.records)||!Array.isArray(x.categories))throw Error('Formato JSON não reconhecido');state={meta:x.meta||{},categories:x.categories,records:x.records};save();loadMeta();renderAll();alert('Backup importado.');}else{const lines=String(reader.result).replace(/^\ufeff/,'').split(/\r?\n/).filter(Boolean);const parse=line=>{let out=[],cur='',q=false;for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'&&line[i+1]==='"'&&q){cur+='"';i++;}else if(ch==='"')q=!q;else if((ch===','||ch===';')&&!q){out.push(cur);cur='';}else cur+=ch;}out.push(cur);return out;};const head=parse(lines.shift()).map(x=>x.trim().toLowerCase());const ix=k=>head.indexOf(k);const added=lines.map(line=>{const a=parse(line);return{id:Date.now()+'_'+Math.random(),data:a[ix('data')]||'',categoria:a[ix('categoria')]||'Outros importados',tipo:a[ix('tipo')]||'',quantidade:a[ix('quantidade')]===''||ix('quantidade')<0?null:Number(a[ix('quantidade')]),bytes:a[ix('bytes')]===''||ix('bytes')<0?null:Number(a[ix('bytes')]),observacoes:a[ix('observacoes')]||''};});added.forEach(r=>{if(!state.categories.some(c=>c.name===r.categoria))state.categories.push({name:r.categoria,pct:0});});state.records.push(...added);save();renderAll();alert(`${added.length} registros importados.`);}}catch(e){alert('Não foi possível importar o arquivo: '+e.message);}input.value='';};reader.readAsText(f,'utf-8');}

// Apaga identificação, categorias personalizadas e registros após confirmação.
function clearAll(){if(confirm('ATENÇÃO: apagar identificação, categorias personalizadas e todos os registros desta auditoria neste navegador?')){state={meta:{},categories:structuredClone(initialCategories),records:[]};save();loadMeta();renderAll();alert('Auditoria local limpa.');}}

// Inicialização: recupera dados, preenche datas padrão e atualiza a interface.
load();loadMeta();$('dataAuditoria').value ||= new Date().toISOString().slice(0,10);$('rData').value=new Date().toISOString().slice(0,10);renderAll();

// Fim do código. Recomenda-se exportar backups JSON periodicamente.


/*==========================================
 TRAVAR A CÓPIA CONTEÚDO COM REF. AUTOR 
      bY: IRAÊ CÉSAR BRANDÃO - 05-2026
 ==========================================*/

//---------- BLOQUEAR CLIQUE DIREITO ----------
document.addEventListener('contextmenu', function(e) {
    e.preventDefault(); // Bloqueia o menu do botão direito
    alert("Copiar conteúdo não é permitido sem referência ao autor '© 2026 Iraê César Brandão - https://luckway.com.br' .");
});

// ---------- BLOQUEAR CTRL+C E CTRL+X ----------
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && (e.key === 'c' || e.key === 'x')) {
        e.preventDefault(); // Bloqueia copiar e recortar
        alert("Copiar/Recortar desativado. Cite o autor! '© 2026 Iraê César Brandão - https://luckway.com.br'");
    }
});
