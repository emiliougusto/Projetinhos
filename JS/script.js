const botoes = document.querySelectorAll('.btn-carrinho');
const mensagem = document.getElementById('mensagem-carrinho');
const mensagemTexto = document.getElementById('mensagem-texto');
const barra = document.querySelector('.barra-tempo');
const notificacoesContainer = document.getElementById('notificacoes-container');





document.addEventListener('DOMContentLoaded', function() {
    const carousel = document.getElementById('carousel');
    
    if (carousel) {
     
        const carouselInstance = new bootstrap.Carousel(carousel, {
            interval: 5000,        
            ride: 'carousel',      
            pause: 'hover',        
            wrap: true,            
            touch: true            
        });

 
        carousel.addEventListener('mouseenter', function() {
            carouselInstance.pause();
        });

 
        carousel.addEventListener('mouseleave', function() {
            carouselInstance.cycle();
        });

    }
});