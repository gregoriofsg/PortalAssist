jQuery('[data-toggle="tooltip"]').tooltip();
jQuery(document).ready(($) => {
    const el = $('.courses-gra .m-cards__list');
    
    el.each(function (k, list) {
        var form = $(this).closest('.m-cards-list-block').find('form'),
            pagination = $(this).find('[data-pagination]'),
            total_pages = $(this).find('#pages_query').val(),
            posts_results = $(this).find('#posts_results').val(),
            page_size = pagination.data('page_size'),
            page = 1; 

        pagination.click(function(e){
            e.preventDefault();
            page++;
            load(page);
        });  

        form.on('submit', function(e){
            e.preventDefault();
        });

        jQuery('button[name="clear"]').click(function(e){
            e.preventDefault();
            form.find('input:checkbox').prop('checked', false);
            form.find('input:radio').prop('checked', false);
            form.find(":input:not(.tax):not(:checkbox):not(:radio)").val('');
            form.find('option[value="relevancia"]').prop('disabled', true)
            updateURL({});
            page = 1;
            load(1);
            form.find('select[name="ordem"]').val('a-z');
        }); 
   
        form.find('button[name="clear-filters"]').click(function(e){
            e.preventDefault();
            jQuery(".sidebar-filters").find('input:checkbox').prop('checked', false);
            jQuery(".sidebar-filters").find('input:radio').prop('checked', false);
            jQuery(".sidebar-filters").find(":input:not(.tax):not(:checkbox):not(:radio)").val('');
            updateURL({});
            page = 1;
            load(1);
        });

        form.find(".m-filter__search__submit").click(function(e){
            e.preventDefault();

            form.find('input:checkbox').prop('checked', false);
            form.find('input:radio').prop('checked', false);
            form.find(":input:not(.tax):not(:checkbox):not(:radio):not(.m-filter__search)").val('');
            const searchInput = form.find('input[name="q"]').val().trim();
            if (searchInput) {
                form.find('select[name="ordem"]').val('relevancia');
            } else {
                form.find('select[name="ordem"]').val('a-z');
            }
            form.find('option[value="relevancia"]').removeAttr('disabled')
            
            page = 1;
            load(page);
        })

        form.find('input, select').change(function(e){ 
            page = 1;

            //if input is input name q
            if($(this).attr('name') == 'q'){
                //clear all 
                form.find('input:checkbox').prop('checked', false);
                form.find('input:radio').prop('checked', false);
                form.find(":input:not(.tax):not(:checkbox):not(:radio):not(.m-filter__search)").val('');
                form.find('select[name="ordem"]').val('relevancia');
                form.find('option[value="relevancia"]').removeAttr('disabled')
            }
            
            load(page);
        });          
  


        function load(page) {
            el.find('.loader').css('display','block');
            el.find('.results-information').css('display','none');
            el.find('.carregar-mais').css('display','none');
            // jQuery(".sidebar-filters .m-accordion").each(function() {
            //     jQuery(this).removeClass("filter-disabled")
            // });
            // jQuery(".sidebar-filters .sidebar-filters__clear button").css("filter","unset");
            // jQuery(".sidebar-filters .sidebar-filters__clear button").css("pointer-events","unset");
            jQuery(".no-results").css("display","none");

            if(page == 1){
                el.find('.m-cards__list__list').slideUp();
            }

            total_pages = el.find('#pages_query').val();
            
             // Construir os parâmetros de filtro corretamente, incluindo checkboxes múltiplos
             var filterParams = {};

             form.find('input, select').each(function() {
                 const input = $(this);
                 const name = input.attr('name');
 
                 if(name) {
                    const cleanName = name.replace('[]', ''); // Remove o [] dos nomes
                    if (input.is(':checkbox')) {
                        // Checkboxes múltiplos com o mesmo nome
                        if (input.is(':checked')) {

                            if (cleanName === 'modalidade' || cleanName === 'unidade') {
                                if (!filterParams[cleanName]) {
                                    filterParams[cleanName] = [];
                                }
                                filterParams[cleanName].push(input.attr('id')); // Usa o id
                            } else {
                                if (!filterParams[cleanName]) {
                                    filterParams[cleanName] = [];
                                }
                                filterParams[cleanName].push(input.val());
                            }

                        }
                    } else if (input.is(':radio')) {
                        if (input.is(':checked')) {
                             
                            if (!filterParams[cleanName]) {
                                filterParams[cleanName] = [];
                            }
                            filterParams[cleanName].push(input.val());
                            
                        }
                    } else if (input.val()) {
                        // Se o nome for "taxonomy", ignore-o
                        if (cleanName !== 'taxonomy') {
                            filterParams[cleanName] = input.val();
                        }
                    }
                 }
             });
 
             // Transformar os arrays em strings separadas por vírgula
             for (const key in filterParams) {
                 if (Array.isArray(filterParams[key])) {
                     filterParams[key] = filterParams[key].join(',');
                 }
             }
             updateURL(filterParams);
            
            jQuery.ajax({
                type: 'POST',
                url: __theme.ajaxurl,
                data: form.serialize() + "&action=courses_ajax&security=" + $(el).data('security') + '&page_size=' + page_size + '&page=' + page,                
                success: function (response) {
                    var elementoHtml = $(response);
                    
                    //adiciona as badges dinamicas aos cards do ajax
                    elementoHtml.find('#bacharelado').each(function() {
                        if(el.find('input[name="bacharelado-src"]').val() == "") {
                            $(this).remove()
                        }else {
                            $(this).attr('src', el.find('input[name="bacharelado-src"]').val());
                        }
                    });

                    elementoHtml.find('#licenciatura').each(function() {
                        if(el.find('input[name="licenciatura-src"]').val() == "") {
                            $(this).remove()
                        }else {
                            $(this).attr('src', el.find('input[name="licenciatura-src"]').val());
                        }
                    });

                    elementoHtml.find('#tecnologo').each(function() {
                        if(el.find('input[name="tecnologo-src"]').val() == "") {
                            $(this).remove()
                        }else {
                            $(this).attr('src', el.find('input[name="tecnologo-src"]').val());
                        }
                    });

                    if(page > 1){
                        el.find('.m-cards__list__list').append(elementoHtml);
                    }else{
                        el.find('.m-cards__list__list').html(elementoHtml);
                        el.find('.m-cards__list__list').slideDown();
                    }              
                    
                    el.find('.loader').css('display','none');
                    
                    total_pages = el.find('#pages_query').val();
                    posts_results = el.find('#posts_results').val();

                    el.find('.results-information').css('display','block');
                    el.find("#results-posts").text(posts_results ? posts_results : 0);

                    if(posts_results) {
                        // jQuery(".sidebar-filters .m-accordion").each(function() {
                        //     jQuery(this).removeClass("filter-disabled");
                        // });
                        // jQuery(".sidebar-filters .sidebar-filters__clear button").css("filter","unset");
                        // jQuery(".sidebar-filters .sidebar-filters__clear button").css("pointer-events","unset");
                        // jQuery("select[name='ordem']").prop('disabled', false);
                        jQuery(".no-results").css("display","none");

                    } else {
                        // jQuery(".sidebar-filters .m-accordion").each(function() {
                        //     jQuery(this).addClass("filter-disabled");
                        //     jQuery(this).children().each(function() {
                        //         jQuery(this).removeClass("--active")
                        //     })
                        // });
                        // jQuery(".sidebar-filters .sidebar-filters__clear button").css("filter","grayscale(100) opacity(0.5)");
                        // jQuery(".sidebar-filters .sidebar-filters__clear button").css("pointer-events","none");
                        // jQuery("select[name='ordem']").prop('disabled', true);
                        
                        jQuery(".no-results").css("display","block");
                        el.find('.carregar-mais').css('display','none');
                    }

                    if(total_pages > 1){
                        el.find('.carregar-mais').css('display','block');
                    }

                    if(page >= total_pages){
                        el.find('.carregar-mais').css('display','none');
                    }
                    jQuery('[data-toggle="tooltip"]').tooltip();
                },
                error: function(xhr, textStatus, error){
                    console.log(xhr.statusText);
                    console.log(textStatus);
                    console.log(error);
                }
            });
        }

        // Função para atualizar a URL com os parâmetros de filtro
        function updateURL(params) {
            var newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
            var queryString = $.param(params); // Usa .param para gerar a querystring
            queryString = queryString.replace(/%2C/g, ',').replace(/%20/g, '-');

            if (queryString) {
                newUrl += '?' + queryString;
            }

            history.pushState(null, '', newUrl);
        }

        // Aplicar filtros na inicialização, se existirem na URL
        jQuery(window).on('load', function() {
            var params = new URLSearchParams(window.location.search);
            params.forEach((value, key) => {
                let input = form.find(`[name="${key}"]`);
                // Se não encontrar com o nome limpo, tenta encontrar com []
                if (input.length === 0) {
                    input = form.find(`[name="${key}[]"]`);
                }

                if (input.is(':checkbox') || input.is(':radio')) {
                    // Para checkboxes, garantir que todos os valores sejam aplicados corretamente
                    const values = value.split(',');
                    values.forEach(val => {
                        if (key === 'unidade') {
                            form.find(`#${val}`).prop('checked', true); // Marca o input com base no id
                        } else {
                            input.filter(`[value="${val}"]`).prop('checked', true);
                        }
                    });
                } else if (key === 'turno') {
                    // Se for o turno, dividimos os valores por "-"
                    const turnos = value.split('-');
                    turnos.forEach(t => {
                        form.find(`#${t}`).prop('checked', true); // Marca manhã, tarde, noite
                    });
                } else {
                    input.val(value);
                }
            });
            if ([...params].length) {
                load(1);
            }
        });
    });
});
