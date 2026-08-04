jQuery(document).ready(() => {
  // Manipula a troca de abas da FAQ (m-faq)
  const faqElements = jQuery('.m-faq');

  // Verifica se há uma âncora na URL e ativa a aba correspondente
  const hash = window.location.hash;

  if(hash) {
    const targetFaq = jQuery(document).find(hash);
    if(targetFaq.length) {
      scrollToDiv(targetFaq, 100);
    }
  }
  
  function scrollToDiv(target, offsetAdjustment) {
    var offset = jQuery(target).offset().top - offsetAdjustment; // Ajusta a posição com base no offset
    jQuery('html, body').animate(
      {
        scrollTop: offset,
      },
      800,
    ); // 800ms é o tempo da animação
  }

  faqElements.each(function (k, faq) {
    const tabListItems = jQuery(this).find('.m-faq__list > li');

    if (hash) {
      
      // Remove o # do hash para buscar no ID
      const hashWithoutHash = hash.substring(1);
      
      // PRIMEIRO: Procura por uma pergunta específica
      const targetQuestion = jQuery(faq).find(`[id="${hashWithoutHash}"]`);
      
      if(targetQuestion.length && targetQuestion.hasClass('m-accordion__item')) {
        // Encontrou uma pergunta específica - precisa ativar a categoria pai
        const questionItem = targetQuestion;
        const parentContent = questionItem.closest('.m-faq__content');
        const parentId = parentContent.attr('id');
        
        if(parentId) {
          // Ativa a categoria pai
          const correspondingTab = tabListItems
            .find(`a[href="#${parentId}"]`)
            .parent();
          
          correspondingTab.addClass('--active');
          correspondingTab.siblings().removeClass('--active');
          parentContent.addClass('--active');
          parentContent.siblings().removeClass('--active');
          
          // Ativa a pergunta específica
          questionItem.addClass('--active');
          questionItem.siblings().removeClass('--active');
          
          scrollToDiv(questionItem, 100);
        }
      } else {
        // SEGUNDO: Se não encontrou pergunta, procura por categoria
        const targetContent = jQuery(faq).find(hash);
        
        if(targetContent.length) {
          // Encontrou uma categoria - ativa a aba
          const correspondingTab = tabListItems
            .find(`a[href="${hash}"]`)
            .parent();
          correspondingTab.addClass('--active');
          correspondingTab.siblings().removeClass('--active');
          targetContent.addClass('--active');
          targetContent.siblings().removeClass('--active');
          scrollToDiv(targetContent, 100);
        }
      }
    } else {
      // Se não houver hash, ativa a primeira aba por padrão
      tabListItems.first().addClass('--active');
      jQuery(faq).find('.m-faq__content').first().addClass('--active');
    }

    // Manipula o clique nas abas
    tabListItems.click(function (e) {
      e.preventDefault();
      const self = jQuery(this);
      const target = self.children('a').attr('href'); // Ex: #faq0
      const current = jQuery(faq).find(target);

      // Adiciona/remover classes de ativo
      self.addClass('--active');
      self.siblings().removeClass('--active');

      if (current) {
        current.addClass('--active');
        current.siblings().removeClass('--active');
        
        // Faz scroll suave até a seção clicada
        scrollToDiv(current, 100);
      }

      // Atualiza a URL com a âncora da FAQ
      const newUrl = window.location.origin + window.location.pathname + target;
      if (newUrl !== window.location.href) {
        // Verifica se a URL já está atualizada
        history.pushState(null, null, newUrl);
      }
    });
  });

  // Manipula o acordeão dentro das FAQs (m-accordion)
  const accordionElements = jQuery('.m-faq__content > .m-accordion');
  accordionElements.each(function (k, accordion) {
    jQuery(this)
      .find('.m-accordion__item__title')
      .click(function (e) {
        e.preventDefault();
        const self = jQuery(this);
        const parentItem = self.closest('li');
        const targetId = parentItem.attr('id'); // ID do item do acordeão (ex: #faq0-item0)

        // Ativa/desativa o acordeão
        const wasActive = parentItem.hasClass('--active');
        if (wasActive) {
          parentItem.removeClass('--active');
        } else {
          parentItem.addClass('--active');
        }

        if (jQuery(accordion).data('close') === 'all') {
          parentItem.siblings().removeClass('--active');
        }

        // Faz scroll suave até o item do acordeão quando ele é aberto
        if (!wasActive) {
          scrollToDiv(parentItem, 100);
        }

        // Atualiza a URL com a âncora do acordeão (sem -aba-)
        const newUrl =
          window.location.origin + window.location.pathname + '#' + targetId;
        if (newUrl !== window.location.href) {
          // Verifica se a URL já está atualizada
          history.pushState(null, null, newUrl);
        }
      });
  });
});