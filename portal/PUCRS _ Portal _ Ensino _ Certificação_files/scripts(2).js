jQuery(document).ready(() => {

  const el2 = jQuery('#espaco .m-tab')
  el2.each(function (k, tab) {
      jQuery(this).find('.m-tab__list__item a').click(function (e) {
          e.preventDefault()
          const self = jQuery(this)
          const item = self.closest('.m-tab__list__item')
          const current = self.closest('.m-tab').find('.m-tab__content:eq(' + self.attr('href') + ')')

          item.addClass('--active')
          item.siblings().removeClass('--active')

          if (current) {
              current.addClass('--active')
              current.siblings().removeClass('--active')
          }
      })

      jQuery(this).find('.m-tab__list__item:first a').trigger('click')
  })

  const el = jQuery(".m-slide-one");
  el.each(function (k, v) {
    jQuery(this)
      .find(".owl-carousel")
      .owlCarousel({
        loop: false,
        autoplay: false,
        navText: ["", ""],
        responsive: {
          0: {
            items: 1,
            dots: true,
            nav: false,
          },
          576: {
            items: 1,
            dots: true,
            nav: true,
          },
        },
      });
  });
});
