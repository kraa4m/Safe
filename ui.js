// Small interface helpers: show/hide password and back-to-top.
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('input[type="password"]').forEach(input => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'pw-toggle';
        button.textContent = 'Show password';
        button.addEventListener('click', () => {
            const hidden = input.type === 'password';
            input.type = hidden ? 'text' : 'password';
            button.textContent = hidden ? 'Hide password' : 'Show password';
        });
        (input.closest('.input-wrapper, .input-group') || input).after(button);
    });

    const top = document.createElement('button');
    top.type = 'button';
    top.className = 'to-top';
    top.setAttribute('aria-label', 'Back to top');
    top.textContent = '↑';
    top.hidden = true;
    top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.append(top);
    window.addEventListener('scroll', () => { top.hidden = window.scrollY < 300; }, { passive: true });
});
