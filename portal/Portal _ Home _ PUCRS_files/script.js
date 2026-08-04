
jQuery(document).ready(() => {
    const el = jQuery('.m-slideshow')
    el.each(function (k, v) {
        jQuery(this).find('.owl-carousel').owlCarousel({
            items:1,
            margin:0,
            loop: true,
            dots: true,
            nav:false,
            autoplay:true,
        })
    })

    function adjustSlideshowItemsHeight() {
        if (window.matchMedia('(max-width: 1200px)').matches) {
            jQuery('.m-slideshow').each(function () {
                const $contents = jQuery(this).find('.m-slideshow__content');
                $contents.css('min-height', 'auto');

                let maxHeight = 0;
                $contents.each(function () {
                    maxHeight = Math.max(maxHeight, jQuery(this).outerHeight());
                });

                $contents.css('min-height', maxHeight);
            });
        } else {
            jQuery('.m-slideshow .m-slideshow__content').css('min-height', '');
        }
    }

    jQuery(window).on('load resize', function () {
        setTimeout(adjustSlideshowItemsHeight, 100);
    });
})


