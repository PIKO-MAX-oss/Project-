
async function fetchMarketData(symbol) {
  const url = `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=1h&limit=50`;
  const res = await fetch(url);
  const data = await res.json();
  return data.map(item => ({
    time: item[0],
    close: parseFloat(item[4])
  }));
}

function calculateSMA(data, period = 14) {
  let sma = [];
  for (let i = period - 1; i < data.length; i++) {
    const sum = data.slice(i - period + 1, i + 1).reduce((acc, val) => acc + val.close, 0);
    sma.push(sum / period);
  }
  return sma;
}

async function runSmartAnalysis() {
  const symbol = document.getElementById('assetSelector').value;
  const data = await fetchMarketData(symbol);
  const closes = data.map(d => d.close);
  const sma = calculateSMA(data);

  const lastPrice = closes[closes.length - 1];
  const lastSMA = sma[sma.length - 1];

  const prompt = `تحليل فني ذكي لرمز ${symbol}. السعر الحالي: ${lastPrice.toFixed(2)}, المتوسط المتحرك (SMA): ${lastSMA.toFixed(2)}. قدم إشارات شراء أو بيع مع شرح.`;

  const result = await fetchGPTAnalysis(prompt);
  document.getElementById('gptResult').innerHTML = `<p>${result}</p>`;

  drawChart(data);
}

async function fetchGPTAnalysis(prompt) {
  const response = await fetch("/api/gpt", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt })
  });

  const json = await response.json();
  return json.result || "حدث خطأ في التحليل.";
}

function drawChart(data) {
  const ctx = document.getElementById('marketChart').getContext('2d');
  const labels = data.map(d => new Date(d.time).toLocaleTimeString());
  const values = data.map(d => d.close);

  if (window.marketChart) window.marketChart.destroy();

  window.marketChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'سعر السوق',
        data: values,
        borderWidth: 2,
        borderColor: 'lime',
        backgroundColor: 'rgba(0,255,0,0.2)',
        tension: 0.3
      }]
    }
  });
}
