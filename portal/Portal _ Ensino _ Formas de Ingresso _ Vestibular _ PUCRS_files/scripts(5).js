jQuery('[data-toggle="tooltip"]').tooltip();
jQuery(document).ready(() => {
  const el2 = jQuery(".courses-list-aba .m-tab");
  el2.each(function (k, tab) {
    jQuery(this)
      .find(".m-tab__list__item a")
      .click(function (e) {
        e.preventDefault();
        const self = jQuery(this);
        const item = self.closest(".m-tab__list__item");
        const cursoTexto = self.text().trim();
        const targetHref = self.attr("href");
        
        // Ativa a aba clicada no componente atual
        item.addClass("--active");
        item.siblings().removeClass("--active");

        const current = self
          .closest(".m-tab")
          .find(self.attr("href"));

        if (current) {
          current.addClass("--active");
          current.siblings().removeClass("--active");
        }

        // Adiciona o ID da aba ao URL sem recarregar a página
        const tabId = targetHref.replace("#", ""); // Remove o # do href
        history.pushState(null, null, `#${tabId}`);

        // Ativa as abas correspondentes em todos os componentes de abas na página
        jQuery(".m-tab").each(function () {
          const otherTabs = jQuery(this);
          const correspondingTab = otherTabs
            .find(".m-tab__list__item a")
            .filter(function () {
              return jQuery(this).text().trim() === cursoTexto; // Compara o texto do link
            })
            .closest(".m-tab__list__item");

          if (correspondingTab.length) {
            correspondingTab.addClass("--active");
            correspondingTab.siblings().removeClass("--active");

            const correspondingContent = otherTabs.find(correspondingTab.find("a").attr("href"));
            if (correspondingContent) {
              correspondingContent.addClass("--active");
              correspondingContent.siblings().removeClass("--active");
            }
          }
        });
      });
  });

  function activateTabFromUrl() {
    const hash = window.location.hash;
    if (hash) {
      const targetTab = jQuery(`a[href="${hash}"]`);
      if (targetTab.length) {
        targetTab.click(); // Simula o clique para ativar a aba
      }
    }
  }
  activateTabFromUrl()
  const el = jQuery(".courses-list-aba .m-cards");
  el.each(function (k, v) {
    const items = {
      xs: jQuery(this).data("items-xs") || 1,
      sm: jQuery(this).data("items-sm") || 1,
      lg: jQuery(this).data("items-lg") || 1,
    };

    jQuery(this)
      .find(".owl-carousel")
      .owlCarousel({
        loop: false,
        autoplay: false,
        navText: ["", ""],
        responsive: {
          0: {
            items: 1,
            margin: 100,
            nav: false,
            dots: true,
            stagePadding: 70,
          },
          576: {
            items: 1,
            margin: 40,
            dots: false,
            nav: true,
            stagePadding: 70,
          },
          768: {
            items: 1,
            margin: 20,
            dots: false,
            nav: true,
            stagePadding: 150,
          },
          992: {
            items: 2,
            margin: 40,
            dots: false,
            nav: true,
            stagePadding: 70,
          },
          1200: {
            items: items.lg,
            margin: 40,
            dots: false,
            nav: true,
            stagePadding: 0,
          },
        },
      });
  });
});
