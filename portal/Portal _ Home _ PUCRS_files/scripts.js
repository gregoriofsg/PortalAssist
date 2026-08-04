jQuery(document).ready((jQuery) => {
  const el = jQuery('.m-destaque');
  el.each(function (k, v) {
    jQuery(this)
      .find('.owl-carousel')
      .owlCarousel({
        items: 1,
        loop: true,
        navText: ['', ''],
        nav: true,
        dots: true,
        // mouseDrag: false,
        autoplay: true,
        margin: 10,
      });
  });

  // Função para centralizar a div
  function centralizarDiv() {
    // Seleciona a div com as classes .m-destaque .owl-dots
    const $div = $('.m-destaque .owl-dots');

    // Obtém a largura e altura da div
    const divWidth = $div.outerWidth();
    const divHeight = $div.outerHeight();

    // Obtém a largura e altura da janela
    const windowWidth = $(window).width();
    const windowHeight = $(window).height();

    // Calcula a posição central
    const left = (windowWidth - divWidth) / 2;
    const top = (windowHeight - divHeight) / 2;

    // Aplica as posições calculadas à div
    $div.css({
      left: left + 'px',
      top: top + 'px',
    });
  }

  // Centraliza a div quando a página é carregada
  $(document).ready(centralizarDiv);

  // Centraliza a div quando a janela é redimensionada
  $(window).resize(centralizarDiv);
});
