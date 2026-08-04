jQuery(document).ready(() => {
    const el = jQuery('#image_carousel .m-slide')
    el.each(function (k, v) {
        jQuery(this).find('.owl-carousel').owlCarousel({
            items:1,
            loop: false,
            dots: true,
            margin: 10,
            nav:false,
            autoplay:false,
        })
    })
})