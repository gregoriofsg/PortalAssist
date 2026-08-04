
jQuery(document).ready(($) => {
    const el = $('.m-featured-posts')
    el.each(function (k, v) {
        $(this).find('.owl-carousel').owlCarousel({
            loop: false,
            autoplay: true,
            navText: ["", ""],
            margin: 30,
            responsive: {
                0: {
                    items: 1,
                    dots: true,
                    nav: false,
                    autoWidth: false,
                    margin: 12,
                    stagePadding: 28,
                },
                576: {
                    items: 1,
                    dots: false,
                    nav: true,
                    autoWidth: true,
                }
            }
        })
    })
})
