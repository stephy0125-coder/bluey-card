document.addEventListener('DOMContentLoaded', () => {
    const card = document.getElementById('card');
    const rsvpForm = document.getElementById('rsvp-form');
    const confirmationMessage = document.getElementById('confirmation-message');
    const intro = document.getElementById('bluey-intro');

    const cardFront = card.querySelector('.card-front');
    const cardBack = card.querySelector('.card-back');

    // Safari/iOS fix: backface-visibility is unreliable on mobile Safari,
    // so we toggle visibility at the animation midpoint (400ms of 800ms).
    cardBack.style.visibility = 'hidden';

    let flipTimer;

    // 1. Lógica para abrir/cerrar la tarjeta al hacer click
    card.addEventListener('click', function(e) {
        // Evitamos que se abra si hacemos click en el botón interno de la trasera
        if (e.target.closest('.scroll-btn')) return;

        clearTimeout(flipTimer);
        const isOpening = !this.classList.contains('open');
        this.classList.toggle('open');

        if (isOpening) {
            // At midpoint of flip, hide front and reveal back
            flipTimer = setTimeout(() => {
                cardFront.style.visibility = 'hidden';
                cardBack.style.visibility = 'visible';
            }, 400);
            intro.currentTime = 0;
            intro.play();
        } else {
            // At midpoint of flip back, hide back and reveal front
            flipTimer = setTimeout(() => {
                cardBack.style.visibility = 'hidden';
                cardFront.style.visibility = 'visible';
            }, 400);
            intro.pause();
            intro.currentTime = 0;
        }
    });

    // 2. Enviar Formulario → Google Sheets + Email
    rsvpForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = rsvpForm.querySelector('.submit-btn');
        submitBtn.textContent = 'Enviando... 🐾';
        submitBtn.disabled = true;

        const formData = {
            nombre:       document.getElementById('name').value,
            asistencia:   document.querySelector('input[name="attendance"]:checked')?.value || '',
            acompanantes: document.getElementById('acompanantes').value || ''
        };

        if (formData.asistencia === 'no') {
            formData.acompanantes = '0';
        }

        if (!formData.nombre || !formData.asistencia || !formData.acompanantes) {
            alert('Por favor completa todos los campos antes de enviar.');
            submitBtn.textContent = 'Enviar Confirmación';
            submitBtn.disabled = false;
            return;
        }

        try {
            await fetch('https://script.google.com/macros/s/AKfycbwL8DVcEYeoGvoWAJzKpIbEUVoEZ3IQRXKQagtqU9ha3CFZiKLnGVBIS2vHNiw-NgVrdQ/exec', {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            rsvpForm.classList.add('hidden');
            confirmationMessage.classList.remove('hidden');
            window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });

        } catch (err) {
            submitBtn.textContent = 'Enviar Confirmación';
            submitBtn.disabled = false;
            alert('Hubo un error. Por favor intenta de nuevo.');
        }
    });
});

// 3. Función global para hacer scroll suave hasta la sección RSVP
function scrollToRSVP() {
    const rsvpSection = document.getElementById('rsvp');
    rsvpSection.scrollIntoView({ behavior: 'smooth' });
}

// 4. Custom select dropdown
(function () {
    const select = document.getElementById('acompanantes-select');
    const btn = select.querySelector('.custom-select-btn');
    const list = select.querySelector('.custom-select-list');
    const text = select.querySelector('.custom-select-text');
    const hidden = select.querySelector('input[type="hidden"]');

    const wrapper = document.querySelector('.rsvp-wrapper');

    btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const isOpening = !select.classList.contains('open');
        select.classList.toggle('open');
        wrapper.classList.toggle('chars-down', isOpening);
    });

    list.querySelectorAll('li').forEach(function (item) {
        item.addEventListener('click', function () {
            list.querySelectorAll('li').forEach(li => li.classList.remove('selected'));
            item.classList.add('selected');
            text.textContent = item.textContent;
            hidden.value = item.dataset.value;
            select.classList.remove('open');
            wrapper.classList.remove('chars-down');
        });
    });

    document.addEventListener('click', function () {
        select.classList.remove('open');
        wrapper.classList.remove('chars-down');
    });
})();
