jQuery(document).ready((jQuery) => {
    const el = jQuery('.single-aba.m-tab')
    el.each(function (k, tab) {
         jQuery(this).find('.m-tab__list__item a').click(function (e) {
            e.preventDefault();
            const self = jQuery(this);
            const item = self.closest('.m-tab__list__item');
            const cursoTexto = self.text().trim();
            const targetHref = self.attr('href');
  
            // Ativa a aba clicada no componente atual
            item.addClass('--active');
            item.siblings().removeClass('--active');
  
            const current = self.closest('.m-tab').find('.m-tab__content:eq(' + self.attr('id') + ')');
            if (current) {
                current.addClass('--active');
                current.siblings().removeClass('--active');
            }

            // Adiciona o ID da aba ao URL sem recarregar a página
            const tabId = targetHref.replace("#", ""); // Remove o # do href
            history.pushState(null, null, `#${tabId}`);
            
            // Ativa as abas correspondentes(com o mesmo titulo) em todos os componentes de abas na página
            jQuery('.m-tab').each(function () {
                const otherTabs = jQuery(this);
                const correspondingTab = otherTabs.find('.m-tab__list__item a').filter(function () {
                    return jQuery(this).text().trim() === cursoTexto; // Compara o texto do link
                }).closest('.m-tab__list__item');
                
                if (correspondingTab.length) {
                    correspondingTab.addClass('--active');
                    correspondingTab.siblings().removeClass('--active');
  
                    const correspondingContent = otherTabs.find(correspondingTab.find('a').attr('href'));
                    if (correspondingContent) {
                        correspondingContent.addClass('--active');
                        correspondingContent.siblings().removeClass('--active');
                    }
                }
            });
        });

        // Função para ativar a aba com base no ID da URL
        function activateTabFromUrl() {
            const hash = window.location.hash;
            if (hash) {
                const targetTab = jQuery(`a[href="${hash}"]`);
                if (targetTab.length) {
                    targetTab.click(); // Simula o clique para ativar a aba
                    // Aguarda o carregamento completo da página antes de fazer o scroll
                    jQuery(window).on('load', function() {
                        scrollToDiv(targetTab, 100);
                    });
                }
            }else {
                //get element
                jQuery('.single-aba.m-tab').find('.m-tab__list__item:first').addClass('--active');
                jQuery('.single-aba.m-tab').find('.m-tab__content:first').addClass('--active');
            }
        }
        
        activateTabFromUrl()

        function scrollToDiv(target, offsetAdjustment) {
            var offset = jQuery(target).offset().top - offsetAdjustment; // Ajusta a posição com base no offset
            jQuery('html, body').animate({
                scrollTop: offset
            }, 800); // 800ms é o tempo da animação
        }


        // jQuery(this).find('.m-tab__list__item:first a').trigger('click')
    })
})