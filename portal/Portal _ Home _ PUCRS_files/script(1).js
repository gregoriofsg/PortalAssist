jQuery(document).ready(() => {
    const el = jQuery('.m-cards')
    el.each(function (k, v) {

        const items = {
            xs: jQuery(this).data('items-xs') || 1,
            sm: jQuery(this).data('items-sm') || 1,
            lg: jQuery(this).data('items-lg') || 1
        }

        jQuery(this).find('.owl-carousel').owlCarousel({
            loop: false,
            autoplay: false,
            navText: ["", ""],
            responsive: {
                0: {
                    items: items.xs,
                    margin: 40,
                    nav: false,
                    dots: true,
                    stagePadding: 70,
                },
                576: {
                    items: items.sm,
                    margin: 40,
                    dots: false,
                    nav: true,
                    stagePadding: 70,
                },
                1200: {
                    items: items.lg,
                    margin: 40,
                    dots: false,
                    nav: true,
                    stagePadding: 0,
                }
            }

        })
    })
})