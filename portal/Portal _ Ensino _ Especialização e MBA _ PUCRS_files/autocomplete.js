/**
 * Autocomplete para busca de cursos
 */
jQuery(document).ready(function($) {
    'use strict';

    /**
     * Lê o nonce via atributo HTML (evita falha com jQuery .data() e chaves camelCase em data-autocomplete-security).
     */
    function getAutocompleteSecurity() {
        var $list = $('.m-search-list').first();
        if ($list.length) {
            var fromList = $list.attr('data-autocomplete-security');
            if (fromList) {
                return fromList;
            }
        }
        return $('body').attr('data-autocomplete-security') || '';
    }
    
    // Seletores dos inputs de busca
    const searchInputs = $('.m-search__input, .m-filter__search');
    
    if (searchInputs.length === 0) {
        return;
    }
    
    // Função para detectar o tipo de curso baseado na URL ou contexto
    function detectCursoType() {
        const url = window.location.href;
        const urlParams = new URLSearchParams(window.location.search);
        
        const cursoParam = urlParams.get('curso');
        if (cursoParam) {
            return cursoParam;
        }
        
        const urlPath = window.location.pathname.toLowerCase();
        if (urlPath.includes('/ensino/graduacao') || urlPath.includes('/graduacao')) {
            return 'graduacao';
        } else if (urlPath.includes('/ensino/mestrado-e-doutorado') || urlPath.includes('/mestrado-e-doutorado')) {
            return 'mestrado-e-doutorado';
        } else if (urlPath.includes('/ensino/especializacao-e-mba') || urlPath.includes('/especializacao-e-mba')) {
            return 'especializacao-e-mba';
        } else if (urlPath.includes('/ensino/certificacao') || urlPath.includes('/certificacao')) {
            return 'certificacao';
        } else if (urlPath.includes('/ensino/idiomas') || urlPath.includes('/idiomas')) {
            return 'idiomas';
        } else if (urlPath.includes('/ensino/60mais') || urlPath.includes('/60mais')) {
            return '60mais';
        }
        
        const cursoFilter = $('.m-search-list input[name="curso"]:checked');
        if (cursoFilter.length > 0) {
            return cursoFilter.val();
        }
        
        return '';
    }
    
    function stripAccentsForMatch(str) {
        return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }

    function highlightTerm(text, term) {
        if (!term) return text;
        const normTerm = stripAccentsForMatch(term);
        if (!normTerm) return text;

        const textChars = Array.from(text);
        const charStartOffset = [];
        let off = 0;
        textChars.forEach(function(ch, i) {
            charStartOffset[i] = off;
            off += ch.length;
        });

        let norm = '';
        const origIndex = [];
        textChars.forEach(function(ch, charIdx) {
            const stripped = stripAccentsForMatch(ch);
            for (let k = 0; k < stripped.length; k++) {
                norm += stripped[k];
                origIndex.push(charIdx);
            }
        });

        let html = '';
        let lastStrEnd = 0;
        let searchPos = 0;
        let idx;
        while ((idx = norm.indexOf(normTerm, searchPos)) !== -1) {
            const startChar = origIndex[idx];
            const lastCharIdx = origIndex[idx + normTerm.length - 1];
            const matchStrStart = charStartOffset[startChar];
            const matchStrEnd = lastCharIdx + 1 >= textChars.length
                ? text.length
                : charStartOffset[lastCharIdx + 1];

            html += text.slice(lastStrEnd, matchStrStart);
            html += '<mark>' + text.slice(matchStrStart, matchStrEnd) + '</mark>';
            lastStrEnd = matchStrEnd;
            searchPos = idx + normTerm.length;
        }
        html += text.slice(lastStrEnd);
        return html;
    }
    
    function createAutocompleteItem(item, searchTerm) {
        const highlightedLabel = highlightTerm(item.label, searchTerm);
        return `
            <li class="m-autocomplete__item" role="option">
                <span class="m-autocomplete__link">${highlightedLabel}</span>
            </li>
        `;
    }
    
    searchInputs.each(function() {
        const $input = $(this);
        const $form = $input.closest('form, .form-inline');
        const $formGroup = $input.closest('.form-group, .filters');
        const $searchList = $input.closest('.m-search-list');
        let autocompleteContainer = null;
        let autocompleteList = null;
        let requestTimeout = null;
        let currentRequest = null;
        let selectedIndex = -1;

        /**
         * Autocomplete só fica ativo em buscas dedicadas a cursos.
         * - data-no-autocomplete="1": desabilitado explicitamente (news-list, conteudos-list, events-list).
         * - Dentro de .m-search-list: só ativo quando o filtro "Tipo de resultado" está em Cursos.
         */
        function isAutocompleteDisabled() {
            if (($input.attr('data-no-autocomplete') || '') === '1') {
                return true;
            }
            if ($searchList.length) {
                const resultado = ($searchList.find('input[name="resultado"]:checked').val() || '').toString();
                if (resultado !== '' && resultado !== 'cursos') {
                    return true;
                }
            }
            return false;
        }
        
        if ($formGroup.length && $formGroup.css('position') === 'static') {
            $formGroup.css('position', 'relative');
        } else if ($input.parent().css('position') === 'static') {
            $input.parent().css('position', 'relative');
        }
        
        // Cria o container do autocomplete se não existir
        function createAutocompleteContainer() {
            if (autocompleteContainer) {
                return;
            }
            
            autocompleteContainer = $('<div class="m-autocomplete"></div>');
            autocompleteList = $('<ul class="m-autocomplete__list"></ul>');
            autocompleteContainer.append(autocompleteList);
            
            /* mousedown + preventDefault: evita blur do input antes do clique (caso em que o valor não era aplicado). */
            autocompleteList.on('mousedown', '.m-autocomplete__item', function(e) {
                if (e.button !== 0 && e.button !== undefined) {
                    return;
                }
                e.preventDefault();
                e.stopPropagation();
                const $item = $(this);
                const text = ($item.attr('data-label') || '').trim() || $item.find('.m-autocomplete__link').text().trim();
                if (!text) {
                    return;
                }
                $input.val(text);
                hideAutocomplete();
                selectedIndex = -1;
                processSearchAfterAutocompleteSelection();
            });
            
            if ($formGroup.length) {
                $formGroup.append(autocompleteContainer);
            } else if ($input.parent().hasClass('m-search')) {
                $input.parent().append(autocompleteContainer);
            } else {
                $input.after(autocompleteContainer);
            }
        }
        
        function fetchSuggestions(term) {
            if (isAutocompleteDisabled()) {
                hideAutocomplete();
                return;
            }

            if (term.length < 2) {
                hideAutocomplete();
                return;
            }

            if (currentRequest && currentRequest.readyState !== 4) {
                currentRequest.abort();
            }
            
            // data-context-categories (ex.: bloco de cursos): prioridade máxima — ignora detectCursoType().
            // Sem atributo: header (.m-search__input) permanece geral; listagens usam detectCursoType().
            const contextCategories = ($input.attr('data-context-categories') || '').trim();
            let cursoType;
            if (contextCategories !== '') {
                cursoType = contextCategories;
            } else if ($input.hasClass('m-search__input')) {
                cursoType = '';
            } else {
                cursoType = detectCursoType();
            }

            if (requestTimeout) {
                clearTimeout(requestTimeout);
            }
            
            requestTimeout = setTimeout(function() {
                currentRequest = $.ajax({
                    url: __theme.ajaxurl,
                    type: 'GET',
                    data: {
                        action: 'search_autocomplete',
                        term: term,
                        curso_type: cursoType,
                        security: getAutocompleteSecurity()
                    },
                    success: function(response) {
                        if (response && response.length > 0) {
                            showAutocomplete(response, term);
                        } else {
                            hideAutocomplete();
                        }
                    },
                    error: function(xhr) {
                        var msg = 'Autocomplete AJAX';
                        if (xhr.responseJSON && xhr.responseJSON.data) {
                            if (typeof xhr.responseJSON.data === 'object' && xhr.responseJSON.data.message) {
                                msg += ': ' + xhr.responseJSON.data.message;
                            } else if (typeof xhr.responseJSON.data === 'string') {
                                msg += ': ' + xhr.responseJSON.data;
                            }
                        } else if (xhr.status === 403 && xhr.responseText === '-1') {
                            msg += ': resposta -1 (nonce inválido ou sessão; verifique data-autocomplete-security).';
                        }
                        if (typeof console !== 'undefined' && console.warn) {
                            console.warn(msg, xhr.status, xhr.responseJSON || xhr.responseText);
                        }
                        hideAutocomplete();
                    }
                });
            }, 300);
        }
        
        function showAutocomplete(items, searchTerm) {
            createAutocompleteContainer();
            
            autocompleteList.empty();
            
            items.forEach(function(item) {
                const $li = $(createAutocompleteItem(item, searchTerm));
                const valuePuro = (item.value != null && item.value !== '')
                    ? String(item.value)
                    : (item.label != null ? String(item.label) : '');
                if (valuePuro !== '') {
                    $li.attr('data-label', valuePuro);
                }
                autocompleteList.append($li);
            });
            
            autocompleteContainer.addClass('m-autocomplete--visible');
        }
        
        function hideAutocomplete() {
            if (autocompleteContainer) {
                autocompleteContainer.removeClass('m-autocomplete--visible');
            }
        }
        
        /**
         * Executa a busca após escolher sugestão.
         * - m-filter__search: listagens com AJAX (search-list, courses-gra, news-list, etc.) ouvem "change";
         *   não usar submit — vários formulários fazem preventDefault no submit.
         * - m-search__input (ex.: header): envia o formulário.
         */
        function processSearchAfterAutocompleteSelection() {
            if ($input.hasClass('m-filter__search')) {
                $input.trigger('change');
                return;
            }
            const form = $input.closest('form')[0];
            if (form) {
                if (typeof form.requestSubmit === 'function') {
                    form.requestSubmit();
                } else {
                    form.submit();
                }
            }
        }
        
        $input.on('input', function() {
            const term = $(this).val().trim();
            fetchSuggestions(term);
        });
        
        $input.on('focus', function() {
            const term = $(this).val().trim();
            if (term.length >= 2 && autocompleteList && autocompleteList.children().length > 0) {
                showAutocomplete(
                    autocompleteList.find('.m-autocomplete__item').map(function() {
                        const $el = $(this);
                        return {
                            label: ($el.attr('data-label') || '').trim() || $el.find('.m-autocomplete__link').text().trim()
                        };
                    }).get(),
                    term
                );
            }
        });
        
        $(document).on('click', function(e) {
            if (!$(e.target).closest('.m-autocomplete, .m-search__input, .m-filter__search').length) {
                hideAutocomplete();
            }
        });
        
        $input.on('keydown', function(e) {
            if (!autocompleteContainer || !autocompleteContainer.hasClass('m-autocomplete--visible')) {
                return;
            }
            
            const items = autocompleteList.find('.m-autocomplete__item');
            
            switch(e.keyCode) {
                case 38: // Seta para cima
                    e.preventDefault();
                    selectedIndex = Math.max(0, selectedIndex - 1);
                    items.removeClass('m-autocomplete__item--selected');
                    items.eq(selectedIndex).addClass('m-autocomplete__item--selected');
                    break;
                    
                case 40: // Seta para baixo
                    e.preventDefault();
                    selectedIndex = Math.min(items.length - 1, selectedIndex + 1);
                    items.removeClass('m-autocomplete__item--selected');
                    items.eq(selectedIndex).addClass('m-autocomplete__item--selected');
                    break;
                    
                case 13: // Enter
                    if (selectedIndex >= 0) {
                        e.preventDefault();
                        const $sel = items.eq(selectedIndex);
                        const text = ($sel.attr('data-label') || '').trim() || $sel.find('.m-autocomplete__link').text().trim();
                        if (text) {
                            $input.val(text);
                            hideAutocomplete();
                            selectedIndex = -1;
                            processSearchAfterAutocompleteSelection();
                        }
                    } else {
                        hideAutocomplete();
                        selectedIndex = -1;
                        if ($input.hasClass('m-filter__search')) {
                            processSearchAfterAutocompleteSelection();
                        }
                        // .m-search__input: sem preventDefault — o navegador envia o formulário pai
                    }
                    break;
                    
                case 27: // ESC
                    e.preventDefault();
                    hideAutocomplete();
                    selectedIndex = -1;
                    break;
            }
        });
        
        $input.on('input', function() {
            selectedIndex = -1;
        });

        if ($searchList.length) {
            $searchList.on('change', 'input[name="resultado"]', function() {
                if (isAutocompleteDisabled()) {
                    hideAutocomplete();
                }
            });
        }
    });
});