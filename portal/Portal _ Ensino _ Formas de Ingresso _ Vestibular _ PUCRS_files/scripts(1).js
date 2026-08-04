jQuery(document).ready(() => {
  const el = jQuery(".m-cards.list-card-carousel");
  el.each(function (k, v) {
    const items = {
      xs: jQuery(this).data("items-xs") || 1,
      sm: jQuery(this).data("items-sm") || 1,
      lg: jQuery(this).data("items-lg") || 1,
    };
    jQuery(this)
      .find(".owl-carousel")
      .owlCarousel({
        loop: false,
        autoplay: false,
        navText: ["", ""],
        center: true,
        autoWidth: true,
        responsive: {
          0: {
            items: 1,
            margin: 40,
            nav: false,
            dots: true,
            center: false,
            autoWidth: false,
          },
          576: {
            items: items.sm,
            margin: 40,
            dots: false,
            nav: true,
            stagePadding: 70,
            center: true,
          },
          768: {
            items: 2,
            margin: 40,
            dots: false,
            nav: true,
            center: false,
            stagePadding: 150,
          },
          992: {
            items: 2,
            margin: 40,
            center: false,
            dots: false,
            nav: true,
            stagePadding: 0,
          },
          1200: {
            items: 3,
            margin: 40,
            dots: false,
            center: false, 
            nav: true,
          },
        },
      });
  });
});
