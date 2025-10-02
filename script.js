// Acessibilidade
const root = document.documentElement;
document.getElementById('btn-contrast').addEventListener('click', ()=> 
    // Atualiza o atributo e o estado aria-pressed
    root.setAttribute('data-high-contrast', root.getAttribute('data-high-contrast')==='true'?'false':'true')
);
document.getElementById('btn-font').addEventListener('click', ()=> 
    root.setAttribute('data-large-font', root.getAttribute('data-large-font')==='true'?'false':'true')
);
document.getElementById('btn-spacing').addEventListener('click', ()=> 
    root.setAttribute('data-wide-spacing', root.getAttribute('data-wide-spacing')==='true'?'false':'true')
);

// Função para atualizar o aria-pressed (para melhor feedback visual e acessibilidade)
document.querySelectorAll('.controls button').forEach(button => {
    if (button.id.startsWith('btn-') && button.id !== 'btn-speak') {
        button.addEventListener('click', () => {
            const isPressed = button.getAttribute('aria-pressed') === 'true';
            button.setAttribute('aria-pressed', !isPressed);
        });
    }
});


// Leitura de voz
let speech; // variável global
let speaking = false;

const btnSpeak = document.getElementById('btn-speak');
const btnPause = document.createElement('button');
btnPause.id = 'btn-pause';
btnPause.innerText = 'Pausar/Retomar Leitura'; // Texto mais descritivo
btnPause.setAttribute('aria-label', 'Pausar ou Retomar a leitura do conteúdo principal');
btnPause.style.marginLeft = '0.5rem';
btnSpeak.parentNode.appendChild(btnPause);

btnSpeak.addEventListener('click', ()=>{
    if (speaking) return; // não iniciar múltiplas instâncias
    // Captura o texto do main content, excluindo o VLibras widget (se houver)
    const content = document.getElementById('maincontent').innerText;
    speech = new SpeechSynthesisUtterance(content);
    speech.lang = 'pt-BR';
    
    // Configura eventos para gerenciar o estado 'speaking'
    speech.onstart = () => { speaking = true; };
    speech.onend = () => { speaking = false; };
    speech.onerror = () => { speaking = false; console.error('Erro na síntese de voz.'); };

    window.speechSynthesis.cancel(); // Cancela qualquer leitura anterior
    window.speechSynthesis.speak(speech);
});

btnPause.addEventListener('click', ()=>{
    if (!speech || !window.speechSynthesis.speaking) return;
    
    if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        btnPause.innerText = 'Pausar Leitura';
    } else {
        window.speechSynthesis.pause();
        btnPause.innerText = 'Retomar Leitura';
    }
});


// Cálculo de risco
const form = document.getElementById('forecast-form');
const alertsList = document.getElementById('alerts');

form.addEventListener('submit', (e)=>{
  e.preventDefault();
  const rain = parseFloat(document.getElementById('rain').value)||0;
  const river = parseFloat(document.getElementById('river').value)||0;
  const drainage = parseInt(document.getElementById('drainage').value)||5;
  const score = (rain*1.5)+(river*20)-(drainage*5);
  
  let message = 'Risco baixo.';
  let riskClass = 'low-risk';

  if(score>60) {
    message='Risco ALTO de enchente. Aja imediatamente!';
    riskClass = 'high-risk';
  }
  else if(score>30) {
    message='Risco moderado. Monitore a situação de perto.';
    riskClass = 'moderate-risk';
  }
  
  // Adiciona a classe de risco para estilização visual
  alertsList.innerHTML = `<li class="${riskClass}">${message} (índice: ${Math.round(score)})</li>`;
});

// Mapbox
mapboxgl.accessToken = 'pk.eyJ1IjoiZGVtb3VzZXIiLCJhIjoiY2t2cG42d3BhMGFrcDJ2cGFjd3k0eXF0ayJ9.xZVY3Qz7aRfi6cL4Dc0XYA';
const map = new mapboxgl.Map({
  container:'map',
  style:'mapbox://styles/mapbox/streets-v12',
  center:[-46.6333,-23.5505],
  zoom:12
});
map.addControl(new mapboxgl.NavigationControl());
new mapboxgl.Marker({color:'red'})
.setLngLat([-46.6333,-23.5505])
.setPopup(new mapboxgl.Popup().setText("Centro de São Paulo - Ponto de Alerta")) // Texto do popup mais claro
.addTo(map);