jQuery(document).ready(() => {
    const el = jQuery('.m-big-numbers')

    const commaSeparateNumber = (num) => {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
    }

    if(el.length > 0){
        jQuery(window).scroll(function () {
            let scrollY = (window.pageYOffset || document.documentElement.scrollTop) + window.innerHeight
            let divPos = el.offset().top
    
            if (scrollY > divPos) {

                jQuery(window).unbind('scroll')

                el.find('.counter').each(function () {
                    var $this = jQuery(this)
                    jQuery({
                        Counter: 0
                    }).animate({
                        Counter: $this.text().replace(/,/g, '')
                    }, {
                        duration: 1000,
                        easing: 'swing',
                        step: function () {
                            $this.text(commaSeparateNumber(Math.floor(this.Counter)))
                        },
                        complete: function () {
                            $this.text(commaSeparateNumber(this.Counter))
                        }
                    })
                })
            }
        })
    }
    
})

