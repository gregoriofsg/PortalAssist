jQuery(document).ready(() => {
  const el = jQuery(".courses-gra .header-cursos .m-accordion");
  el.each(function (k, accordion) {
    jQuery(this)
      .find(".m-accordion__item")
      .click(function (e) {
        e.preventDefault();
        const self = jQuery(this);
        if (self.hasClass("--active")) {
          self.removeClass("--active");
        } else {
          self.addClass("--active");
        }

        if (jQuery(accordion).data("close") === "all") {
          self.siblings().removeClass("--active");

        //   jQuery("html, body").animate(
        //     {
        //       scrollTop: self.offset().top - 20,
        //     },
        //     500
        //   );
        }
      });
  });

  const el2 = jQuery(".courses-gra .sidebar-filters .m-accordion");
  el2.each(function (k, accordion) {
    jQuery(this)
      .find(".m-accordion__item__title")
      .click(function (e) {
        e.preventDefault();
        const self = jQuery(this).parent();
        if (self.hasClass("--active")) {
          self.removeClass("--active");
        } else {
          self.addClass("--active");
        }

        // if (jQuery(accordion).data("close") === "all") {
        //   self.siblings().removeClass("--active");

        // //   jQuery("html, body").animate(
        // //     {
        // //       scrollTop: self.offset().top - 20,
        // //     },
        // //     500
        // //   );
        // }
      });
  });
});
