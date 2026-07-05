const currentEl = document.getElementById('current');
const expressionEl = document.getElementById('expression');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');

let current = '0';      
let previous = '';       
let operator = null;     
let history = [];        

const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷', '%': '%' };

// ---------- Display update ----------
function updateDisplay() {
  currentEl.textContent = current;
  if (operator !== null) {
    expressionEl.textContent = previous + ' ' + symbols[operator] + ' ' + current;
  } else {
    expressionEl.textContent = '';
  }
}

// ---------- History panel render ----------
function renderHistory() {
  if (history.length === 0) {
    historyList.innerHTML = '<li class="empty">No calculations yet</li>';
    return;
  }
  // sabse nayi calculation upar dikhao
  historyList.innerHTML = history
    .map((h, i) =>
      `<li data-result="${h.result}" data-index="${i}">
         <span class="expr">${h.expr}</span>
         <span class="res">= ${h.result}</span>
       </li>`
    )
    .reverse()
    .join('');
}

// ---------- Number / decimal ----------
function appendNumber(num) {
  if (num === '.' && current.includes('.')) return;
  if (current === '0' && num !== '.') {
    current = num;
  } else {
    current += num;
  }
  updateDisplay();
}

// ---------- Operator ----------
function chooseOperator(op) {
  if (operator !== null) calculate();
  previous = current;
  operator = op;
  current = '0';
  updateDisplay();
}

// ---------- Equals / calculate ----------
function calculate() {
  if (operator === null || previous === '') return;
  const a = parseFloat(previous);
  const b = parseFloat(current);
  let result;

  switch (operator) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/': result = b === 0 ? 'Error' : a / b; break;
    case '%': result = a % b; break;
  }

  if (result !== 'Error') {
    result = Math.round(result * 1e10) / 1e10;
  }

  // history mein poora hisaab save karo
  const exprText = previous + ' ' + symbols[operator] + ' ' + b;
  history.push({ expr: exprText, result: result });
  renderHistory();

  current = result.toString();
  operator = null;
  previous = '';
  updateDisplay();
}

// ---------- Clear / delete ----------
function clearAll() {
  current = '0';
  previous = '';
  operator = null;
  updateDisplay();
}

function deleteLast() {
  current = current.length > 1 ? current.slice(0, -1) : '0';
  updateDisplay();
}

// ---------- Button clicks ----------
document.querySelectorAll('.buttons button').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.dataset.num !== undefined) appendNumber(btn.dataset.num);
    else if (btn.dataset.op !== undefined) chooseOperator(btn.dataset.op);
    else if (btn.dataset.action === 'equals') calculate();
    else if (btn.dataset.action === 'clear') clearAll();
    else if (btn.dataset.action === 'delete') deleteLast();
  });
});

// ---------- History item par click => wo result dobara use karo ----------
historyList.addEventListener('click', (e) => {
  const li = e.target.closest('li');
  if (!li || li.classList.contains('empty')) return;
  const val = li.dataset.result;
  if (val === 'Error') return;
  current = val;
  operator = null;
  previous = '';
  updateDisplay();
});

// ---------- Clear history button ----------
clearHistoryBtn.addEventListener('click', () => {
  history = [];
  renderHistory();
});

// ---------- BONUS: Keyboard support ----------
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
  else if (e.key === '.') appendNumber('.');
  else if (['+', '-', '*', '/', '%'].includes(e.key)) chooseOperator(e.key);
  else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); calculate(); }
  else if (e.key === 'Backspace') deleteLast();
  else if (e.key === 'Escape') clearAll();
});