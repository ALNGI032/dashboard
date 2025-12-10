async function loadJSON(path) {
    const res = await fetch(path);
    if (!res.ok) {
      console.error(`Failed to load ${path}`, res.status);
      return null;
    }
    return res.json();
  }
  
  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    switch (page) {
      case 'home':
        initHome();
        break;
      case 'performance':
        initPerformance();
        break;
      case 'trading':
        initTrading();
        break;
      case 'media':
        initMedia();
        break;
      case 'objections':
        initObjections();
        break;
      case 'questions':
        initQuestions();
        break;
      case 'glossary':
        initGlossary();
        break;
      default:
        break;
    }
  });
  
  async function initHome() {
    const data = await loadJSON('data/home.json');
    if (!data) return;
  
    // Main story
    const storyTitle = document.getElementById('home-main-story-title');
    const storyBody = document.getElementById('home-main-story-body');
    storyTitle.textContent = data.mainStory.title;
    storyBody.textContent = data.mainStory.body;
  
    // Top-level performance
    const perfRow = document.getElementById('home-top-performance-row');
    perfRow.innerHTML = '';
    data.topLevelPerformance.forEach(item => {
      const div = document.createElement('div');
      div.className = 'performance-tile';
      div.innerHTML = `
        <div class="performance-tile-title">${item.name}</div>
        <div class="performance-tile-value">${item.ytd}</div>
        <div class="performance-tile-desc">${item.description}</div>
      `;
      perfRow.appendChild(div);
    });
  
    // Highlighted trades
    const tradesList = document.getElementById('home-highlighted-trades');
    tradesList.innerHTML = '';
    data.highlightedTrades.forEach(t => {
      const li = document.createElement('li');
      li.textContent = t;
      tradesList.appendChild(li);
    });
  
    // Top Q&A
    document.getElementById('home-top-qa-question').textContent = data.topQA.question;
    document.getElementById('home-top-qa-answer').textContent = data.topQA.answer;
  
    // Morning update
    const muTitle = document.getElementById('home-morning-title');
    const muList = document.getElementById('home-morning-list');
    muTitle.textContent = data.morningUpdate.title;
    muList.innerHTML = '';
    data.morningUpdate.bullets.forEach(b => {
      const li = document.createElement('li');
      li.textContent = b;
      muList.appendChild(li);
    });
    document.getElementById('home-morning-footnote').textContent =
      data.morningUpdate.footnote || '';
  }
  
  async function initPerformance() {
    const data = await loadJSON('data/performance.json');
    if (!data) return;
  
    // MultiFund headline tiles
    ['growth', 'balanced', 'income'].forEach(key => {
      const box = document.getElementById(`perf-${key}`);
      if (!box || !data.multiFund[key]) return;
      const mf = data.multiFund[key];
      box.querySelector('.headline-value').textContent = mf.ytd;
      box.querySelector('.headline-1m').textContent = mf.oneMonth;
      box.querySelector('.headline-3m').textContent = mf.threeMonth;
      box.querySelector('.headline-risk').textContent = mf.riskLabel;
    });
  
    // Underlying sections
    const container = document.getElementById('underlying-performance');
    container.innerHTML = '';
    data.underlying.forEach(section => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div class="card-header">${section.assetClass}</div>
        <div class="asset-fund-grid"></div>
      `;
      const grid = card.querySelector('.asset-fund-grid');
      section.funds.forEach(fund => {
        const row = document.createElement('div');
        row.className = 'trade-item';
        row.innerHTML = `
          <div>
            <div>${fund.name}</div>
          </div>
          <div class="trade-meta">${fund.ytd}</div>
        `;
        grid.appendChild(row);
      });
      container.appendChild(card);
    });
  }
  
  async function initTrading() {
    const data = await loadJSON('data/trades.json');
    if (!data) return;
  
    const list = document.getElementById('trades-list');
    list.innerHTML = '';
    data.trades.forEach(trade => {
      const item = document.createElement('div');
      item.className = 'trade-item';
      item.innerHTML = `
        <div>
          <div><strong>${trade.fund}</strong></div>
          <div class="trade-meta">
            <span class="trade-side ${trade.side.toLowerCase()}">${trade.side}</span>
            <span>${trade.assetClass}</span>
          </div>
          <div class="trade-meta">${trade.rationale}</div>
        </div>
        <div class="trade-date">${trade.date}</div>
      `;
      list.appendChild(item);
    });
  }
  
  async function initMedia() {
    const data = await loadJSON('data/media.json');
    if (!data) return;
  
    const grid = document.getElementById('media-grid');
    grid.innerHTML = '';
    data.items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div class="media-meta-row">
          <div class="media-type">${item.type}</div>
          <div>${item.date}</div>
        </div>
        <div class="card-header">${item.title}</div>
        <div class="card-subtitle">${item.source}</div>
        <div style="font-size:13px; margin-top:6px; opacity:0.9;">
          ${item.summary}
        </div>
      `;
      grid.appendChild(card);
    });
  }
  
  let objectionsState = {
    items: [],
    index: 0
  };
  
  async function initObjections() {
    const data = await loadJSON('data/objections.json');
    if (!data) return;
    objectionsState.items = data.items;
    objectionsState.index = 0;
  
    const prev = document.getElementById('objection-prev');
    const next = document.getElementById('objection-next');
    prev.addEventListener('click', () => changeObjection(-1));
    next.addEventListener('click', () => changeObjection(1));
  
    renderObjection();
  }
  
  function changeObjection(step) {
    const { items } = objectionsState;
    if (!items.length) return;
    objectionsState.index = (objectionsState.index + step + items.length) % items.length;
    renderObjection();
  }
  
  function renderObjection() {
    const { items, index } = objectionsState;
    if (!items.length) return;
    const item = items[index];
  
    document.getElementById('objection-question').textContent = item.question;
    document.getElementById('objection-team').textContent = item.teamInsight;
    document.getElementById('objection-client').textContent = item.clientLanguage;
    document.getElementById('objection-counter').textContent =
      `${index + 1} / ${items.length}`;
  }
  
  async function initQuestions() {
    const data = await loadJSON('data/questions.json');
    if (!data) return;
  
    document.getElementById('submit-instructions').textContent = data.submitInstructions;
  
    const list = document.getElementById('qa-list');
    list.innerHTML = '';
    data.recent.forEach(item => {
      const wrapper = document.createElement('div');
      wrapper.className = 'card';
      wrapper.innerHTML = `
        <div class="qa-item-date">${item.when}</div>
        <div class="qa-item-question">Q: ${item.question}</div>
        <div class="qa-item-answer">${item.answer}</div>
      `;
      list.appendChild(wrapper);
    });
  }
  
  async function initGlossary() {
    const data = await loadJSON('data/glossary.json');
    if (!data) return;
  
    const grid = document.getElementById('glossary-grid');
    grid.innerHTML = '';
    data.terms.forEach(term => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div class="glossary-term">${term.term}</div>
        <div class="glossary-definition">${term.definition}</div>
      `;
      grid.appendChild(card);
    });
  }
  