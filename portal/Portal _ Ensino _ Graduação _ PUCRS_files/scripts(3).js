jQuery(document).ready(() => {
    const el2 = jQuery(".m-infos-seletivo .m-accordion");
    el2.each(function (k, accordion) {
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
})