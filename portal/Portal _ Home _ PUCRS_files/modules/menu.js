export default (function ($) {
    $(document).ready(() => {

        $('.m-menu-burguer').on('click', function (e) {
            e.preventDefault()
            if ($('.m-menu').hasClass('--active')) {
                $(this).removeClass('--active')
                $('.m-menu').removeClass('--active')
                $('body').removeClass('overlay')
            } else {
                $(this).addClass('--active')
                $('.m-menu').addClass('--active')
                $('body').addClass('overlay')
            }
        })

        $('.m-menu .menu-item-has-children').click(function (e) {
            e.stopPropagation()
            const item = $(this)

            if (item.hasClass('--active')) {
                item.removeClass('--active')
                item.find('.m-submenu').removeClass('m-submenu--active')
            } else {
                item.addClass('--active')
                item.siblings().removeClass('--active')

                if (item.data('image')) {
                    item.find('.m-submenu').css('background-image', 'url(' + item.data('image') + ')')
                }
                item.find('.m-submenu').addClass('m-submenu--active')
                item.siblings().find('.m-submenu').removeClass('m-submenu--active')

                item.parent().parent().parent().parent().on("mouseleave",function () {
                    item.removeClass('--active')
                    item.find('.m-submenu').removeClass('m-submenu--active')
                })
            }
        })

        $('.m-menu  .m-submenu .sub-menu-close').on('click', function (e) {
            $(this).closest('.m-.menu-item').removeClass('--active')
        })

        $('.m-menu .m-submenu li h5').on('click', function (e) {
            $(this).next().toggleClass('--active')
        })

    })

    $(window).resize(() => {
        if ($(window).width() > 1200) {
            $('body').removeClass('overlay')
        } else {
            if ($('.m-menu').hasClass('--active')) {
                $('body').addClass('overlay')
            }
        }
    })

}(jQuery))
