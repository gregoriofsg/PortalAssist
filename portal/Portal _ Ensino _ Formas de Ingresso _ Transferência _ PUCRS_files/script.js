jQuery(document).ready(function ($) {
    $(".m-buttons.is-dropdown").on("click", function (event) {
        if ($(this).hasClass("disabled")) {
            return; // Impede a ativação se o botão estiver desabilitado
        }
        event.stopPropagation();
        var parent = $(this).closest(".m-buttons__dropdown");
        
        // Fecha outros dropdowns antes de abrir o novo
        $(".m-buttons__dropdown").not(parent).removeClass("active");
        
        // Alterna o estado do dropdown clicado
        parent.toggleClass("active");
    });
    
    // Fecha o dropdown ao clicar fora dele
    $(document).on("click", function (event) {
        if (!$(event.target).closest(".m-buttons__dropdown.active").length) {
            $(".m-buttons__dropdown").removeClass("active");
        }
    });
    
    // Fecha o dropdown ao sair do dropdown list
    $(".m-buttons__dropdown__list").on("mouseleave", function () {
        $(this).closest(".m-buttons__dropdown").removeClass("active");
    });
    
    // Ajusta a largura do dropdown para corresponder à largura do botão
    // $(".m-buttons__dropdown").each(function() {
    //     var button = $(this).find(".is-dropdown");
    //     var dropdownList = $(this).find(".m-buttons__dropdown__list");
    //     var buttonWidth = button.outerWidth();
    //     dropdownList.css("min-width", buttonWidth + "px");
    // });
    
    // // Ajusta a largura do dropdown ao redimensionar a janela
    // $(window).resize(function() {
    //     $(".m-buttons__dropdown").each(function() {
    //         var button = $(this).find(".is-dropdown");
    //         var dropdownList = $(this).find(".m-buttons__dropdown__list");
    //         var buttonWidth = button.outerWidth();
    //         dropdownList.css("min-width", buttonWidth + "px");
    //     });
    // });

});