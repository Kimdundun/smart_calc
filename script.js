// script.js

// --- Global Variables ---
let currentInput = '0';
let equation = '';
let calculated = false;
let history = JSON.parse(localStorage.getItem('calc_history')) || [];

// --- Elements ---
const resultEl = document.getElementById('result');
const equationEl = document.getElementById('equation');
const historyList = document.getElementById('history-list');

// --- Number Formatting Helper ---
function formatNumber(numStr) {
    if (numStr === 'Error' || numStr === '' || numStr === undefined) return numStr;
    const num = parseFloat(numStr);
    if (isNaN(num)) return numStr;
    // Split into integer and decimal parts
    const parts = numStr.toString().split('.');
    // Add commas to integer part
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initTheme();
    initHistory();
    initCalculator();
    initDateCalc();
    initCurrencyCalc();
    initUnitCalc();
});

window.addEventListener('load', () => {
    // Recalculate indicator position after fonts & sizes are rendered
    const activeTab = document.querySelector('.tab-btn.active');
    updateTabIndicator(activeTab);
});

window.addEventListener('resize', () => {
    const activeTab = document.querySelector('.tab-btn.active');
    updateTabIndicator(activeTab);
});

// --- Tab & UI Logic ---
function updateTabIndicator(activeTab) {
    const indicator = document.getElementById('tab-indicator');
    if (!indicator || !activeTab) return;
    
    indicator.style.width = `${activeTab.offsetWidth}px`;
    indicator.style.left = `${activeTab.offsetLeft}px`;
}

function initTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    const panels = document.querySelectorAll('.panel');
    const displayWrapper = document.querySelector('.display-wrapper');
    const historyPanel = document.getElementById('history-panel');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Update sliding pill
            updateTabIndicator(tab);

            const target = tab.dataset.target;
            panels.forEach(p => p.classList.remove('active'));
            document.getElementById(target).classList.add('active');

            // Show/Hide main display based on mode
            if (target === 'standard' || target === 'scientific') {
                displayWrapper.style.display = 'block';
            } else {
                displayWrapper.style.display = 'none';
            }
        });
    });

    // Mobile history toggle
    document.getElementById('history-toggle').addEventListener('click', () => {
        historyPanel.classList.add('open');
    });
    document.getElementById('close-history').addEventListener('click', () => {
        historyPanel.classList.remove('open');
    });
}

function initTheme() {
    const btn = document.getElementById('theme-toggle');
    const body = document.body;
    
    // Check local storage or system preference
    if (localStorage.getItem('theme') === 'light') {
        body.classList.add('light-theme');
        body.classList.remove('dark-theme');
        btn.textContent = '🌙';
    } else {
        body.classList.add('dark-theme');
        body.classList.remove('light-theme');
        btn.textContent = '☀️';
    }

    btn.addEventListener('click', () => {
        if (body.classList.contains('dark-theme')) {
            body.classList.remove('dark-theme');
            body.classList.add('light-theme');
            btn.textContent = '🌙';
            localStorage.setItem('theme', 'light');
        } else {
            body.classList.remove('light-theme');
            body.classList.add('dark-theme');
            btn.textContent = '☀️';
            localStorage.setItem('theme', 'dark');
        }
        
        // Recalculate tab indicator after theme layout shifts
        setTimeout(() => {
            const activeTab = document.querySelector('.tab-btn.active');
            updateTabIndicator(activeTab);
        }, 150);
    });
}

// --- Calculator Core ---
function initCalculator() {
    const btns = document.querySelectorAll('.btn');
    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            const val = btn.dataset.value;
            const action = btn.dataset.action;

            if (val && !action || action === 'num') {
                handleNumber(val);
            } else if (action === 'clear') {
                currentInput = '0';
                equation = '';
                updateDisplay();
            } else if (action === 'delete') {
                if (calculated) {
                    equation = '';
                    calculated = false;
                }
                currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : '0';
                updateDisplay();
            } else if (action === 'toggle-sign') {
                if (currentInput !== '0' && currentInput !== 'Error') {
                    currentInput = currentInput.startsWith('-') ? currentInput.slice(1) : '-' + currentInput;
                    updateDisplay();
                }
            } else if (action === 'percent') {
                if(currentInput !== 'Error') {
                    currentInput = (parseFloat(currentInput) / 100).toString();
                    updateDisplay();
                }
            } else if (action === 'calculate') {
                calculateResult();
            } else if (btn.classList.contains('btn-op')) {
                handleOperator(val);
            } else if (action === 'sci') {
                handleScientific(val);
            }
        });
    });
}

function handleNumber(num) {
    if (calculated) {
        currentInput = num;
        equation = '';
        calculated = false;
    } else {
        if (currentInput === '0' && num !== '.' && num !== '(' && num !== ')') {
            currentInput = num;
        } else if (currentInput === 'Error') {
            currentInput = num;
        } else {
            if (num === '.' && currentInput.includes('.')) return;
            currentInput += num;
        }
    }
    updateDisplay();
}

function handleOperator(op) {
    if (calculated) calculated = false;
    let opChar = op;
    if (op === '*') opChar = '×';
    if (op === '/') opChar = '÷';
    
    equation += currentInput + ' ' + opChar + ' ';
    currentInput = '0';
    updateDisplay();
}

function handleScientific(func) {
    if (calculated) calculated = false;
    
    let num = parseFloat(currentInput);
    if (func === 'pi') currentInput = Math.PI.toString();
    else if (func === 'e') currentInput = Math.E.toString();
    else if (func === 'sqrt') currentInput = Math.sqrt(num).toString();
    else if (func === 'sin') currentInput = Math.sin(num).toString();
    else if (func === 'cos') currentInput = Math.cos(num).toString();
    else if (func === 'tan') currentInput = Math.tan(num).toString();
    else if (func === 'log') currentInput = Math.log10(num).toString();
    else if (func === 'ln') currentInput = Math.log(num).toString();
    else if (func === 'fact') {
        let n = parseInt(currentInput);
        if (n >= 0) {
            let f = 1;
            for(let i = 2; i <= n; i++) f *= i;
            currentInput = f.toString();
        } else {
            currentInput = 'Error';
        }
    } else if (func === '^') {
        equation += currentInput + ' ^ ';
        currentInput = '0';
    }
    updateDisplay();
}

function calculateResult() {
    let fullEq = equation + currentInput;
    let evalEq = fullEq.replace(/×/g, '*').replace(/÷/g, '/').replace(/\^/g, '**');
    
    try {
        let result = new Function('return ' + evalEq)();
        
        if (!isFinite(result) || isNaN(result)) throw new Error('Invalid calculation');
        
        result = Math.round(result * 1e12) / 1e12;
        
        addToHistory(fullEq, result);
        equation = fullEq + ' =';
        currentInput = result.toString();
        calculated = true;
    } catch (e) {
        currentInput = 'Error';
    }
    updateDisplay();
}

function updateDisplay() {
    resultEl.innerText = formatNumber(currentInput);
    equationEl.innerText = equation;
}

// --- History ---
function initHistory() {
    renderHistory();
    document.getElementById('clear-history').addEventListener('click', () => {
        if(confirm('모든 계산 기록을 지우시겠습니까?')) {
            history = [];
            localStorage.removeItem('calc_history');
            renderHistory();
        }
    });
}

function addToHistory(eq, res) {
    history.unshift({ eq, res });
    if (history.length > 50) history.pop();
    localStorage.setItem('calc_history', JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = '';
    if (history.length === 0) {
        historyList.innerHTML = '<div style="text-align:center; color:var(--text-muted); margin-top:20px;">기록이 없습니다.</div>';
        return;
    }
    history.forEach(item => {
        let div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `<div class="history-eq">${item.eq}</div><div class="history-res">${formatNumber(item.res.toString())}</div>`;
        div.addEventListener('click', () => {
            currentInput = item.res.toString();
            equation = '';
            calculated = true;
            updateDisplay();
            
            if (window.innerWidth <= 768) {
                document.getElementById('history-panel').classList.remove('open');
            }
        });
        historyList.appendChild(div);
    });
}

// --- Date Calculator ---
function initDateCalc() {
    const modeSel = document.getElementById('date-mode');
    const gEnd = document.getElementById('date-end-group');
    const gDays = document.getElementById('date-days-group');
    const btn = document.getElementById('btn-calc-date');
    const resBox = document.getElementById('date-result');

    document.getElementById('date-start').valueAsDate = new Date();
    document.getElementById('date-end').valueAsDate = new Date();

    modeSel.addEventListener('change', (e) => {
        if (e.target.value === 'diff') {
            gEnd.classList.remove('hidden');
            gDays.classList.add('hidden');
        } else {
            gEnd.classList.add('hidden');
            gDays.classList.remove('hidden');
        }
        resBox.innerText = '결과가 여기에 표시됩니다.';
    });

    btn.addEventListener('click', () => {
        const start = document.getElementById('date-start').valueAsDate;
        if (!start) return;

        if (modeSel.value === 'diff') {
            const end = document.getElementById('date-end').valueAsDate;
            if (!end) return;
            start.setHours(0,0,0,0);
            end.setHours(0,0,0,0);
            const diffTime = end - start;
            const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
            resBox.innerText = `두 날짜의 차이는 ${Math.abs(diffDays)}일 입니다.\n(${diffDays >= 0 ? '이후' : '이전'})`;
        } else {
            const days = parseInt(document.getElementById('date-days').value) || 0;
            const resultDate = new Date(start);
            resultDate.setDate(resultDate.getDate() + days);
            
            const yyyy = resultDate.getFullYear();
            const mm = String(resultDate.getMonth() + 1).padStart(2, '0');
            const dd = String(resultDate.getDate()).padStart(2, '0');
            resBox.innerText = `결과: ${yyyy}년 ${mm}월 ${dd}일`;
        }
    });
}

// --- Currency Converter ---
let exchangeRates = {};
function initCurrencyCalc() {
    const fromVal = document.getElementById('curr-from-val');
    const toVal = document.getElementById('curr-to-val');
    const fromSel = document.getElementById('curr-from');
    const toSel = document.getElementById('curr-to');
    const info = document.getElementById('rate-info');
    const swapBtn = document.getElementById('swap-currency');

    fetch('https://open.er-api.com/v6/latest/USD')
        .then(res => res.json())
        .then(data => {
            if (data.result === 'success') {
                exchangeRates = data.rates;
                const date = new Date(data.time_last_update_unix * 1000).toLocaleDateString();
                info.innerText = `업데이트: ${date}`;
                convertCurrency();
            } else {
                throw new Error('API Error');
            }
        }).catch(e => {
            info.innerText = '환율 정보를 불러오는데 실패했습니다.';
        });

    function convertCurrency() {
        if (!exchangeRates[fromSel.value] || !exchangeRates[toSel.value]) return;
        const val = parseFloat(fromVal.value) || 0;
        
        const inUsd = val / exchangeRates[fromSel.value];
        const res = inUsd * exchangeRates[toSel.value];
        
        toVal.value = formatNumber(res.toFixed(2));
    }

    fromVal.addEventListener('input', convertCurrency);
    fromSel.addEventListener('change', convertCurrency);
    toSel.addEventListener('change', convertCurrency);

    swapBtn.addEventListener('click', () => {
        const temp = fromSel.value;
        fromSel.value = toSel.value;
        toSel.value = temp;
        convertCurrency();
    });
}

// --- Unit Converter ---
const unitData = {
    length: { mm: 1, cm: 10, m: 1000, km: 1000000, inch: 25.4, feet: 304.8, yard: 914.4, mile: 1609344 },
    area: { "m²": 1, "a(아르)": 100, "ha(헥타르)": 10000, "km²": 1000000, "평": 3.3058 },
    weight: { mg: 1, g: 1000, kg: 1000000, t: 1000000000, oz: 28349.5, lb: 453592 },
    volume: { ml: 1, l: 1000, "m³": 1000000, gal: 3785.41 },
    speed: { "m/s": 1, "km/h": 0.277778, "mph": 0.44704, "knot": 0.514444 },
    temp: { "Celsius(℃)": "C", "Fahrenheit(℉)": "F", "Kelvin(K)": "K" } 
};

function initUnitCalc() {
    const typeSel = document.getElementById('unit-type');
    const fromVal = document.getElementById('unit-from-val');
    const toVal = document.getElementById('unit-to-val');
    const fromSel = document.getElementById('unit-from');
    const toSel = document.getElementById('unit-to');
    const swapBtn = document.getElementById('swap-unit');

    function populateSelects() {
        const type = typeSel.value;
        const keys = Object.keys(unitData[type]);
        fromSel.innerHTML = '';
        toSel.innerHTML = '';
        keys.forEach(k => {
            fromSel.add(new Option(k, k));
            toSel.add(new Option(k, k));
        });
        if (keys.length > 1) toSel.selectedIndex = 1;
        convertUnit();
    }

    function convertUnit() {
        const type = typeSel.value;
        const v = parseFloat(fromVal.value);
        if(isNaN(v)) {
            toVal.value = '';
            return;
        }

        const f = fromSel.value;
        const t = toSel.value;

        if (type === 'temp') {
            let inC = v;
            const source = unitData.temp[f];
            const target = unitData.temp[t];

            if (source === 'F') inC = (v - 32) * 5/9;
            else if (source === 'K') inC = v - 273.15;

            let res = inC;
            if (target === 'F') res = (inC * 9/5) + 32;
            else if (target === 'K') res = inC + 273.15;
            
            toVal.value = formatNumber((Math.round(res * 10000) / 10000).toString());
        } else {
            const inBase = v * unitData[type][f];
            const res = inBase / unitData[type][t];
            toVal.value = formatNumber((Math.round(res * 1000000) / 1000000).toString());
        }
    }

    typeSel.addEventListener('change', populateSelects);
    fromVal.addEventListener('input', convertUnit);
    fromSel.addEventListener('change', convertUnit);
    toSel.addEventListener('change', convertUnit);
    
    swapBtn.addEventListener('click', () => {
        const temp = fromSel.value;
        fromSel.value = toSel.value;
        toSel.value = temp;
        convertUnit();
    });

    populateSelects();
}
