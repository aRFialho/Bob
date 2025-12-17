const floatingWidget = document.getElementById('floating-widget');

floatingWidget.addEventListener('click', () => {
    window.electronAPI.openChat();
});

// Torna o widget clicável ao passar o mouse, e click-through ao sair
floatingWidget.addEventListener('mouseenter', () => {
    window.electronAPI.setIgnoreMouseEvents(false);
});

floatingWidget.addEventListener('mouseleave', () => {
    window.electronAPI.setIgnoreMouseEvents(true, { forward: true });
});