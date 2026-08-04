jQuery('[data-toggle="tooltip"]').tooltip()
jQuery(document).ready(($) => {
    $('.mba-list .m-cards__list').each(function (k, list) {
        var $list = $(list)
        var form = $list.closest('.m-cards-list-block').find('form'),
        pagination = $list.find('[data-pagination]'),
        total_pages = $list.find('#pages_query').val(),
        posts_results = $list.find('#posts_results').val(),
        page_size = pagination.data('page_size'),
        page = 1

        pagination.click(function(e){
            e.preventDefault()
            page++;
            load(page)
        })  

        form.find(".m-filter__search__submit").click(function(e){
            e.preventDefault();

            form.find('input:checkbox').prop('checked', false);
            form.find('input:radio').prop('checked', false);
            form.find(":input:not(.tax):not(:checkbox):not(:radio):not(.m-filter__search)").val('');

            form.find('select[name="ordem"]').val('relevancia');

            page = 1;
            load(page);
        })

        form.on('submit', function(e){
            e.preventDefault();
        })
  
        form.find('button[name="clear"]').click(function(e){
            e.preventDefault();
            form.find('input:checkbox').prop('checked', false);
            form.find('input:radio').prop('checked', false);
            form.find(":input:not(.tax):not(:checkbox):not(:radio)").val('');
            form.find('option[value="relevancia"]').prop('disabled', true)

            var isDate = form.find('input[name="meta"]').val() == '1' ? true : false;

            updateURL({});
            page = 1;
            load(1);

            if(!isDate) {
                form.find('select[name="ordem"]').val('a-z');
            } else {
                form.find('select[name="ordem"]').val('inicio-aulas');
            }

            
        }) 

        form.find('button[name="clear-filters"]').click(function(e){
            e.preventDefault();
            jQuery(".sidebar-filters").find('input:checkbox').prop('checked', false);
            jQuery(".sidebar-filters").find('input:radio').prop('checked', false);
            jQuery(".sidebar-filters").find(":input:not(.tax):not(:checkbox):not(:radio)").val('');
            updateURL({});
            page = 1;
            load(1);

        });

        function atualizarTurno() {
            let combinacoes = [];
    
            // Verificar checkboxes selecionados e adicionar à lista de combinações
            if ($('#manha').is(':checked')) {
                combinacoes.push('manha');
            }
            if ($('#tarde').is(':checked')) {
                combinacoes.push('tarde');
            }
            if ($('#noite').is(':checked')) {
                combinacoes.push('noite');
            }
    
            // Gerar a string de combinação
            let resultado = '';
            if (combinacoes.length === 1) {
                resultado = combinacoes[0];
            } else if (combinacoes.length === 2) {
                resultado = combinacoes.join('-');
            } else if (combinacoes.length === 3) {
                resultado = 'manha-tarde-noite';
            }
    
            // Atualizar o valor do input hidden
            $('#turno').val(resultado);
        }

        function atualizarInscricoes() {
            let combinacoes = [];
    
            // Verificar checkboxes selecionados e adicionar à lista de combinações
            if ($('#abertas').is(':checked')) {
                combinacoes.push('abertas');
            }
            if ($('#encerradas').is(':checked')) {
                combinacoes.push('encerradas');
            }
            // Gerar a string de combinação
            let resultado = '';
            if (combinacoes.length === 1) {
                resultado = combinacoes[0];
            } else if (combinacoes.length === 2) {
                resultado = 'todas';
            }
            // Atualizar o valor do input hidden
            $('#inscricoes').val(resultado);
        }

  
        form.find('input, select').change(function(e){ 
            page = 1;

            //if input is input name q
            if($(this).attr('name') == 'q'){
                //clear all 
                form.find('input:checkbox').prop('checked', false);
                form.find('input:radio').prop('checked', false);
                form.find(":input:not(.tax):not(:checkbox):not(:radio):not(.m-filter__search)").val('');
                form.find('option[value="relevancia"]').removeAttr('disabled')

                form.find('select[name="ordem"]').val('relevancia');
            }

            load(page)
        })          
  
        function load(page) {
            atualizarInscricoes();
            $list.find('.loader').css('display','block')
            $list.find('.results-information').css('display','none')
            $list.find('.carregar-mais').css('display','none')

            // jQuery(".sidebar-filters .m-accordion").each(function() {
            //     jQuery(this).removeClass("filter-disabled")
            // })
            // jQuery(".sidebar-filters .sidebar-filters__clear button").css("filter","unset");
            // jQuery(".sidebar-filters .sidebar-filters__clear button").css("pointer-events","unset");
            // jQuery("select[name='ordem']").prop('disabled', false);

            jQuery(".no-results").css("display","none");
            if(page == 1){
                $list.find('#m-cards__list__list-'+form.attr('id')).slideUp()
            }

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
                        if (cleanName === 'unidade' || cleanName === 'modalidade') {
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
                           if (cleanName === 'unidade') {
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
                   } else if (input.val()) {
                       // Se o nome for "taxonomy", ignore-o
                       if (cleanName !== 'taxonomy' && cleanName !== 'meta' && cleanName !== 'types') {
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

            // console.log(__theme.ajaxurl)
            // console.log(form.serialize() + "&action=mba_list_ajax&security=" + $(el).data('security') + '&page_size=' + page_size + '&page=' + page)
            jQuery.ajax({
                type: 'POST',
                url: __theme.ajaxurl,
                data: form.serialize() + "&action=mba_list_ajax&security=" + $list.data('security') + '&page_size=' + page_size + '&page=' + page ,
                success: function (response) {

                    var elementoHtml = $(response);
                    
                    //adiciona as badges dinamicas aos cards do ajax
                    elementoHtml.find('#certificado-pucrs').each(function() {
                        if($list.find('input[name="certificado-pucrs-src"]').val() == "") {
                            $(this).remove()
                        }else {
                            $(this).attr('src', $list.find('input[name="certificado-pucrs-src"]').val());
                            $(this).attr('title', "Certificado PUCRS");
                        }
                    });
                    elementoHtml.find('#aulas-online').each(function() {
                        if($list.find('input[name="aulas-online-src"]').val() == "") {
                            $(this).remove()
                        }else {
                            $(this).attr('src', $list.find('input[name="aulas-online-src"]').val());
                            $(this).attr('title', "Aulas Online");
                        }
                    }); 
                    elementoHtml.find('#aulas-presenciais').each(function() {
                        if($list.find('input[name="aulas-presenciais-src"]').val() == "") {
                            $(this).remove()
                        }else {
                            $(this).attr('src', $list.find('input[name="aulas-presenciais-src"]').val());
                            $(this).attr('title', "Aulas Presenciais");

                        }
                    });
                    elementoHtml.find('#reconhecido-mec').each(function() {
                        if($list.find('input[name="reconhecido-mec-src"]').val() == "") {
                            $(this).remove()
                        }else {
                            $(this).attr('src', $list.find('input[name="reconhecido-mec-src"]').val());
                            $(this).attr('title', "Reconhecido pelo MEC");

                        }
                    });
                    elementoHtml.find('#vagas-restantes').each(function() {
                        if($list.find('input[name="vagas-restantes-src"]').val() == "") {
                            $(this).remove()
                        }else {
                            $(this).attr('src', $list.find('input[name="vagas-restantes-src"]').val());
                            $(this).attr('title', "Vagas Restantes");
                        }
                    });

                    if(page > 1){
                        $list.find('#m-cards__list__list-'+form.attr('id')).append(elementoHtml)
                    }else{
                        $list.find('#m-cards__list__list-'+form.attr('id')).html(elementoHtml)
                        $list.find('#m-cards__list__list-'+form.attr('id')).slideDown()
                    }              

                    $list.find('.loader').css('display','none')
  
                    total_pages = $list.find('#pages_query').val()
                    posts_results = $list.find('#posts_results').val()
                    $list.find('.results-information').css('display','block')
                    $list.find("#results-posts").text(posts_results ? posts_results : 0 )

                    if(posts_results) {
                        // jQuery(".sidebar-filters .m-accordion").each(function() {
                        //     jQuery(this).removeClass("filter-disabled")
                        // })
                        // jQuery(".sidebar-filters .sidebar-filters__clear button").css("filter","unset");
                        // jQuery(".sidebar-filters .sidebar-filters__clear button").css("pointer-events","unset");
                        // jQuery("select[name='ordem']").prop('disabled', false);

                        jQuery(".no-results").css("display","none")

                    }else {
                        // jQuery(".sidebar-filters .m-accordion").each(function() {
                        //     jQuery(this).addClass("filter-disabled")
                        //     jQuery(this).children().each(function() {
                        //         jQuery(this).removeClass("--active")
                        //     })
                        // })
                        // jQuery("select[name='ordem']").prop('disabled', true);
                        // jQuery(".sidebar-filters .sidebar-filters__clear button").css("filter","grayscale(100) opacity(0.5)");
                        // jQuery(".sidebar-filters .sidebar-filters__clear button").css("pointer-events","none");

                        jQuery(".no-results").css("display","block")
                    }

                    if(total_pages > 1){
                        $list.find('.carregar-mais').css('display','block')
                    }
                    if(page >= total_pages){
                        $list.find('.carregar-mais').css('display','none')
                    }
                    jQuery('[data-toggle="tooltip"]').tooltip()
                },
                error: function(xhr, textStatus, error){
                    console.log(xhr.statusText);
                    console.log(textStatus);
                    console.log(error);
                }
            })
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
                        if (key === 'formacao' && val === 'certificacao_normal') {
                            val = 'certificacao';
                        }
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
                } else if (key === "inscricoes" ) {
                    form.find(`#${value}`).prop('checked', true);
                
                } else {
                    input.val(value);
                }
            });
            if ([...params].length) {
                load(1);
            }
        });
    })
  })