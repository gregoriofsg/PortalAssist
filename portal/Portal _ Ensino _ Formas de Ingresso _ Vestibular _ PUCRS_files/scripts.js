jQuery(document).ready(($) => {
    $('.m-calendar').each(function (k, el) {
        var calendar = null;
        var current,
            next,
            prev

            var valores = [];

            $("input[name='taxonomyCalendar[]']").each(function() {
                var valor = $(this).val();
                valores.push(valor);
            });

        $(el).on('click', 'a.m-calendar__prev', function (e) {
            e.preventDefault()
            // Adiciona scroll para o elemento com ID calendario
            const calendarElement = document.getElementById('calendario');
            if (calendarElement) {
                calendarElement.scrollIntoView({ behavior: 'smooth' });
            }
            get(prev, valores)
        })

        $(el).on('click', 'a.m-calendar__next', function (e) {
            e.preventDefault()
            // Adiciona scroll para o elemento com ID calendario
            const calendarElement = document.getElementById('calendario');
            if (calendarElement) {
                calendarElement.scrollIntoView({ behavior: 'smooth' });
            }
            get(next, valores)
        })

        $(el).on('change', '.m-calendar__select', function (e) {
            e.preventDefault()
            window.location.href = $(this).val()
        })

        $(el).on('click', '.m-calendar__date__btn', function (e) {
            e.preventDefault()
            if($(this).hasClass('--active')) {
                $(this).removeClass('--active')
                $('.calendario').css('display', 'none');
                //if mobile
                if ( $(window).width() < 768) {
                    $('.m-calendar__date__btn.mobile').css('margin-bottom', '20px');
                } else {
                    $('.m-calendar__carousel').css('margin-bottom', '20px');

                }
            }else {
                $(this).addClass('--active')
                $('.calendario').css('display', 'block');
            
                if ( $(window).width() < 768) {
                    $('.m-calendar__date__btn.mobile').css('margin-bottom', '0px');
                    calendar.setOption('contentHeight', 500);
                } else {
                    $('.m-calendar__carousel').css('margin-bottom', '-1px');
                }
            }
            calendar.updateSize();
        })

        let lastClickedEvent = null;
        let lastClickedEvent2 = null;

        function formatEventDate(data_ini, data_fim = null, allDay = null) {
            // Converte as datas em objetos Date
            const startDate = new Date(data_ini);
            const endDate = data_fim ? new Date(data_fim) : null;
            allDay == null ? allDay = true : allDay
        
            // Formata a data de início
            const formattedStartDate = `${startDate.getDate().toString().padStart(2, '0')}/${(startDate.getMonth() + 1).toString().padStart(2, '0')}/${startDate.getFullYear().toString().slice(-2)}`;
            const startTime = `${startDate.getHours().toString().padStart(2, '0')}:${startDate.getMinutes().toString().padStart(2, '0')}`;
            
            // Verifica se as datas são iguais (mesmo dia)
            const isSameDay = endDate && startDate.toDateString() === endDate.toDateString();
            
            // Formata a data de fim (se existir e for diferente)
            let formattedEndDate = '';
            let endTime = '';
            if (endDate && !isSameDay) {
                formattedEndDate = `${endDate.getDate().toString().padStart(2, '0')}/${(endDate.getMonth() + 1).toString().padStart(2, '0')}/${endDate.getFullYear().toString().slice(-2)}`;
                endTime = `${endDate.getHours().toString().padStart(2, '0')}:${endDate.getMinutes().toString().padStart(2, '0')}`;
            }
        
            // Combina as informações em uma string
            var hours = '';
            if (endDate && !isSameDay) {
                if (!allDay) {
                    hours = `- ${startTime} | ${endTime}` 
                }
                return `${formattedStartDate} | ${formattedEndDate} ${hours}`;
            } else {
                if (!allDay) {
                    if (endDate && isSameDay) {
                        // Se for mesmo dia mas com horário de fim, mostra ambos os horários
                        endTime = `${endDate.getHours().toString().padStart(2, '0')}:${endDate.getMinutes().toString().padStart(2, '0')}`;
                        hours = `- ${startTime} | ${endTime}`;
                    } else {
                        hours = `- ${startTime}`;
                    }
                }

                return `${formattedStartDate} ${hours}`;
            }
        }

        // Função para converter string "YYYY-MM-DD HH:mm:ss" para objeto Date UTC
        function parseCustomDateToUTC(dateString) {
            const [datePart, timePart] = dateString.split(' '); // Divide em data e hora
            const [year, month, day] = datePart.split('-'); // Divide a data em ano, mês e dia
            const [hour, minute, second] = timePart.split(':'); // Divide o tempo em horas, minutos, segundos
            return new Date(Date.UTC(year, month - 1, day, hour, minute, second)); // Converte para UTC
        }

        // Função para formatar para Google Calendar
        function toGoogleCalendarDateFormat(date) {
            return date.toISOString().replace(/-|:|\.\d\d\d/g, '').replace("Z",""); // Remove caracteres extras
        }

        // Função para formatar para Google Calendar (apenas data para eventos de dia inteiro)
        function toGoogleCalendarAllDayDateFormat(date) {
            return date.toISOString().split('T')[0].replace(/-/g, ''); // Apenas YYYYMMDD
        }

        // Função para formatar para Outlook Calendar
        function toOutlookCalendarDateFormat(date) {
            //add +3 hours to date
            date.setHours(date.getHours() + 3);
            return date.toISOString(); // Retorna no formato ISO para Outlook
        }

        function attModalEvent(event) {
            var modal = $('.calendar__modal')
            modal.css('display', 'flex');
            
            // Adiciona classe para bloquear scroll
            $('html').addClass('modal-open');
            
            modal.find('#calendar_modal_categoria').html(event.extendedProps.categoria ? event.extendedProps.categoria : '');
            modal.find('#calendar_modal_title').html(event.extendedProps.defaultTitle);
            modal.find('#calendar_modal_date').html(formatEventDate(event.extendedProps.data_ini, event.extendedProps.data_fim, event.extendedProps.defaultAllDay));

            const title = encodeURIComponent(event.extendedProps.defaultTitle);
            const start = parseCustomDateToUTC(event.extendedProps.data_ini);
            const end = event.extendedProps.data_fim ? parseCustomDateToUTC(event.extendedProps.data_fim) : null;
            const description = encodeURIComponent(event.extendedProps.description || '');
            const location = encodeURIComponent(event.extendedProps.local || '');
            const isAllDay = event.extendedProps.defaultAllDay;

            // Formata as datas de acordo com o tipo de evento
            let googleStart, googleEnd;
            if (isAllDay) {
                googleStart = toGoogleCalendarAllDayDateFormat(start);
                googleEnd = end ? toGoogleCalendarAllDayDateFormat(end) : googleStart;
            } else {
                googleStart = toGoogleCalendarDateFormat(start);
                googleEnd = end ? toGoogleCalendarDateFormat(end) : googleStart;
            }

            const outlookStart = toOutlookCalendarDateFormat(start);
            const outlookEnd = end ? toOutlookCalendarDateFormat(end) : null;
            
            if (isAllDay) {
                modal.find('#calendar_google_link').attr('href', `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${googleStart}/${googleEnd}&ctz=America/Sao_Paulo&details=${description}&location=${location}&sf=true&output=xml`);
                
                modal.find('#calendar_outlook_link').attr('href', `https://outlook.live.com/calendar/action/compose?rru=addevent&startdt=${outlookStart}&enddt=${outlookEnd}&subject=${title}&location=${location}&body=${description}&allday=true`);
            } else {
                modal.find('#calendar_google_link').attr('href', `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${googleStart}/${googleEnd}&ctz=America/Sao_Paulo&details=${description}&location=${location}`);
                
                modal.find('#calendar_outlook_link').attr('href', `https://outlook.live.com/calendar/action/compose?rru=addevent&startdt=${outlookStart}&enddt=${outlookEnd}&subject=${title}&location=${location}&body=${description}`);
            }

            if(event.extendedProps.description == "" || event.extendedProps.description == null) {
                modal.find('#calendar_modal_descricao').css('display', 'none');
            } else {
                modal.find('#calendar_modal_descricao').html(event.extendedProps.description);
                modal.find('#calendar_modal_descricao').css('display', 'block');
            }

            if(event.extendedProps.local == "" || event.extendedProps.local == null) {
                modal.find('#calendar_modal_local').css('display', 'none');
            } else {
                modal.find('#calendar_modal_local').html(event.extendedProps.local);
                modal.find('#calendar_modal_local').parent().parent().css('display', 'flex');
                modal.find('#calendar_modal_local').css('display', 'flex');
            }

            if(event.extendedProps.endereco == "" || event.extendedProps.endereco == null) {
                modal.find('#calendar_modal_endereco').css('display', 'none');
            } else {
                modal.find('#calendar_modal_endereco').html(event.extendedProps.endereco);
                modal.find('#calendar_modal_endereco').parent().parent().css('display', 'flex');
                modal.find('#calendar_modal_endereco').css('display', 'flex');
            }

            if((event.extendedProps.local == "" || event.extendedProps.local == null ) && (event.extendedProps.endereco == "" || event.extendedProps.endereco == null )) {
                modal.find('#calendar_modal_endereco').parent().parent().css('display', 'none');
            }

            if(event.extendedProps.image == "" || event.extendedProps.image == null) {
                modal.find('#calendar_modal_image').parent().css('display', 'none');
            } else {
                modal.find('#calendar_modal_image').attr('src', event.extendedProps.image);
                modal.find('#calendar_modal_image').parent().css('display', 'block');
            }

            if(event.extendedProps.link == "" || event.extendedProps.link == null) {
                modal.find('#calendar_modal_link').parent().css('display', 'none');
            } else {
                modal.find('#calendar_modal_link').attr('href', event.extendedProps.link.url);
                modal.find('#calendar_modal_link').attr('target', event.extendedProps.link.target);
                modal.find('#calendar_modal_link').html(event.extendedProps.link.title);
                modal.find('#calendar_modal_link').parent().css('display', 'block');
            }

            modal.find('.close-modal').click(function (e) {
                e.preventDefault(); 
                modal.css('display', 'none');
                // Remove classe para desbloquear scroll
                $('html').removeClass('modal-open');
            })

            modal.click(function (e) {
                if(e.target == this) {
                    modal.css('display', 'none');
                    // Remove classe para desbloquear scroll
                    $('html').removeClass('modal-open');
                }
            })
        }
        const isDesktop = $(window).width() >= 768;
        function get(data = '', tax) {
            jQuery.ajax({
                type: 'POST',
                url: __theme.ajaxurl,
                data: {
                    action: 'calendar_data',
                    security: $(el).data('security'),
                    data: [data, tax]
                },
                success: function (response) {
                    $(el).find('.m-calendar__current')
                    .html('')
                    .append(response)

                    const owl = $(el).find('.m-calendar__list .owl-carousel').owlCarousel({
                        loop: false,
                        autoplay: false,
                        navText: ["", ""],
                        responsive: {
                            0: {
                                items: 1,
                                dots: false,
                                nav: true,
                            },
                            576: {
                                items: 3,
                                dots: false,
                                nav: true,
                            }
                        }
                    })

                    // Inicializa o carousel de legendas
                    $('.m-calendar__label__list').owlCarousel({
                        loop: false,
                        autoplay: false,
                        nav: true,
                        dots: true,
                        navText: ['', ''],
                        responsive: {
                            0: {
                                items: 1,
                                margin: 10
                            },
                            576: {
                                items: 3,
                                margin: 20
                            },
                            992: {
                                items: 4,
                                margin: 30,
                            }
                        }
                    });

                    var legenda = $("input[name='legendaEnable']").val() == '1' ? true : false;

                    if(!legenda) {
                        $(el).find('.m-calendar__label').css('display', 'none');
                    }

                    if(window.innerWidth < 768) {                
        
                        // Evento ao mudar de slide
                        owl.on('changed.owl.carousel', function (event) {
                            // console.log(event)
                            // Remove a classe '--active' de todos os itens
                            $('.owl-item').find('.m-calendar__list__item').removeClass('--active');
            
                            // Pega o índice do slide ativo
                            const currentIndex = event.item.index;
            
                            // Adiciona a classe '--active' ao slide ativo
                            //find by data-index
                            var activeSlide = owl.find('.m-calendar__list__item[data-index="' + currentIndex + '"]');
                            activeSlide.addClass('--active');

                            $('.m-calendar__list__item.--active .m-calendar__list__item__title').on('click', function (e) {
                                var event = calendar.getEventById($(this).parent().parent().data('slide-id'));                        
                                attModalEvent(event);
                            });

                            // Pega o id do evento do slide ativo
                            const eventId = activeSlide.data('slide-id');
            
                            // Pega o calendário
                            

                            var eventsList = calendar.getEvents();
                            var eventById = eventsList.find(event => event.id === String(eventId));

                            document.querySelectorAll('.fc-event').forEach(event => {
                                event.classList.remove('selected-event');
                                event.classList.remove('last-selected-event');
                            });

                            const eventsActive = document.querySelectorAll('.fc-event[data-event-id="' + String(eventId) + '"]');
                            eventsActive.forEach(event => {
                                event.classList.add('selected-event');
                            });
                            const lastEvent = eventsActive[eventsActive.length - 1];
                            if (!(window.innerWidth < 768 && lastEvent.hasAttribute('data-one-day'))) {
                                lastEvent.classList.add('last-selected-event');
                            }

                            //pega data do evento
                            const eventDate = eventById.start.toISOString().split('T')[0];
                            const dayElement = document.querySelector(`[data-date="${eventDate}"]`);
                            if (dayElement) {
                                //remove class from other days
                                document.querySelectorAll('.highlighted-date').forEach(cell => {
                                    cell.classList.remove('highlighted-date');
                                })
                                dayElement.classList.add('highlighted-date');
                            }
                        });
            
                        // Adiciona classe --active ao primeiro item do carousel
                        owl.find('.m-calendar__list__item').first().addClass('--active');

                    }

                    const obj = $(el).find('.m-calendar__content')
                    current = obj.data('current')
                    prev = obj.data('prev')
                    next = obj.data('next')
                    const prevDate = new Date(prev+"T00:00:00-03:00")
                    const currentDate = new Date(current+"T00:00:00-03:00")
                    const nextDate = new Date(next+"T00:00:00-03:00")

                    
                    const currentYear = currentDate.getFullYear();
                    $('#ano-pdf').val(currentYear);
                    $('#btn-year-pdf').text(currentYear);


                    $('.m-calendar__prev span').html(`${prevDate.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')} <strong>${prevDate.getFullYear()} </strong>`)
                    $('.m-calendar__date .m-calendar__date__title').html(`${currentDate.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')} <strong>${currentDate.getFullYear()} </strong>`)
                    $('.m-calendar__next span').html(`${nextDate.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')} <strong>${nextDate.getFullYear()} </strong>`)
                    jQuery('[data-toggle="tooltip"]').tooltip();

                    // Carrega o FullCalendar

                    const jsonInput = document.getElementById('jsonInput');
  
                    // Recupera o JSON do valor do input
                    const jsonData = JSON.parse(jsonInput.value);
                                          const events = jsonData
                      .filter(event => event.title && event.data_ini) // Ignorar eventos sem título ou data inicial
                      .map(event => {
                        // Processa as datas para lidar com o FullCalendar
                        const startDate = event.data_ini.split(' ')[0];
                        const startTime = event.data_ini.split(' ')[1];
                        const endDate = event.data_fim ? event.data_fim.split(' ')[0] : null;
                        const endTime = event.data_fim ? event.data_fim.split(' ')[1] : null;
                        
                        // Determina se é allDay
                        let isAllDay = true;
                        let isAllDayTime = true;
                        if (event.data_fim) {
                          // Se começa e termina no mesmo dia
                          if (startDate === endDate) {
                              isAllDay = true;
                                if(startTime ===  endTime) {
                                    isAllDayTime = true;
                                } else {
                                    isAllDayTime = false;
                                }
                            } else {
                                isAllDay = false;
                            }
                        }
                        
                        // Ajusta a data de fim para o FullCalendar quando termina às 00:00:00
                        let adjustedEndDate = null;
                        if (event.data_fim) {
                          if (endTime === '00:00:00') {
                            // Se termina às 00:00:00, adiciona 1 segundo para o FullCalendar interpretar corretamente
                            adjustedEndDate = endDate + ' 00:00:01';
                          } else {
                            adjustedEndDate = event.data_fim.split('/').reverse().join('-');
                          }
                        }
                        
                        return {
                          id: event.id,
                          title: !(isAllDay && isAllDayTime) ? event.data_ini.split(' ')[1].split(':').slice(0, 2).join(':') + " | " + event.title : event.title,
                          defaultTitle: event.title,
                          start: event.data_ini.split('/').reverse().join('-'), // Converter para YYYY-MM-DD
                          end: adjustedEndDate, // Usa a data ajustada
                          data_ini: event.data_ini,
                          data_fim: event.data_fim,
                          color: event.color,
                          defaultColor: event.color,
                          allDay: isAllDay,
                          defaultAllDay: (isAllDay && isAllDayTime),  
                          image: event.image,
                          description: event.description,
                          link: event.link,
                          categoria: event.categoria,  
                          local: event.local,
                          endereco: event.endereco
                        };
                      });
                    console.log(events)
                    var calendarEl = document.getElementById('calendar');
                    calendar = new FullCalendar.Calendar(calendarEl, {
                        locale: 'pt-br',
                        initialDate: currentDate,
                        dayMaxEventRows: 10,
                        fixedWeekCount: false, // Remove as semanas extras
                        initialView: 'dayGridMonth',
                        headerToolbar: {
                            left: '',
                            center: '',
                            right: ''
                        },
                        ...(isDesktop && {
                            eventOrder: function(eventA, eventB) {
                              const dateA = new Date(eventA.extendedProps.data_ini);
                              const dateB = new Date(eventB.extendedProps.data_ini);
                        
                              if (eventA.extendedProps.defaultAllDay) {
                                dateA.setHours(0, 0, 0, 0);
                              }
                              if (eventB.extendedProps.defaultAllDay) {
                                dateB.setHours(0, 0, 0, 0);
                              }
                        
                              if (dateA < dateB) return -1;
                              if (dateA > dateB) return 1;
                        
                              if (eventA.extendedProps.defaultAllDay && !eventB.extendedProps.defaultAllDay) return -1;
                              if (!eventA.extendedProps.defaultAllDay && eventB.extendedProps.defaultAllDay) return 1;
                        
                              return 0;
                            }
                        }),
                        dayHeaderContent: function(date) {
                            var diasDaSemana = {}

                            if($(window).width() < 768) {
                                diasDaSemana = {
                                    0: 'D',
                                    1: 'S',
                                    2: 'T',
                                    3: 'Q',
                                    4: 'Q',
                                    5: 'S',
                                    6: 'S'
                                  }
                            } else {
                                diasDaSemana = {
                                    0 : 'Dom',
                                    1: 'Seg',
                                    2: 'Ter',
                                    3: 'Qua',
                                    4: 'Qui',
                                    5: 'Sex',
                                    6: 'Sáb'
                                  };
                            }

                            return diasDaSemana[date.dow];
                        },
                        eventTimeFormat: { // '14:30'
                            hour: '2-digit',
                            minute: '2-digit',
                            meridiem: false
                        },
                        eventContent: function (arg) {
                            let event = arg.event;
                            let eventContent = document.createElement('div');
                            const isMultiDay = event.start && event.end && event.start <= event.end; // Verifica se o evento tem múltiplos dias
                            if(window.innerWidth < 768) {
                                eventContent.innerHTML = `
                                <div style=" height: 8px; width: 100%; border-radius: 999px; display: flex; justify-content: flex-end;">
                                    <div class="active-arrow">
                                        <svg style="top: -2px; right: 0; position: absolute;"  width="12" height="12" viewBox="0 0 21 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <g clip-path="url(#clip0_2230_18787)">
                                            <path d="M16.09 6.63197L16.09 9.46563L14.8545 9.46563V7.50575L6.99049 15.3698L8.94994 15.3702L8.94994 16.6057L6.11671 16.6053C5.78905 16.6052 5.47482 16.475 5.24312 16.2434C5.01143 16.0117 4.88124 15.6974 4.88119 15.3698L4.88075 12.5365L6.11628 12.5365L6.11672 14.496L13.9807 6.63197L12.0208 6.63197V5.39644L14.8545 5.39644C15.1822 5.39649 15.4964 5.52668 15.7281 5.75837C15.9598 5.99007 16.09 6.3043 16.09 6.63197Z" fill="white"/>
                                            </g>
                                            <defs>
                                            <clipPath id="clip0_2230_18787">
                                            <rect width="14.8285" height="14.8285" fill="white" transform="matrix(-0.707107 -0.707107 -0.707107 0.707107 20.9707 11)"/>
                                            </clipPath>
                                            </defs>
                                        </svg>
                                    </div>
                                </div>`;
                            } else if (isMultiDay) {
                                eventContent.innerHTML = `
                                <div class="fc-event-main-frame">
                                    <div class="fc-event-time"></div>
                                    <div class="fc-event-title-container" style="display: flex; justify-content: space-between">
                                        <div class="fc-event-title fc-sticky">${event.title}</div>
                                        <div class="active-arrow">
                                            <svg width="21" height="22" viewBox="0 0 21 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <g clip-path="url(#clip0_2230_18787)">
                                                <path d="M16.09 6.63197L16.09 9.46563L14.8545 9.46563V7.50575L6.99049 15.3698L8.94994 15.3702L8.94994 16.6057L6.11671 16.6053C5.78905 16.6052 5.47482 16.475 5.24312 16.2434C5.01143 16.0117 4.88124 15.6974 4.88119 15.3698L4.88075 12.5365L6.11628 12.5365L6.11672 14.496L13.9807 6.63197L12.0208 6.63197V5.39644L14.8545 5.39644C15.1822 5.39649 15.4964 5.52668 15.7281 5.75837C15.9598 5.99007 16.09 6.3043 16.09 6.63197Z" fill="white"/>
                                                </g>
                                                <defs>
                                                <clipPath id="clip0_2230_18787">
                                                <rect width="14.8285" height="14.8285" fill="white" transform="matrix(-0.707107 -0.707107 -0.707107 0.707107 20.9707 11)"/>
                                                </clipPath>
                                                </defs>
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                                `;
                            
                            } else {
                                eventContent.innerHTML = `
                                <div class="fc-event-main-frame">
                                    <div class="fc-event-title-container" style="display: flex; justify-content: space-between">
                                        <div class="fc-event-title fc-sticky">
                                            ${event.title}
                                        </div>
                                        <div class="active-arrow">
                                            <svg width="21" height="22" viewBox="0 0 21 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <g clip-path="url(#clip0_2230_18787)">
                                                <path d="M16.09 6.63197L16.09 9.46563L14.8545 9.46563V7.50575L6.99049 15.3698L8.94994 15.3702L8.94994 16.6057L6.11671 16.6053C5.78905 16.6052 5.47482 16.475 5.24312 16.2434C5.01143 16.0117 4.88124 15.6974 4.88119 15.3698L4.88075 12.5365L6.11628 12.5365L6.11672 14.496L13.9807 6.63197L12.0208 6.63197V5.39644L14.8545 5.39644C15.1822 5.39649 15.4964 5.52668 15.7281 5.75837C15.9598 5.99007 16.09 6.3043 16.09 6.63197Z" fill="white"/>
                                                </g>
                                                <defs>
                                                <clipPath id="clip0_2230_18787">
                                                <rect width="14.8285" height="14.8285" fill="white" transform="matrix(-0.707107 -0.707107 -0.707107 0.707107 20.9707 11)"/>
                                                </clipPath>
                                                </defs>
                                            </svg>
                                        </div>
                                    </div>
                                </div>`;
                            }
                            return { domNodes: [eventContent] };
                        },
                        dateClick: function (info) {
                            if(window.innerWidth < 768) {
                                
                                const eventsOnDate = calendar.getEvents().filter(event => {
                                    var eventDate = event.start.toISOString().split('T')[0];

                                    return eventDate === info.dateStr; // Compara a data do evento com a data clicada
                                  });
                        
                                  // Captura o primeiro evento (se existir)
                                  if (eventsOnDate.length > 0) {
                                    const firstEvent = eventsOnDate[0];

                                    // Seleciona todas as células (removendo a classe antiga)
                                    document.querySelectorAll('.fc-day').forEach(cell => {
                                        cell.classList.remove('highlighted-date');
                                    });
                                    // Adiciona uma classe na data clicada
                                    const dateCell = document.querySelector(`[data-date="${info.dateStr}"]`);
                                    if (dateCell) {
                                        dateCell.classList.add('highlighted-date');
                                    }
                                    const $targetSlide = owl.find(`.m-calendar__list__item[data-slide-id="${firstEvent.id}"]`);
                                    const targetIndex = $targetSlide.data('index');
                                    owl.trigger('to.owl.carousel', [targetIndex, 300]);
                                    owl.find('.m-calendar__list__item').removeClass('--active');
                                    $targetSlide.addClass('--active');
                                    // $('.m-calendar__list__item.--active .m-calendar__list__item__title').on('click', function (e) {
                                    //     var event = calendar.getEventById($(this).parent().parent().data('slide-id'));                        
                                    //     attModalEvent(event);
                                    // });
                                  } 

                            }
                        },
                        eventDidMount: function(info) {
                            info.el.setAttribute('data-event-id', info.event.id);
                            const startDate = new Date(info.event.extendedProps.data_ini);
                            const endDate = info.event.extendedProps.data_fim ? new Date(info.event.extendedProps.data_fim) : null;

                            if (endDate) {
                                const eventDuration = endDate - startDate;
                                const oneDayInMillis = 24 * 60 * 60 * 1000; // 1 dia em milissegundos
                                if (eventDuration <= oneDayInMillis) {
                                    info.el.setAttribute('data-one-day', 'true');
                                }
                            }                            
                        },
                        eventClick: function (info) { 

                            // Adicionar a classe ao evento clicado
                            if(info.el.classList.contains('selected-event')) {
                                attModalEvent(info.event);
                            } else {
                                // Encontrar o último elemento correspondente no DOM e adicionar a classe 'selected-event'

                                // Remover a classe 'selected-event' de todos os eventos
                                document.querySelectorAll('.fc-event').forEach(event => {
                                    event.classList.remove('selected-event');
                                    event.classList.remove('last-selected-event');
                                });

                                const eventsActive = document.querySelectorAll('.fc-event[data-event-id="' + String(info.event.id) + '"]');
                                eventsActive.forEach(event => {
                                    event.classList.add('selected-event');
                                });
                                const lastEvent = eventsActive[eventsActive.length - 1];
                                if (!(window.innerWidth < 768 && lastEvent.hasAttribute('data-one-day'))) {
                                    lastEvent.classList.add('last-selected-event');
                                }
                                
                            }
                            lastClickedEvent = info.event;  

                            const $targetSlide = owl.find(`.m-calendar__list__item[data-slide-id="${info.event.id}"]`);
                            const targetIndex = $targetSlide.data('index'); 
                            owl.trigger('to.owl.carousel', [targetIndex, 300]);

                            owl.find('.m-calendar__list__item').removeClass('--active');

                            $targetSlide.addClass('--active');
                        },
                        events: events,
                    });
                    calendar.render();
                                        
                    // Pega o índice do slide ativo
                    const currentIndex2 = 0;
                    
                    if(window.innerWidth < 768) {
                        // Adiciona a classe '--active' ao slide ativo
                        //find by data-index
                        var activeSlide = owl.find('.m-calendar__list__item[data-index="' + currentIndex2 + '"]');
                        activeSlide.addClass('--active');
    
                        // $('.m-calendar__list__item.--active .m-calendar__list__item__title').on('click', function (e) {
                        //     var event = calendar.getEventById($(this).parent().parent().data('slide-id'));                        
                        //     attModalEvent(event);
                        // });
    
                        // Pega o id do evento do slide ativo
                        const eventId = activeSlide.data('slide-id');
        
                        // Pega o calendário
                        var eventsList = calendar.getEvents();
                        var eventById = eventsList.find(event => event.id === String(eventId));

                        document.querySelectorAll('.fc-event').forEach(event => {
                            event.classList.remove('selected-event');
                            event.classList.remove('last-selected-event');
                        });

                        const eventsActive = document.querySelectorAll('.fc-event[data-event-id="' + String(eventId) + '"]');
                        eventsActive.forEach(event => {
                            event.classList.add('selected-event');
                        });
                        const lastEvent = eventsActive[eventsActive.length - 1];
                        if (!(window.innerWidth < 768 && lastEvent.hasAttribute('data-one-day'))) {
                            lastEvent.classList.add('last-selected-event');
                        }

                        //pega data do evento
                        const eventDate = eventById.start.toISOString().split('T')[0];
                        const dayElement = document.querySelector(`[data-date="${eventDate}"]`);
                        if (dayElement) {
                            //remove class from other days
                            document.querySelectorAll('.highlighted-date').forEach(cell => {
                                cell.classList.remove('highlighted-date');
                            })
                            dayElement.classList.add('highlighted-date');
                        }
                    }


                    $('.open_modal_event').click(function (e) {
                        e.preventDefault();
                        var event = calendar.getEventById(this.id);
                        attModalEvent(event)
                    })

                    $('.owl-carousel .m-calendar__list__item').on('click', function () {
                        $('.m-calendar__date__btn').addClass('--active');
                        $('.m-calendar__carousel').css('margin-bottom', '-1px');
                        $('.calendario').css('display', 'block');
                        calendar.updateSize();

                        const eventId = $(this).data('slide-id'); // Recupera o ID do evento associado
                        const events = calendar.getEvents(); // Obtém todos os eventos do calendário
                        owl.find('.m-calendar__list__item').removeClass('--active');
                        $(this).addClass('--active');

                        // $('.m-calendar__list__item.--active .m-calendar__list__item__title').on('click', function (e) {
                        //     $(this).parent().parent().data('slide-id')
                        //     var event = calendar.getEventById($(this).parent().parent().data('slide-id'));                        
                        //     attModalEvent(event);
                        // });
                        
                        // Remove destaque de outros eventos
                        const eventToHighlight = events.find(event => event.id === String(eventId));
                        if (window.innerWidth > 768) { 

                            // Remover a classe 'selected-event' de todos os eventos
                            document.querySelectorAll('.fc-event').forEach(event => {
                                event.classList.remove('selected-event');
                                event.classList.remove('last-selected-event');
                            });

                            const eventsActive = document.querySelectorAll('.fc-event[data-event-id="' + String(eventId) + '"]');
                            eventsActive.forEach(event => {
                                event.classList.add('selected-event');
                            });
                            const lastEvent = eventsActive[eventsActive.length - 1];
                            if (!(window.innerWidth < 768 && lastEvent.hasAttribute('data-one-day'))) {
                                lastEvent.classList.add('last-selected-event');
                            }

                        } else {
                            calendar.setOption('contentHeight', 500);
                        }
                        
                        //add class to day event
                        const eventDate = eventToHighlight.start.toISOString().split('T')[0];
                        const dayElement = document.querySelector(`[data-date="${eventDate}"]`);
                        if (dayElement) {
                            //remove class from other days
                            document.querySelectorAll('.highlighted-date').forEach(cell => {
                                cell.classList.remove('highlighted-date');
                            })
                            dayElement.classList.add('highlighted-date');
                        }


                      });

                },
                error: function () {
                    // Lida com o erro da chamada segura
                }
            })
        }
        

        get('',valores)
    })
})

