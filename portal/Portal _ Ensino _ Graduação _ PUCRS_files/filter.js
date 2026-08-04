
jQuery(document).ready(($) => {
    $(".courses-gra .filters").click(function () {
        const filter = $(this).parent().find(".m-filter__dropdown")
        if (filter.is(":hidden")) {
            filter.show()
            filter.mouseleave(function () {
                filter.hide()
            })
        } else {
            filter.hide()
        }

    })

    $(".courses-gra .m-filter__dropdown ul li").click(function () {
        if ($(this).hasClass("m-filter__dropdown--item_active")) {
            $(this).removeClass("m-filter__dropdown--item_active")
        } else {
            $(this).addClass("m-filter__dropdown--item_active")
        }
    })

    $('.courses-gra .filters__data').on('apply.daterangepicker', function(ev, picker) {
        $(this).val(picker.startDate.format('MM/DD/YYYY') + ' - ' + picker.endDate.format('MM/DD/YYYY'));
    });

    $('.courses-gra .filters__data').on('cancel.daterangepicker', function(ev, picker) {
        $(this).val(''); // Limpa o campo ao cancelar
    });

    $('.courses-gra .filters__data').daterangepicker({
        "locale": {
            "format": "DD/MM/YYYY",
            "separator": " - ",
            "applyLabel": "Aplicar",
            "cancelLabel": "Cancelar",
            "fromLabel": "De",
            "toLabel": "até",
            "customRangeLabel": "Custom",
            "weekLabel": "W",
            "daysOfWeek": [
                "Dom",
                "Seg",
                "Ter",
                "Qua",
                "Qui",
                "Sex",
                "Sab"
            ],
            "monthNames": [
                "Janeiro",
                "Fevereiro",
                "Março",
                "Abril",
                "Maio",
                "Junho",
                "Julho",
                "Agosto",
                "Setembro",
                "Outubro",
                "Novembro",
                "Dezembro"
            ],
            "firstDay": 1
        },
        "startDate": moment(),
        "endDate": moment(),
        "opens": "center",
    }, function (start, end, label) {
    })

})
