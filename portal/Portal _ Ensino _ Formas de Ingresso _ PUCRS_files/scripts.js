jQuery(document).ready((jQuery) => {
    const el = jQuery('.formas-ingresso .m-tab')
    el.each(function (k, tab) {
        jQuery(this).find('.m-tab__list__item a').click(function (e) {
            e.preventDefault();
            const self = jQuery(this);
            const item = self.closest('.m-tab__list__item');
            const cursoTexto = self.text().trim();
  
            // Ativa a aba clicada no componente atual
            item.addClass('--active');
            item.siblings().removeClass('--active');
  
            const current = self.closest('.m-tab').find('.m-tab__content:eq(' + self.attr('href') + ')');
            if (current) {
                current.addClass('--active');
                current.siblings().removeClass('--active');
            }
            // Ativa as abas correspondentes(com o mesmo titulo) em todos os componentes de abas na página
            jQuery('.m-tab').each(function () {
                const otherTabs = jQuery(this);
                const correspondingTab = otherTabs.find('.m-tab__list__item a').filter(function () {
                    return jQuery(this).text().trim() === cursoTexto; // Compara o texto do link
                }).closest('.m-tab__list__item');
                
                if (correspondingTab.length) {
                    correspondingTab.addClass('--active');
                    correspondingTab.siblings().removeClass('--active');
  
                    const correspondingContent = otherTabs.find('.m-tab__content:eq(' + correspondingTab.find('a').attr('href') + ')');
                    if (correspondingContent) {
                        correspondingContent.addClass('--active');
                        correspondingContent.siblings().removeClass('--active');
                    }
                }
            });
        });
    });
})