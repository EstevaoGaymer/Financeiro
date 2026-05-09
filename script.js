const nomesMeses = [
  "Janeiro", "Fevereiro", "Março", "Abril", 
  "Maio", "Junho", "Julho", "Agosto", 
  "Setembro", "Outubro", "Novembro", "Dezembro"
];

const nomesMesesCurto = [
  "Jan", "Fev", "Mar", "Abr", 
  "Mai", "Jun", "Jul", "Ago", 
  "Set", "Out", "Nov", "Dez"
];

let mesAtivo = new Date().getMonth();

// Sistema de 3 temas: 'light', 'dark', 'fantasy'
let currentTheme = localStorage.getItem('FinancasApp_Theme') || 'light';

// Recuperação Segura do Banco de Dados Local
let camadaAvulsos = JSON.parse(localStorage.getItem('FinancasApp_Avulsos')) || {}; 
let camadaGlobais = JSON.parse(localStorage.getItem('FinancasApp_Globais')) || [];
let camadaPagamentos = JSON.parse(localStorage.getItem('FinancasApp_StatusPago')) || {};
let camadaMetas = JSON.parse(localStorage.getItem('FinancasApp_Metas')) || [];
let camadaFreelance = JSON.parse(localStorage.getItem('FinancasApp_Freelance')) || [];

// Variáveis Globais de Gráficos e 3D
let chartRosca = null;
let chartLinha = null;
let scene3D, camera3D, renderer3D, artifactGroup3D, animationFrameId3D;

// Dicionário de Inteligência Artificial para Categorização Automática
const regrasAI = {
  'Lazer': [
    'ifood', 'pizza', 'lanche', 'hamburguer', 
    'cinema', 'netflix', 'spotify', 'jogo', 
    'steam', 'mcdonalds', 'bk'
  ],
  'Hardware': [
    'monitor', 'placa', 'pc', 'mouse', 
    'teclado', 'memoria', 'nvme', 'cooler', 
    'processador', 'gabinete'
  ],
  'Mobilidade': [
    'uber', '99', 'onibus', 'carona', 
    'gasolina', 'passagem', 'viagem'
  ],
  'Essencial': [
    'mercado', 'aluguel', 'luz', 'agua', 
    'internet', 'farmacia', 'cemig', 'copasa', 'alares'
  ]
};

// =========================================================================
// NOVO CONTROLE INFALÍVEL DO MENU HAMBÚRGUER MOBILE
// =========================================================================

function abrirMenuMobile() {
  const sidebar = document.getElementById('sidebar-menu');
  const overlay = document.getElementById('mobile-overlay');
  
  if (sidebar && overlay) {
    sidebar.classList.add('open');
    overlay.classList.add('active');
    // Trava a rolagem do fundo (body)
    document.body.classList.add('menu-open');
  }
}

function fecharMenuMobile() {
  const sidebar = document.getElementById('sidebar-menu');
  const overlay = document.getElementById('mobile-overlay');
  
  if (sidebar && overlay) {
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
    // Libera a rolagem do fundo
    document.body.classList.remove('menu-open');
  }
}

// =========================================================================
// INTEGRAÇÃO THREE.JS (ARTEFATO 3D DE ALTA FANTASIA)
// =========================================================================

function initThreeJS() {
  const container = document.getElementById('magic-3d-container');
  
  if (!container) {
    return;
  }
  
  if (renderer3D) {
    container.innerHTML = '';
    cancelAnimationFrame(animationFrameId3D);
  }

  scene3D = new THREE.Scene();
  
  camera3D = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera3D.position.z = 5.5;

  renderer3D = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer3D.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer3D.domElement);

  artifactGroup3D = new THREE.Group();

  const geometryRingOuter = new THREE.TorusGeometry(1.5, 0.02, 16, 100);
  const geometryRingInner = new THREE.TorusGeometry(1.1, 0.04, 16, 100);
  const geometryCrystal = new THREE.OctahedronGeometry(0.6, 0); 

  let corArtefato = 0xd1788e; 
  if (currentTheme === 'dark') {
    corArtefato = 0xb829ea; 
  }
  if (currentTheme === 'fantasy') {
    corArtefato = 0xd4af37; 
  }

  const materialWire = new THREE.MeshBasicMaterial({ color: corArtefato, wireframe: true });
  const materialSolid = new THREE.MeshBasicMaterial({ color: corArtefato, wireframe: false, transparent: true, opacity: 0.85 });

  const ring1 = new THREE.Mesh(geometryRingOuter, materialWire);
  const ring2 = new THREE.Mesh(geometryRingInner, materialWire);
  const crystal = new THREE.Mesh(geometryCrystal, materialSolid);

  ring1.rotation.x = Math.PI / 2;
  ring2.rotation.y = Math.PI / 3;

  artifactGroup3D.add(ring1);
  artifactGroup3D.add(ring2);
  artifactGroup3D.add(crystal);
  
  scene3D.add(artifactGroup3D);

  function animate() {
    animationFrameId3D = requestAnimationFrame(animate);
    
    artifactGroup3D.rotation.x += 0.003;
    artifactGroup3D.rotation.y += 0.005;
    crystal.rotation.y -= 0.015;
    ring2.rotation.z += 0.01;
    
    renderer3D.render(scene3D, camera3D);
  }
  
  animate();

  window.addEventListener('resize', () => {
    if (container && camera3D && renderer3D) {
      camera3D.aspect = container.clientWidth / container.clientHeight;
      camera3D.updateProjectionMatrix();
      renderer3D.setSize(container.clientWidth, container.clientHeight);
    }
  });
}

// =========================================================================
// FUNÇÕES I.A. E CONTROLES DO BOTÃO FLUTUANTE (FAB)
// =========================================================================

function autoCategorizarAIPorInput(inputId, selectId) {
  const val = document.getElementById(inputId).value.toLowerCase();
  const sel = document.getElementById(selectId);
  
  for (const [cat, palavras] of Object.entries(regrasAI)) {
    if (palavras.some(p => val.includes(p))) {
      if (sel.value !== cat) {
        sel.value = cat;
        sel.classList.remove('auto-cat-flash');
        void sel.offsetWidth; 
        sel.classList.add('auto-cat-flash');
      }
      return;
    }
  }
}

function abrirModalAdd() {
  document.getElementById('modal-quick-add').classList.add('active');
  // Trava o fundo também para o modal
  document.body.classList.add('menu-open'); 
  
  const selectMesModal = document.getElementById('modal-mes');
  selectMesModal.innerHTML = '';
  
  nomesMeses.forEach((m, i) => {
    const opt = document.createElement('option'); 
    opt.value = i; 
    opt.innerText = m;
    
    if (i === mesAtivo) {
      opt.selected = true;
    }
    
    selectMesModal.appendChild(opt);
  });
  
  document.getElementById('modal-desc').focus();
}

function fecharModalAdd(e) {
  if (e && e.target.id !== 'modal-quick-add') {
    return;
  }
  
  document.getElementById('modal-quick-add').classList.remove('active');
  document.body.classList.remove('menu-open');
  
  document.getElementById('modal-desc').value = ''; 
  document.getElementById('modal-val').value = '';
}

function salvarModalAdd() {
  const m = parseInt(document.getElementById('modal-mes').value);
  const desc = document.getElementById('modal-desc').value.trim(); 
  const val = parseFloat(document.getElementById('modal-val').value); 
  const tipo = document.getElementById('modal-tipo').value; 
  const cat = document.getElementById('modal-cat').value; 
  
  if (!desc || isNaN(val) || val <= 0) {
    return alert("Preencha a descrição e o valor corretamente.");
  }
  
  if (!camadaAvulsos[m]) {
    camadaAvulsos[m] = []; 
  }
  
  camadaAvulsos[m].push({ 
    id: Date.now(), 
    descricao: desc, 
    valor: val, 
    tipo: tipo, 
    categoria: cat 
  }); 
  
  salvarBancoDados(); 
  fecharModalAdd(); 
  
  if (navigator.vibrate) {
    navigator.vibrate(50);
  }
  
  if (document.getElementById('view-mes').classList.contains('active')) {
    renderizarInterfaceMensal();
  }
  if (document.getElementById('view-dashboard').classList.contains('active')) {
    renderizarDashboard();
  }
  if (document.getElementById('view-analytics').classList.contains('active')) {
    renderizarAnalytics();
  }
}

// =========================================================================
// MOTOR GRÁFICO DE PARTÍCULAS E GESTÃO DE TEMAS MÚLTIPLOS
// =========================================================================

function renderizarParticulasDeFundo() {
  const container = document.getElementById('bg-effects-container'); 
  container.innerHTML = ''; 
  
  const qtd = 15; 
  const elementosClaros = ['🌸', '💖', '✨', '🤍', '🫧']; 
  const elementosEscuros = ['🔮', '🌌', '💜', '🦇', '✨'];
  const elementosFantasia = ['🌟', '📜', '⚔️', '🪄', '🪙'];
  
  for (let i = 0; i < qtd; i++) {
    const p = document.createElement('div'); 
    p.className = 'bg-particle';
    
    if (currentTheme === 'dark') {
      p.innerText = elementosEscuros[Math.floor(Math.random() * elementosEscuros.length)];
    } else if (currentTheme === 'fantasy') {
      p.innerText = elementosFantasia[Math.floor(Math.random() * elementosFantasia.length)];
    } else {
      p.innerText = elementosClaros[Math.floor(Math.random() * elementosClaros.length)];
    }
    
    p.style.left = Math.random() * 100 + 'vw'; 
    p.style.fontSize = (Math.random() * 2 + 1) + 'rem'; 
    p.style.animationDuration = (Math.random() * 15 + 10) + 's'; 
    p.style.animationDelay = (Math.random() * 10) + 's';
    
    if (currentTheme === 'dark') {
      p.style.filter = 'drop-shadow(0 0 10px rgba(138,43,226,0.8))';
    } else if (currentTheme === 'fantasy') {
      p.style.filter = 'drop-shadow(0 0 10px rgba(212,175,55,0.8))';
    } else {
      p.style.filter = 'drop-shadow(0 0 10px rgba(255,182,193,0.8))';
    }
    
    container.appendChild(p);
  }
}

function aplicarTema() {
  document.body.classList.remove('dark-mode', 'fantasy-mode');
  const btnTheme = document.getElementById('btn-theme');
  const metaColor = document.getElementById('meta-theme-color');

  if (currentTheme === 'dark') { 
    document.body.classList.add('dark-mode'); 
    btnTheme.innerHTML = "🪄 Ativar Modo Fantasia"; 
    metaColor.setAttribute('content', '#0a0015'); 
  } else if (currentTheme === 'fantasy') {
    document.body.classList.add('fantasy-mode'); 
    btnTheme.innerHTML = "☀️ Ativar Modo Claro"; 
    metaColor.setAttribute('content', '#1a110b'); 
  } else { 
    btnTheme.innerHTML = "🌙 Ativar Modo Escuro"; 
    metaColor.setAttribute('content', '#fff0f5'); 
  }
  
  renderizarParticulasDeFundo();
  initThreeJS(); 
  
  if (chartRosca) {
    renderizarAnalytics(); 
  }
  if (chartLinha) {
    renderizarDashboard();
  }
}

function toggleTheme() { 
  if (currentTheme === 'light') {
    currentTheme = 'dark';
  } else if (currentTheme === 'dark') {
    currentTheme = 'fantasy';
  } else {
    currentTheme = 'light';
  }
  
  localStorage.setItem('FinancasApp_Theme', currentTheme); 
  aplicarTema(); 
}

function dispararEfeitoFofo(evento) {
  if (navigator.vibrate) {
    navigator.vibrate([30, 50, 30]); 
  }
  
  const quantidade = 10; 
  const emojisEscuros = ['✨', '💎', '💸', '🔮', '💜']; 
  const emojisClaros = ['💖', '🌸', '💸', '✨', '🎀'];
  const emojisFantasia = ['🪙', '🪄', '💰', '🌟', '📜'];
  
  for (let i = 0; i < quantidade; i++) {
    const el = document.createElement('div'); 
    el.className = 'click-particle';
    
    if (currentTheme === 'dark') {
      el.innerText = emojisEscuros[Math.floor(Math.random() * emojisEscuros.length)];
    } else if (currentTheme === 'fantasy') {
      el.innerText = emojisFantasia[Math.floor(Math.random() * emojisFantasia.length)];
    } else {
      el.innerText = emojisClaros[Math.floor(Math.random() * emojisClaros.length)];
    }
    
    el.style.left = (evento.clientX - 20) + 'px'; 
    el.style.top = (evento.clientY - 20) + 'px';
    
    const angulo = Math.random() * Math.PI * 2; 
    const dist = 50 + Math.random() * 100;
    
    el.style.setProperty('--tx', Math.cos(angulo) * dist + 'px'); 
    el.style.setProperty('--ty', Math.sin(angulo) * dist - 60 + 'px');
    
    document.body.appendChild(el); 
    
    setTimeout(() => { 
      el.remove(); 
    }, 1000);
  }
}

// =========================================================================
// LOGIN E NAVEGAÇÃO
// =========================================================================

function realizarLogin() {
  if (document.getElementById('password-input').value === 'evilyn') {
    document.getElementById('login-wrapper').style.display = 'none'; 
    document.getElementById('app-screen').style.display = 'block';
    document.getElementById('main-fab').style.display = 'flex'; 
    
    aplicarTema(); 
    iniciarSistema();
    abrirView('dashboard'); 
  } else { 
    document.getElementById('login-error').style.opacity = '1'; 
  }
}

function sair() { 
  document.getElementById('app-screen').style.display = 'none'; 
  document.getElementById('main-fab').style.display = 'none'; 
  document.getElementById('login-wrapper').style.display = 'flex'; 
  document.getElementById('password-input').value = ''; 
  fecharMenuMobile();
}

function salvarBancoDados() {
  localStorage.setItem('FinancasApp_Avulsos', JSON.stringify(camadaAvulsos)); 
  localStorage.setItem('FinancasApp_Globais', JSON.stringify(camadaGlobais));
  localStorage.setItem('FinancasApp_StatusPago', JSON.stringify(camadaPagamentos)); 
  localStorage.setItem('FinancasApp_Metas', JSON.stringify(camadaMetas));
  localStorage.setItem('FinancasApp_Freelance', JSON.stringify(camadaFreelance));
}

function formatarDinheiro(v) { 
  return parseFloat(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); 
}

function iniciarSistema() {
  const list = document.getElementById('months-list'); 
  const selectMes = document.getElementById('g-mes');
  
  list.innerHTML = ''; 
  selectMes.innerHTML = '';
  
  nomesMeses.forEach((mes, idx) => {
    const btn = document.createElement('button'); 
    btn.className = 'nav-btn'; 
    btn.id = `btn-mes-${idx}`; 
    btn.innerHTML = `📅 ${mes}`;
    
    btn.onclick = () => { 
      mesAtivo = idx; 
      renderizarInterfaceMensal(); 
    }; 
    
    list.appendChild(btn);
    
    const opt = document.createElement('option'); 
    opt.value = idx; 
    opt.innerText = mes;
    
    if (idx === mesAtivo) {
      opt.selected = true; 
    }
    
    selectMes.appendChild(opt);
  });
}

function abrirView(visao) {
  // Fecha o menu mobile automaticamente ao escolher uma opção e rola para o topo
  fecharMenuMobile();
  window.scrollTo({ top: 0, behavior: 'smooth' });

  document.querySelectorAll('.content-view').forEach(v => {
    v.classList.remove('active');
  });
  
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.remove('active');
  });
  
  document.getElementById('view-' + visao).classList.add('active');
  
  if (visao === 'mes') {
    document.getElementById(`btn-mes-${mesAtivo}`).classList.add('active'); 
  } else { 
    const btnRef = document.getElementById(`btn-${visao}`); 
    if (btnRef) {
      btnRef.classList.add('active'); 
    }
  }
  
  if (visao === 'contas') {
    renderizarCentralContas();
  }
  if (visao === 'metas') {
    renderizarMetas();
  }
  if (visao === 'freelance') {
    renderizarFreelance();
  }
  if (visao === 'analytics') {
    renderizarAnalytics();
  }
  if (visao === 'dashboard') {
    renderizarDashboard();
    setTimeout(() => initThreeJS(), 100); 
  }
}

// =========================================================================
// MOTOR DE CÁLCULO DE PATRIMÔNIO (ROLLOVER) E DASHBOARD
// =========================================================================

function calcularSaldoAteMesAnterior(mesAlvo) {
  let acumulado = 0;
  
  for (let m = 0; m < mesAlvo; m++) {
    (camadaAvulsos[m] || []).forEach(item => { 
      const chave = `avulso-${item.id}`; 
      if (item.tipo === 'income') {
        acumulado += parseFloat(item.valor); 
      } else if (camadaPagamentos[chave]) {
        acumulado -= parseFloat(item.valor); 
      }
    });
    
    camadaGlobais.forEach(conta => { 
      let ativo = false; 
      let val = 0;
      
      if (conta.modalidade === 'f' && m >= conta.mesInicio) { 
        ativo = true; 
        val = parseFloat(conta.valor); 
      } else if (conta.modalidade === 'p') { 
        const qtd = parseInt(conta.parcelas); 
        const mesFim = conta.mesInicio + qtd - 1; 
        
        if (m >= conta.mesInicio && m <= mesFim) { 
          ativo = true; 
          val = parseFloat(conta.valor) / qtd; 
        } 
      }
      
      if (ativo && camadaPagamentos[`global-${conta.id}-${m}`]) {
        acumulado -= val;
      }
    });
  } 
  
  return acumulado;
}

function atualizarCabecalhoPatrimonio() { 
  const calc = formatarDinheiro(calcularSaldoAteMesAnterior(12));
  document.getElementById('patrimonio-badge').innerHTML = `👑 Patrimônio: ${calc}`; 
  
  const dashBadge = document.getElementById('patrimonio-badge-dash');
  if (dashBadge) {
    dashBadge.innerHTML = `👑 Patrimônio: ${calc}`; 
  }
}

function renderizarDashboard() {
  atualizarCabecalhoPatrimonio();
  
  let totalCofres = camadaMetas.reduce((acc, curr) => acc + curr.atual, 0);
  document.getElementById('dash-cofres').innerText = formatarDinheiro(totalCofres);

  let maiorD = { desc: "Nenhuma", val: 0 };
  
  for (let m = 0; m < 12; m++) {
    (camadaAvulsos[m] || []).forEach(a => { 
      if (a.tipo === 'expense' && a.valor > maiorD.val) {
        maiorD = { desc: a.descricao, val: a.valor }; 
      }
    });
  }
  
  camadaGlobais.forEach(g => { 
    if (g.valor > maiorD.val) {
      maiorD = { desc: g.descricao, val: g.valor }; 
    }
  });
  
  document.getElementById('dash-maior-desc').innerText = maiorD.desc;
  document.getElementById('dash-maior-val').innerText = formatarDinheiro(maiorD.val);

  const saldosMensais = [];
  for (let m = 1; m <= 12; m++) {
    saldosMensais.push(calcularSaldoAteMesAnterior(m));
  }

  const ctx = document.getElementById('line-chart-ano').getContext('2d');
  
  if (chartLinha) {
    chartLinha.destroy();
  }

  let corLinha = '#d1788e'; 
  if (currentTheme === 'dark') {
    corLinha = '#b829ea'; 
  }
  if (currentTheme === 'fantasy') {
    corLinha = '#d4af37';
  }
  
  let corGrid = 'rgba(0,0,0,0.05)'; 
  if (currentTheme === 'dark') {
    corGrid = 'rgba(255,255,255,0.05)'; 
  }
  if (currentTheme === 'fantasy') {
    corGrid = 'rgba(212,175,55,0.1)';
  }
  
  let corTexto = '#5a4a4f'; 
  if (currentTheme === 'dark') {
    corTexto = '#e0dced'; 
  }
  if (currentTheme === 'fantasy') {
    corTexto = '#fcf1df';
  }

  chartLinha = new Chart(ctx, {
    type: 'line',
    data: {
      labels: nomesMesesCurto,
      datasets: [{
        label: 'Saldo Acumulado Real', 
        data: saldosMensais, 
        borderColor: corLinha, 
        backgroundColor: corLinha + '40', 
        borderWidth: 3, 
        pointBackgroundColor: '#fff', 
        pointBorderColor: corLinha, 
        pointRadius: 5, 
        fill: true, 
        tension: 0.4
      }]
    },
    options: {
      responsive: true, 
      maintainAspectRatio: false,
      plugins: { 
        legend: { display: false }, 
        tooltip: { 
          callbacks: { 
            label: function(c) { 
              return formatarDinheiro(c.raw); 
            } 
          } 
        } 
      },
      scales: {
        x: { 
          grid: { display: false }, 
          ticks: { color: corTexto } 
        },
        y: { 
          grid: { color: corGrid }, 
          ticks: { color: corTexto } 
        }
      }
    }
  });
}

// =========================================================================
// RENDERIZAÇÃO DA TELA MENSAL
// =========================================================================

function renderizarInterfaceMensal() {
  abrirView('mes'); 
  document.getElementById('current-month-title').innerText = nomesMeses[mesAtivo];
  
  const tbody = document.getElementById('lista-mes'); 
  tbody.innerHTML = '';
  
  let totalGanhos = 0; 
  let totalGastos = 0; 
  let totalPendente = 0; 
  let contasPagas = 0;
  
  const saldoAnteriorRollover = calcularSaldoAteMesAnterior(mesAtivo);

  camadaGlobais.forEach(conta => {
    let renderizar = false; 
    let valorParcela = parseFloat(conta.valor); 
    let dividaAtual = 0; 
    let detalhe = '';
    
    if (conta.modalidade === 'f' && mesAtivo >= conta.mesInicio) { 
      renderizar = true; 
      detalhe = `<span class="tag-cat">Conta Fixa Contínua</span>`; 
    } else if (conta.modalidade === 'p') { 
      const qtd = parseInt(conta.parcelas); 
      const mesFim = conta.mesInicio + qtd - 1; 
      
      if (mesAtivo >= conta.mesInicio && mesAtivo <= mesFim) { 
        renderizar = true; 
        valorParcela = parseFloat(conta.valor) / qtd; 
        const numParc = mesAtivo - conta.mesInicio + 1; 
        dividaAtual = parseFloat(conta.valor) - (valorParcela * (numParc - 1)); 
        detalhe = `Parcela <b>${numParc}</b> de ${qtd}`; 
      } 
    }

    if (renderizar) {
      const chavePgto = `global-${conta.id}-${mesAtivo}`; 
      const estaPago = camadaPagamentos[chavePgto] || false; 
      const cLinha = estaPago ? 'linha-paga' : '';
      
      totalGastos += valorParcela; 
      
      if (estaPago) {
        contasPagas += valorParcela; 
      } else {
        totalPendente += valorParcela;
      }
      
      tbody.innerHTML += `
        <tr class="${cLinha}">
          <td class="desc-col">
            <strong>${conta.descricao}</strong> <br>
            <small>${detalhe}</small>
          </td>
          <td class="text-red">- ${formatarDinheiro(valorParcela)}</td>
          <td class="text-purple">${dividaAtual > 0 ? formatarDinheiro(dividaAtual) : '—'}</td>
          <td>
            <button class="badge status-btn ${estaPago ? 'status-pago' : 'status-pendente'}" onclick="alternarPagamento('${chavePgto}', event)">
              ${estaPago ? '✓ Pago' : '⚠ Pagar'}
            </button>
          </td>
          <td>
            <span style="font-size:0.85rem;color:var(--text-muted); font-weight:700;">🤖 Robô</span>
          </td>
        </tr>`;
    }
  });

  (camadaAvulsos[mesAtivo] || []).forEach(item => {
    const val = parseFloat(item.valor); 
    const chavePgto = `avulso-${item.id}`; 
    const estaPago = item.tipo === 'income' ? true : (camadaPagamentos[chavePgto] || false); 
    const cLinha = (estaPago && item.tipo === 'expense') ? 'linha-paga' : '';
    
    if (item.tipo === 'income') {
      totalGanhos += val; 
    } else { 
      totalGastos += val; 
      
      if (estaPago) {
        contasPagas += val; 
      } else {
        totalPendente += val; 
      }
    }
    
    const btnStatusHTML = item.tipo === 'income' 
      ? '<span class="badge" style="background:var(--input-bg);color:var(--text-muted)">Dinheiro na Mão</span>' 
      : `<button class="badge status-btn ${estaPago ? 'status-pago' : 'status-pendente'}" onclick="alternarPagamento('${chavePgto}', event)">${estaPago ? '✓ Pago' : '⚠ Pagar'}</button>`;
    
    tbody.innerHTML += `
      <tr class="${cLinha}">
        <td class="desc-col">
          <strong>${item.descricao}</strong> <br>
          <span class="tag-cat">${item.categoria || 'Geral'}</span>
        </td>
        <td class="${item.tipo === 'income' ? 'text-green' : 'text-red'}">
          ${item.tipo === 'income' ? '+' : '-'}${formatarDinheiro(val)}
        </td>
        <td>—</td>
        <td>${btnStatusHTML}</td>
        <td>
          <button class="btn-danger" onclick="deletarAvulso(${item.id})">Apagar</button>
        </td>
      </tr>`;
  });

  if (tbody.innerHTML === '') {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center; padding:40px; font-size:1.1rem; color:var(--text-muted);">
          Mês limpo. Use o botão flutuante (+) ou o Lançamento Avulso.
        </td>
      </tr>`;
  }

  let saldoLivreReal = saldoAnteriorRollover + totalGanhos - contasPagas;
  
  document.getElementById('res-ent').innerText = formatarDinheiro(totalGanhos); 
  document.getElementById('res-sai').innerText = formatarDinheiro(totalGastos); 
  document.getElementById('res-pen').innerText = formatarDinheiro(totalPendente);
  
  const cardPendente = document.getElementById('card-pendente'); 
  
  if (totalPendente > 0) {
    cardPendente.classList.add('card-alert'); 
  } else {
    cardPendente.classList.remove('card-alert');
  }

  const saldoEl = document.getElementById('res-saldo-real'); 
  saldoEl.innerText = formatarDinheiro(saldoLivreReal); 
  saldoEl.className = 'amount ' + (saldoLivreReal < 0 ? 'text-red' : 'text-blue');
  
  const textoAcumulado = document.getElementById('texto-acumulado');
  
  if (saldoAnteriorRollover > 0) {
    textoAcumulado.innerHTML = `Sobrou <b class="text-green">+${formatarDinheiro(saldoAnteriorRollover)}</b> dos meses passados! 🎉`; 
  } else if (saldoAnteriorRollover < 0) {
    textoAcumulado.innerHTML = `Dívida antiga pendente: <b class="text-red">${formatarDinheiro(saldoAnteriorRollover)}</b>.`; 
  } else {
    textoAcumulado.innerHTML = `Ganhos do mês - Contas Pagas`;
  }
  
  atualizarCabecalhoPatrimonio();
}

function alternarPagamento(chave, event) { 
  camadaPagamentos[chave] = !camadaPagamentos[chave]; 
  salvarBancoDados(); 
  
  if (camadaPagamentos[chave]) {
    dispararEfeitoFofo(event); 
  }
  
  renderizarInterfaceMensal(); 
}

// =========================================================================
// GESTÃO DE LANÇAMENTOS E DELEÇÕES AVULSOS / GLOBAIS
// =========================================================================

function addAvulso() { 
  const desc = document.getElementById('add-desc').value.trim(); 
  const val = parseFloat(document.getElementById('add-val').value); 
  const tipo = document.getElementById('add-tipo').value; 
  const cat = document.getElementById('add-cat').value; 
  
  if (!desc || isNaN(val) || val <= 0) {
    return alert("Erro: Digite o que comprou e um valor válido."); 
  }
  
  if (!camadaAvulsos[mesAtivo]) {
    camadaAvulsos[mesAtivo] = []; 
  }
  
  camadaAvulsos[mesAtivo].push({ 
    id: Date.now(), 
    descricao: desc, 
    valor: val, 
    tipo: tipo, 
    categoria: cat 
  }); 
  
  salvarBancoDados(); 
  
  document.getElementById('add-desc').value = ''; 
  document.getElementById('add-val').value = ''; 
  
  renderizarInterfaceMensal(); 
}

function deletarAvulso(id) { 
  camadaAvulsos[mesAtivo] = camadaAvulsos[mesAtivo].filter(i => i.id !== id); 
  delete camadaPagamentos[`avulso-${id}`]; 
  
  salvarBancoDados(); 
  renderizarInterfaceMensal(); 
}

function addGlobal() { 
  const desc = document.getElementById('g-desc').value.trim(); 
  const val = parseFloat(document.getElementById('g-val').value); 
  const mod = document.getElementById('g-mod').value; 
  const mesInicio = parseInt(document.getElementById('g-mes').value); 
  let parc = mod === 'p' ? parseInt(document.getElementById('g-parc').value) : 1; 
  
  if (!desc || isNaN(val) || val <= 0) {
    return alert("Erro: Digite a conta e o valor cheio."); 
  }
  
  camadaGlobais.push({ 
    id: Date.now(), 
    descricao: desc, 
    valor: val, 
    modalidade: mod, 
    parcelas: parc, 
    mesInicio: mesInicio 
  }); 
  
  salvarBancoDados(); 
  
  document.getElementById('g-desc').value = ''; 
  document.getElementById('g-val').value = ''; 
  
  renderizarCentralContas(); 
}

function renderizarCentralContas() { 
  const tbody = document.getElementById('lista-global'); 
  tbody.innerHTML = ''; 
  
  if (camadaGlobais.length === 0) { 
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center; padding:40px;">
          Você não tem robôs de contas cadastrados.
        </td>
      </tr>`; 
  }
  
  camadaGlobais.forEach(c => { 
    const r = c.modalidade === 'f' ? `Sempre Fixa` : `Dividida em ${c.parcelas} Meses`; 
    
    tbody.innerHTML += `
      <tr>
        <td><strong>${c.descricao}</strong></td>
        <td class="text-red"><strong>${formatarDinheiro(c.valor)}</strong></td>
        <td>
          <span class="badge" style="background:var(--glass-shadow); color:var(--text-title);">
            ${r}
          </span>
        </td>
        <td>
          <button class="btn-danger" onclick="deletarGlobal(${c.id})">Deletar Robô</button>
        </td>
      </tr>`; 
  }); 
}

function deletarGlobal(id) { 
  if (!confirm("Atenção Realeza: Excluir isso removerá a conta de todos os meses. Continuar?")) {
    return;
  }
  
  camadaGlobais = camadaGlobais.filter(c => c.id !== id); 
  
  Object.keys(camadaPagamentos).forEach(k => { 
    if (k.startsWith(`global-${id}`)) {
      delete camadaPagamentos[k]; 
    }
  }); 
  
  salvarBancoDados(); 
  renderizarCentralContas(); 
}

// =========================================================================
// GESTÃO DE COFRES (METAS) E FREELANCES
// =========================================================================

function addMeta() { 
  const desc = document.getElementById('m-desc').value.trim(); 
  const alvo = parseFloat(document.getElementById('m-alvo').value); 
  let atual = parseFloat(document.getElementById('m-atual').value); 
  
  if (isNaN(atual)) {
    atual = 0; 
  }
  
  if (!desc || isNaN(alvo) || alvo <= 0) {
    return alert("O cofre precisa de um nome e valor alvo."); 
  }
  
  camadaMetas.push({ 
    id: Date.now(), 
    descricao: desc, 
    alvo: alvo, 
    atual: atual 
  }); 
  
  salvarBancoDados(); 
  
  document.getElementById('m-desc').value = ''; 
  document.getElementById('m-alvo').value = ''; 
  document.getElementById('m-atual').value = ''; 
  
  renderizarMetas(); 
}

function renderizarMetas() { 
  const cont = document.getElementById('lista-metas'); 
  cont.innerHTML = ''; 
  
  if (camadaMetas.length === 0) {
    cont.innerHTML = '<p style="color:var(--text-muted); text-align:center;">Seus cofres estão vazios.</p>'; 
  }
  
  camadaMetas.forEach(m => { 
    const perc = Math.min((m.atual / m.alvo) * 100, 100).toFixed(1); 
    
    cont.innerHTML += `
      <div class="progress-box">
        <div class="progress-header">
          <span style="font-size: 1.2rem;">👑 ${m.descricao}</span> 
          <span>Cofre: <strong>${formatarDinheiro(m.atual)}</strong> / Falta: ${formatarDinheiro(m.alvo)} (${perc}%)</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill fill-purple" style="width: ${perc}%"></div>
        </div>
        <div style="margin-top:20px; display:flex; gap:15px; flex-wrap:wrap;">
          <button class="btn-success" onclick="addValorCofre(${m.id})">+ Inserir Dinheiro no Cofre</button>
          <button class="btn-danger" onclick="delMeta(${m.id})">Destruir Cofre</button>
        </div>
      </div>`; 
  }); 
}

function addValorCofre(id) { 
  const val = parseFloat(prompt("Qual valor você está guardando neste exato momento?")); 
  
  if (!isNaN(val) && val > 0) { 
    const meta = camadaMetas.find(m => m.id === id); 
    
    if (meta) { 
      meta.atual += val; 
      salvarBancoDados(); 
      renderizarMetas(); 
    } 
  } 
}

function delMeta(id) { 
  if (confirm("Certeza que deseja destruir o cofre? O dinheiro volta para o universo.")) { 
    camadaMetas = camadaMetas.filter(m => m.id !== id); 
    salvarBancoDados(); 
    renderizarMetas(); 
  } 
}

function addFreelance() { 
  const desc = document.getElementById('f-desc').value.trim(); 
  const alvo = parseFloat(document.getElementById('f-alvo').value); 
  let atual = parseFloat(document.getElementById('f-atual').value); 
  
  if (isNaN(atual)) {
    atual = 0; 
  }
  
  if (!desc || isNaN(alvo) || alvo <= 0) {
    return alert("Digite o cliente e o valor total do Job."); 
  }
  
  camadaFreelance.push({ 
    id: Date.now(), 
    descricao: desc, 
    total: alvo, 
    recebido: atual 
  }); 
  
  salvarBancoDados(); 
  
  document.getElementById('f-desc').value = ''; 
  document.getElementById('f-alvo').value = ''; 
  document.getElementById('f-atual').value = ''; 
  
  renderizarFreelance(); 
}

function renderizarFreelance() { 
  const cont = document.getElementById('lista-freelance'); 
  cont.innerHTML = ''; 
  
  if (camadaFreelance.length === 0) {
    cont.innerHTML = '<p style="color:var(--text-muted); text-align:center;">Lista de projetos vazia.</p>'; 
  }
  
  camadaFreelance.forEach(f => { 
    const perc = Math.min((f.recebido / f.total) * 100, 100).toFixed(1); 
    
    cont.innerHTML += `
      <div class="progress-box">
        <div class="progress-header">
          <span style="font-size: 1.2rem;">💻 ${f.descricao}</span> 
          <span style="color:var(--accent-green); font-weight: 800;">Pago: ${formatarDinheiro(f.recebido)} / Falta: ${formatarDinheiro(f.total - f.recebido)}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill fill-green" style="width: ${perc}%"></div>
        </div>
        <div style="margin-top:20px; display:flex; gap:15px; flex-wrap:wrap;">
          <button class="btn-success" onclick="receberFreelance(${f.id})">+ Novo PIX Recebido</button>
          <button class="btn-danger" onclick="delFreelance(${f.id})">Finalizar e Apagar</button>
        </div>
      </div>`; 
  }); 
}

function receberFreelance(id) { 
  const val = parseFloat(prompt("Qual o valor do PIX que o cliente enviou agora?")); 
  
  if (!isNaN(val) && val > 0) { 
    const proj = camadaFreelance.find(f => f.id === id); 
    
    if (proj) { 
      proj.recebido += val; 
      salvarBancoDados(); 
      renderizarFreelance(); 
    } 
  } 
}

function delFreelance(id) { 
  if (confirm("Apagar registro deste cliente?")) { 
    camadaFreelance = camadaFreelance.filter(f => f.id !== id); 
    salvarBancoDados(); 
    renderizarFreelance(); 
  } 
}

// =========================================================================
// ANALYTICS (GRÁFICO DE ROSCA DONUT CHART.JS)
// =========================================================================

function renderizarAnalytics() { 
  const legenda = document.getElementById('legenda-analytics'); 
  legenda.innerHTML = ''; 
  
  let somaCat = { 
    "Mobilidade": 0, 
    "Essencial": 0, 
    "Lazer": 0, 
    "Hardware": 0, 
    "Outros": 0 
  }; 
  
  let totalGastosM = 0; 
  
  (camadaAvulsos[mesAtivo] || []).forEach(a => { 
    if (a.tipo === 'expense') { 
      const c = a.categoria || "Outros"; 
      
      if (somaCat[c] !== undefined) {
        somaCat[c] += parseFloat(a.valor); 
      } else {
        somaCat["Outros"] += parseFloat(a.valor); 
      }
      
      totalGastosM += parseFloat(a.valor); 
    } 
  }); 
  
  if (totalGastosM === 0) { 
    if (chartRosca) {
      chartRosca.destroy();
    }
    
    legenda.innerHTML = '<p style="color:var(--text-muted); text-align:center;">Não houve saídas neste mês para formar o gráfico.</p>'; 
    return; 
  } 
  
  const labels = []; 
  const data = []; 
  const bgColors = [];
  
  const colorsLight = { 'Mobilidade':'#70a1ff', 'Essencial':'#2ed573', 'Lazer':'#f39c12', 'Hardware':'#9c88ff', 'Outros':'#a4b0be' };
  const colorsDark = { 'Mobilidade':'#4bcffa', 'Essencial':'#0be881', 'Lazer':'#ffdd59', 'Hardware':'#b829ea', 'Outros':'#485460' };
  const colorsFantasy = { 'Mobilidade':'#3498db', 'Essencial':'#2ecc71', 'Lazer':'#f1c40f', 'Hardware':'#9b59b6', 'Outros':'#a68a61' };
  
  let paleta = colorsLight; 
  
  if (currentTheme === 'dark') {
    paleta = colorsDark; 
  }
  
  if (currentTheme === 'fantasy') {
    paleta = colorsFantasy;
  }

  Object.keys(somaCat).forEach(k => { 
    if (somaCat[k] > 0) { 
      labels.push(k); 
      data.push(somaCat[k]); 
      bgColors.push(paleta[k]);
      
      const perc = ((somaCat[k] / totalGastosM) * 100).toFixed(1); 
      let icon = "📋"; 
      
      if (k === "Mobilidade") { icon = "🚗"; }
      if (k === "Essencial") { icon = "🏠"; }
      if (k === "Lazer") { icon = "🎮"; }
      if (k === "Hardware") { icon = "💻"; }
      
      legenda.innerHTML += `
        <div style="background:var(--glass-bg); padding:10px 15px; border-radius:12px; border:1px solid ${paleta[k]}; color:var(--text-main); font-weight:700; font-size:0.9rem; box-shadow:0 5px 15px rgba(0,0,0,0.05);">
          ${icon} ${k}: ${formatarDinheiro(somaCat[k])} (${perc}%)
        </div>`;
    } 
  }); 

  const ctx = document.getElementById('donut-chart').getContext('2d');
  
  if (chartRosca) {
    chartRosca.destroy();
  }
  
  let borderColor = '#ffffff'; 
  
  if (currentTheme === 'dark') {
    borderColor = '#0a0015'; 
  }
  
  if (currentTheme === 'fantasy') {
    borderColor = '#1a110b';
  }
  
  chartRosca = new Chart(ctx, {
    type: 'doughnut', 
    data: { 
      labels: labels, 
      datasets: [{ 
        data: data, 
        backgroundColor: bgColors, 
        borderWidth: 2, 
        borderColor: borderColor, 
        hoverOffset: 10 
      }] 
    },
    options: { 
      responsive: true, 
      maintainAspectRatio: false, 
      plugins: { 
        legend: { display: false }, 
        tooltip: { 
          callbacks: { 
            label: function(c) { 
              return ' ' + formatarDinheiro(c.raw); 
            } 
          } 
        } 
      }, 
      cutout: '65%', 
      animation: { 
        animateScale: true, 
        animateRotate: true 
      } 
    }
  });
}

// =========================================================================
// FERRAMENTAS DE BACKUP, IMPORTAÇÃO E CSV BANCÁRIO
// =========================================================================

function importarCSV(event) { 
  const file = event.target.files[0]; 
  
  if (!file) {
    return;
  }
  
  const reader = new FileReader(); 
  
  reader.onload = function(e) { 
    const lines = e.target.result.split('\n'); 
    let count = 0; 
    
    lines.forEach(line => { 
      if (line.trim() === '') {
        return; 
      }
      
      const cols = line.split(','); 
      
      if (cols.length >= 3) { 
        const desc = cols[1].replace(/"/g, '').trim(); 
        let valStr = cols[2].replace(/"/g, '').replace('R$', '').trim(); 
        
        if (valStr.includes(',') && valStr.includes('.')) {
          valStr = valStr.replace(/\./g, '').replace(',', '.'); 
        } else if (valStr.includes(',')) {
          valStr = valStr.replace(',', '.'); 
        }
        
        const val = parseFloat(valStr); 
        
        if (!isNaN(val) && desc !== 'Descrição' && desc !== 'Historico') { 
          if (!camadaAvulsos[mesAtivo]) {
            camadaAvulsos[mesAtivo] = []; 
          }
          
          const tipo = val < 0 ? 'expense' : 'income'; 
          
          camadaAvulsos[mesAtivo].push({ 
            id: Date.now() + Math.random(), 
            descricao: desc, 
            valor: Math.abs(val), 
            tipo: tipo, 
            categoria: 'Outros' 
          }); 
          
          count++; 
        } 
      } 
    }); 
    
    salvarBancoDados(); 
    alert(`✅ Extração Concluída. ${count} registros puxados do banco para o mês atual.`); 
    
    if (document.getElementById('view-mes').classList.contains('active')) {
      renderizarInterfaceMensal();
    }
  }; 
  
  reader.readAsText(file); 
  event.target.value = ''; 
}

function exportarBackup() { 
  const dados = { 
    avulsos: camadaAvulsos, 
    globais: camadaGlobais, 
    pagamentos: camadaPagamentos, 
    metas: camadaMetas, 
    freelance: camadaFreelance 
  }; 
  
  const a = document.createElement('a'); 
  a.href = URL.createObjectURL(new Blob([JSON.stringify(dados)], {type: "application/json"})); 
  a.download = `Dados_FinancasElite_Backup.json`; 
  a.click(); 
}

function importarBackup(event) { 
  const file = event.target.files[0]; 
  
  if (!file) {
    return;
  }
  
  const reader = new FileReader(); 
  
  reader.onload = function(e) { 
    try { 
      const d = JSON.parse(e.target.result); 
      
      if (d.avulsos && d.globais) { 
        camadaAvulsos = d.avulsos; 
        camadaGlobais = d.globais; 
        camadaPagamentos = d.pagamentos || {}; 
        camadaMetas = d.metas || []; 
        camadaFreelance = d.freelance || []; 
        
        salvarBancoDados(); 
        alert("✅ Universo restaurado. Backup lido com sucesso!"); 
        iniciarSistema(); 
      } 
    } catch (err) { 
      alert("O arquivo está corrompido ou não é um JSON válido."); 
    } 
  }; 
  
  reader.readAsText(file); 
  event.target.value = ''; 
}