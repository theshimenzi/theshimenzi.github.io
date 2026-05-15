const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
const heroBanner = document.getElementById('hero');
const expoGrid = document.getElementById('expo-grid');
const reservationForm = document.getElementById('reservation-form');
const formStatus = document.getElementById('form-status');

// Mobilní menu
if (burger && menu) {
    burger.addEventListener('click', () => {
        menu.classList.toggle('active');
    });
}

// Funkcionalita FAQ (Zobrazování odpovědí)
const faqButtons = document.querySelectorAll('.faq-q');
faqButtons.forEach(button => {
    button.addEventListener('click', () => {
        const faqItem = button.closest('.faq-item');
        faqItem.classList.toggle('active');
    });
});

let allExhibitions = [];

function loadCarouselFromCSV() {
    if (!heroBanner || !allExhibitions || allExhibitions.length === 0) return;
    const dotsContainer = heroBanner.querySelector('.carousel-dots');
    if (!dotsContainer) return;

    // Vyčistíme případné staré slidy
    heroBanner.querySelectorAll('.carousel-slide').forEach(slide => slide.remove());
    dotsContainer.innerHTML = '';

    // Změna: Chceme vzít indexy 0, 1 a 2 (první 3 expozice)
    const indicesToLoad = [0, 1, 2];

    indicesToLoad.forEach((idx, i) => {
        // Zkontrolujeme, jestli taková expozice v poli vůbec existuje
        if (allExhibitions[idx]) {
            const slide = document.createElement('div');
            // První slide dostane třídu 'active', aby byl hned vidět
            slide.className = `carousel-slide ${i === 0 ? 'active' : ''}`;
            slide.innerHTML = `
                <img src="${allExhibitions[idx].obrazek}" alt="${allExhibitions[idx].nazev}">
                <div class="slide-caption">${allExhibitions[idx].nazev}</div>
            `;
            // Vložíme před navigační tečky
            heroBanner.insertBefore(slide, dotsContainer);

            // Přidáme navigační tečku
            const dot = document.createElement('span');
            dot.className = `dot ${i === 0 ? 'active' : ''}`;
            dotsContainer.appendChild(dot);
        }
    });

    let currentSlide = 0;
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.dot');

    // Pokud máme jen jeden slide nebo žádný, nemá smysl zapínat interval
    if (slides.length <= 1) return;

    setInterval(() => {
        slides[currentSlide].classList.remove('active');
        dots[currentSlide].classList.remove('active');
        // Přepne na další, pokud je na konci, vrátí se na začátek
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
    }, 9000);
}

// Vytváření karet expozice
function createExpoCard(expo) {
    const box = document.createElement('div');
    box.className = 'expo-box';
    box.innerHTML = `
        <img src="${expo.obrazek}" alt="${expo.nazev}" class="expo-img">
        <div class="expo-hover">
            <h3>${expo.nazev}</h3>
            <p>${expo.popis}</p>
        </div>
    `;
    return box;
}

// Odpočet
const targetDate = new Date('May 15, 2026 23:59:00').getTime();
setInterval(() => {
    const odpocetElement = document.getElementById('grid-odpocet');
    if (!odpocetElement) return;
    const distance = targetDate - Date.now();
    if (distance < 0) {
        odpocetElement.textContent = 'VÝSTAVA ZAHÁJENA!';
        return;
    }
    const d = Math.floor(distance / 86400000);
    const h = Math.floor((distance % 86400000) / 3600000);
    const m = Math.floor((distance % 3600000) / 60000);
    const s = Math.floor((distance % 60000) / 1000);
    odpocetElement.textContent = `${d}d ${h}h ${m}m ${s}s`;
}, 1000);

// Načtení dat expozic
function loadExhibitions() {
    if (!expoGrid) return;
    fetch('api.php')
        .then(res => res.json())
        .then(data => {
            allExhibitions = [...data];
            loadCarouselFromCSV();
            const rhinoIdx = data.findIndex(e => e.nazev.toLowerCase().includes('nosoro'));
            if (rhinoIdx !== -1) data.push(data.splice(rhinoIdx, 1)[0]);

            expoGrid.innerHTML = '';
            data.forEach((expo, i) => {
                if (i === 1) {
                    const cb = document.createElement('div');
                    cb.className = 'expo-box countdown-grid-box';
                    cb.innerHTML = `<h3>Nová výstava za:</h3><div id="grid-odpocet">...</div>`;
                    expoGrid.appendChild(cb);
                }
                expoGrid.appendChild(createExpoCard(expo));
            });
        });
}

// Odeslání formuláře
if (reservationForm) {
    reservationForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(reservationForm);

        fetch(reservationForm.action, {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json' }
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    formStatus.textContent = `Rezervace úspěšná! Datum: ${data.date}, čas: ${data.time}`;
                    formStatus.className = 'form-status success';
                    reservationForm.reset();
                } else {
                    formStatus.textContent = data.errors.join(' ');
                    formStatus.className = 'form-status error';
                }
            })
            .catch(() => {
                formStatus.textContent = 'Při odesílání došlo k chybě. Zkuste to znovu.';
                formStatus.className = 'form-status error';
            });
    });
}

window.addEventListener('DOMContentLoaded', loadExhibitions);