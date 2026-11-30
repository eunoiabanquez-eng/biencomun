(() => {
    'use strict';

    // 1. Filtros de estado (index.html)
    const botones = document.querySelectorAll('[data-filtro]');
    const items = document.querySelectorAll('[data-estado]');
    const vacio = document.getElementById('vacio');

    botones.forEach((boton) => {
        boton.addEventListener('click', () => {
            const filtro = boton.dataset.filtro;
            let visibles = 0;
            botones.forEach((b) => b.setAttribute('aria-pressed', String(b === boton)));
            items.forEach((item) => {
                const ver = filtro === 'todos' || item.dataset.estado === filtro;
                item.hidden = !ver;
                if (ver) visibles++;
            });
            if (vacio) vacio.hidden = visibles > 0;
        });
    });

    // 2. Formulario (nuevo.html)
    const form = document.getElementById('form-reporte');
    if (!form) return;

    const foto = form.elements.fot;
    const vista = document.getElementById('vista');
    const listo = document.getElementById('listo');

    // Vista previa de la foto
    foto.addEventListener('change', () => {
        const archivo = foto.files[0];
        vista.textContent = '';
        if (!archivo) return;

        if (!archivo.type.startsWith('image/') || archivo.size > 5 * 1024 * 1024) {
            foto.value = '';
            vista.textContent = 'Elige una imagen de menos de 5 MB.';
            return;
        }

        const img = new Image();
        img.alt = 'Vista previa de la foto elegida';
        img.width = 160;
        img.height = 120;
        img.src = URL.createObjectURL(archivo);
        img.onload = () => URL.revokeObjectURL(img.src);
        vista.append(img);
    });

    // Confirmación sin recargar la página
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const ref = 'BC-' + Math.floor(10000 + Math.random() * 90000);
        listo.querySelector('output').textContent = ref;
        form.hidden = true;
        listo.hidden = false;
        listo.focus();
    });
})();// Interacciones de tu recreación (JavaScript puro)
