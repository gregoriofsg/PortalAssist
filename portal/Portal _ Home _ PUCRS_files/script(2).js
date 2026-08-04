jQuery(document).ready(function($) {
    const el = jQuery('.m-showcase')
    
    function isMobile() {
        return window.innerWidth <= 768;
    }

    // Verifique se o Slick Carousel está carregado
    if (typeof $.fn.slick === 'undefined') {
        console.error('Slick Carousel não está carregado.');
        return;
    }
    
    // Verificar se for mobile
    if (!isMobile()) {
        // Inicializar o Slick Carousel
        $('.m-showcase__list').slick({
            infinite: false,
            slidesToShow: 4,
            slidesToScroll: 1,
            arrows: true,
            dots: false,
            responsive: [
                {
                    breakpoint: 1200,
                    settings: {
                        slidesToShow: 1,
                        slidesToScroll: 1,
                    }
                }
            ]
        });
    }
});