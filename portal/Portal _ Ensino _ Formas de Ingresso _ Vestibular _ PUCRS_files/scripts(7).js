jQuery(document).ready(($) => {

    jQuery(".m-modal-close").click(function (e) {
        e.preventDefault()
        jQuery(this).closest('.m-modal').css('display', 'none')
        jQuery(".m-botao-flutante").removeClass('--active')
        jQuery('body').css('height', '')
        jQuery('body').removeClass('overlay')
    })

    $("#container-floating").hover(function () {
        self = $(this)
        self.addClass("container-floating--active")
        $("#floating-button").on("click", function () {
            self.removeClass("container-floating--active")
        })

    }, function () {
        $(this).removeClass("container-floating--active")
    }
    )

    $(".nds").hover(function () {
        $(this).addClass("nds--active")
    }, function () {
        $(this).removeClass("nds--active")
    }
    )

    $(window).scroll(function() {
        var scrollPos = $(window).scrollTop(); // Captura a posição do scroll
        
        if (scrollPos > 200) { // Quando o scroll ultrapassar 100px
            $('#container-floating .title').addClass('title-scroll'); // Adiciona a classe ao elemento alvo
        } else {
            $('#container-floating .title').removeClass('title-scroll'); // Remove a classe quando o scroll for menor que 100px
        }
    });

    // $("#floating-button").hover(function () {
    //     $(this).removeClass("floating-button--active")
    // }, function () {
    //     $(this).addClass("floating-button--active")
    // }
    // )

    jQuery(".botao-form").click(function (e) {
        e.preventDefault()
        jQuery(this).addClass('--active')
        jQuery('body').addClass('overlay')
        jQuery('body').css('height', 'unset !important')
        jQuery("#modal-botao-flutuante").css('display', 'block')
    })


})