document.addEventListener('DOMContentLoaded', () => {
    
    const initChatbot = () => {
        const fab = document.getElementById('chatbot-fab');
        if (!fab) return;

        const fabBubble = document.getElementById('chatbot-fab-bubble');
        const chatWindow = document.getElementById('chatbot-window');
        const closeBtnMobile = document.getElementById('chatbot-close-mobile');
        const sendBtn = document.getElementById('chatbot-send');
        const input = document.getElementById('chatbot-input');
        const messagesContainer = document.getElementById('chatbot-messages');
        const suggestionChipsContainer = document.getElementById('chatbot-suggestion-chips');

        let isChatOpen = false;
        let botState = 'initial';

        // Boas-vindas em um único card compacto: não compete com as perguntas rápidas.
        const welcomeMessage = `
            <div class="zenga-chat-hero">
                <div class="zenga-chat-hello"><span class="zenga-chat-hello-icon">✦</span> OLÁ! EU SOU O ASSISTENTE ZENGA</div>
                <h4>Sua rotina contábil pode ser mais simples.</h4>
                <p>Posso te mostrar as automações da Zenga ou ajudar a identificar oportunidades no seu escritório.</p>
                <div class="zenga-chat-diagnostico">
                    <span class="zenga-chat-mini-badge">DIAGNÓSTICO GRATUITO</span>
                    <div class="zenga-chat-diagnostico-main">
                        <div class="zenga-chat-counter">06<small>perguntas</small></div>
                        <div><strong>Descubra onde ganhar tempo</strong><small>Um diagnóstico rápido da sua operação.</small></div>
                    </div>
                    <a href="https://zengatax.com.br/diagnostico/" target="_blank" rel="noopener noreferrer">Fazer meu diagnóstico <span aria-hidden="true">↗</span></a>
                </div>
            </div>`;

        const diagnosticMessage = `
            <div class="zenga-chat-diagnostico zenga-chat-diagnostico--reply">
                <span class="zenga-chat-mini-badge">DIAGNÓSTICO GRATUITO</span>
                <div class="zenga-chat-diagnostico-main">
                    <div class="zenga-chat-counter">06<small>perguntas</small></div>
                    <div><strong>Descubra onde ganhar tempo</strong><small>Identifique gargalos e oportunidades de automação.</small></div>
                </div>
                <a href="https://zengatax.com.br/diagnostico/" target="_blank" rel="noopener noreferrer">Fazer meu diagnóstico <span aria-hidden="true">↗</span></a>
            </div>`;

        const initialSuggestions = ["Como funciona?", "Quais as soluções?", "Agendar demonstração"];

        setTimeout(() => {
            if (!isChatOpen && fabBubble) {
                fabBubble.classList.add('active');
            }
        }, 2000);

        const toggleChat = () => {
            isChatOpen = !isChatOpen;
            if (fabBubble) fabBubble.classList.remove('active');
            fab.classList.toggle('active');
            chatWindow.classList.toggle('active');
            if (isChatOpen && messagesContainer.children.length === 0) {
                addBotMessage(welcomeMessage);
                addSuggestionChips(initialSuggestions);
                // Na abertura, mostra o INÍCIO do card, não o final escondido pelas sugestões.
                requestAnimationFrame(() => { messagesContainer.scrollTop = 0; });
            }
            if (isChatOpen) {
                input.focus();
            }
        };

        fab.addEventListener('click', toggleChat);
        if(closeBtnMobile) closeBtnMobile.addEventListener('click', toggleChat);

        const addMessage = (text, sender) => {
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${sender}-message`;
            const bubble = document.createElement('div');
            bubble.className = 'message-bubble';
            if (sender === 'bot') bubble.innerHTML = text;
            else bubble.textContent = text;
            if (sender === 'bot' && (text.includes('zenga-chat-hero') || text.includes('zenga-chat-diagnostico'))) messageDiv.classList.add('welcome-message');
            messageDiv.appendChild(bubble);
            messagesContainer.appendChild(messageDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        };

        const addBotMessage = (text) => addMessage(text, 'bot');
        const addUserMessage = (text) => addMessage(text, 'user');

        const addSuggestionChips = (suggestions) => {
            suggestionChipsContainer.innerHTML = '';
            if (!suggestions || suggestions.length === 0) return;
            
            suggestions.forEach(text => {
                const chip = document.createElement('button');
                chip.className = 'chip';
                chip.innerText = text;
                chip.addEventListener('click', () => {
                    handleSendMessage(text);
                });
                suggestionChipsContainer.appendChild(chip);
            });
        };
        
        const showTypingIndicator = () => {
            const indicator = document.createElement('div');
            indicator.className = 'message bot-message typing-indicator';
            indicator.innerHTML = '<span></span><span></span><span></span>';
            messagesContainer.appendChild(indicator);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        };
        
        const removeTypingIndicator = () => {
            const indicator = messagesContainer.querySelector('.typing-indicator');
            if (indicator) messagesContainer.removeChild(indicator);
        };

        const getBotResponse = (userInput) => {
            const text = userInput.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            let response = { text: '', suggestions: [] };
            const defaultResponse = 'Desculpe, não entendi. Que tal escolher uma das opções abaixo?';
            const encodedText = encodeURIComponent("Olá! Gostaria de agendar uma reunião de apresentação do sistema Zenga.");
            const whatsappLink = `https://wa.me/5541987132156?text=${encodedText}`;

            if (text.includes('diagnostico')) {
                response.text = diagnosticMessage;
                response.suggestions = ["Como funciona?", "Agendar Reunião"];
                botState = 'initial';
            } else if (botState === 'awaiting_schedule_confirmation' && (/\bsim\b/.test(text) || /\bquero agendar\b/.test(text))) {
                response.text = `Ótimo! Para agendar, por favor, nos chame diretamente no WhatsApp clicando no link: <a href="${whatsappLink}" target="_blank">Iniciar Conversa</a>. Já deixei uma mensagem pronta para você!`;
                botState = 'initial';
                response.suggestions = initialSuggestions;
            } else if (text.includes('preco') || text.includes('plano') || text.includes('valor')) {
                response.text = 'Temos planos flexíveis para atender sua necessidade! O plano <strong>Básico</strong> começa em R$ 399,00 e o <strong>Avançado</strong> em R$ 699,00. Também temos opções personalizadas. Você pode ver todos os detalhes na nossa seção de <a href="#plans" onclick="document.getElementById(\'chatbot-fab\').click()">Planos</a>.';
            } else if (text.includes('caixa postal') || text.includes('caixapostal') || text.includes('mensagens da receita') || text.includes('mensagens do e-cac')) {
                response.text = 'Com a <strong>Caixa Postal e-CAC</strong>, você pode consultar e monitorar as mensagens da Receita Federal das empresas de forma centralizada, sem precisar fazer consultas manuais ao portal.';
                response.suggestions = ["Situação Fiscal", "Simples Nacional", "Agendar demonstração"];
            } else if (text.includes('simples nacional') || text.trim() === 'simples' || text.includes('pgdas') || /^das[?! .]*$/.test(text.trim()) || /\bguias? das[?! .]*$/.test(text.trim()) || /\bDAS\b/.test(userInput)) {
                response.text = 'A Zenga automatiza a geração do <strong>PGDAS-D e das guias DAS</strong> em lote, com controle centralizado das empresas do Simples Nacional.';
                response.suggestions = ["Caixa Postal e-CAC", "Situação Fiscal", "Agendar demonstração"];
            } else if (text.includes('situacao fiscal') || text.includes('pendencia') || text.includes('regularidade fiscal')) {
                response.text = 'Com a <strong>Situação Fiscal</strong>, você pode realizar consultas e emitir relatórios, acompanhando as pendências federais e previdenciárias da sua carteira de empresas em um único ambiente.';
                response.suggestions = ["Caixa Postal e-CAC", "Simples Nacional", "Agendar demonstração"];
            } else if (text.includes('dctfweb') || text.includes('dctf')) {
                response.text = `Nossa solução para a <strong>DCTFWeb</strong> foi projetada para eliminar o trabalho manual. Com o Zenga, você consegue:<br><br>
                - <strong>Transmitir em lote:</strong> Envie centenas de declarações de uma só vez, sem precisar acessar o eCAC.<br>
                - <strong>Baixar recibos e guias em lote:</strong> Obtenha todos os documentos com um único clique.<br>
                - <strong>Monitorar o status:</strong> Acompanhe em tempo real o andamento de cada transmissão.`;
                response.suggestions = ["O que é MIT?", "E os DARFs?", "Agendar Reunião"];
            } else if (/\bmit\b/.test(text)) {
                response.text = `Com nossa automação para o <strong>MIT</strong> (Módulo de Integração Tributária), você tem o encerramento e o <strong>controle total</strong> das suas obrigações, com acompanhamento visual em tela e a possibilidade de exportar relatórios completos.`;
                response.suggestions = ["E a DCTFWeb?", "Como funciona a importação?", "Ver Planos"];
            } else if (text.includes('darf')) {
                 response.text = `Sim! Facilitamos a <strong>emissão e download em lote de Recibos e DARFs</strong>, tanto dos tributos do MIT (PIS, COFINS, IRPJ, CSLL, IPI) quanto Previdenciário e Reinf.`;
                 response.suggestions = ["Como funciona?", "Ver Planos", "Agendar Reunião"];
            } else if (text.includes('como funciona') || text.includes('passos')) {
                response.text = 'A Zenga centraliza sua carteira de empresas e automatiza transmissões de MIT e DCTFWeb, geração de guias, Simples Nacional, consultas de situação fiscal e monitoramento da Caixa Postal e-CAC. Tudo em uma plataforma <strong>100% em nuvem e via API SERPRO</strong>, sem depender de acessos manuais ao portal e-CAC.';
                response.suggestions = ["Quais as soluções?", "É seguro?", "Agendar Reunião"];
            } else if (text.includes('seguro') || text.includes('seguranca')) {
                response.text = 'Com certeza! A segurança é nossa prioridade. O Zenga trabalha em total conformidade com a <strong>LGPD</strong> (Lei Geral de Proteção de Dados). Seus dados são armazenados em <strong>nuvem</strong> com os mais altos padrões de segurança e o acesso à plataforma é protegido por <strong>login individual</strong>.';
                response.suggestions = ["Como funciona?", "Ver Planos", "Agendar Reunião"];
            } else if (text.includes('soluc')) {
                 response.text = `A Zenga automatiza rotinas contábeis, fiscais e previdenciárias: <strong>MIT, DCTFWeb, guias DARF, Simples Nacional, Situação Fiscal e Caixa Postal e-CAC</strong>. Qual solução você gostaria de conhecer melhor?`;
                 response.suggestions = ["MIT", "DCTFWeb", "DARFs", "Simples Nacional", "Situação Fiscal", "Caixa Postal e-CAC"];
            } else if (text.includes('importar') || text.includes('transmitir') || text.includes('lote')) {
                response.text = 'Sim! Nossa plataforma é feita para otimizar seu tempo. Você pode fazer a <strong>importação de arquivos em lote</strong> e realizar a <strong>transmissão em massa</strong> para a fila de processamento, sem esforço manual.';
            } else if (text.includes('monitorar') || text.includes('acompanhar') || text.includes('status')) {
                response.text = 'Com certeza. Oferecemos um painel para <strong>acompanhamento centralizado</strong> onde você monitora o status de todas as obrigações em <strong>tempo real</strong>.';
            } else if (text.includes('integra') || text.includes('parceiro') || text.includes('dominio') || text.includes('sci')) {
                response.text = 'Nosso sistema faz parte de um ecossistema com parceiros confiáveis, incluindo <strong>Domínio Sistemas</strong> e <strong>SCI Sistemas</strong>, garantindo uma integração fluida com seu software contábil.';
            } else if (text.includes('reuniao') || text.includes('apresentacao') || text.includes('conversar') || text.includes('contato') || text.includes('agendar')) {
                response.text = `Claro! Adoraríamos apresentar o Zenga para você. Nosso e-mail é <strong>contato@zengatax.com.br</strong> e nosso WhatsApp é <strong>+55 (41) 98713-2156</strong>. Deseja agendar uma apresentação agora?`;
                response.suggestions = ['Sim, quero agendar!', 'Não, obrigado.'];
                botState = 'awaiting_schedule_confirmation';
            } else if (text.includes('ola') || text.includes('oi')) {
                response.text = 'Olá! Que bom ver você por aqui. Em que posso ajudar?';
                response.suggestions = initialSuggestions;
            } else if (text.includes('obrigado') || text.includes('obrigada') || text.includes('nao')) {
                response.text = 'De nada! Se precisar de mais alguma coisa, é só chamar.';
                response.suggestions = initialSuggestions;
                botState = 'initial';
            } else {
                response.text = defaultResponse;
                response.suggestions = initialSuggestions;
                botState = 'initial';
            }
            
            return response;
        };

        const handleSendMessage = (messageOverride = null) => {
            const messageText = messageOverride || input.value.trim();
            if (messageText === '') return;

            addUserMessage(messageText);
            input.value = '';
            suggestionChipsContainer.innerHTML = '';

            showTypingIndicator();

            setTimeout(() => {
                removeTypingIndicator();
                const botResponse = getBotResponse(messageText);
                addBotMessage(botResponse.text);
                if (botResponse.suggestions && botResponse.suggestions.length > 0) {
                    addSuggestionChips(botResponse.suggestions);
                }
            }, 1500);
        };

        sendBtn.addEventListener('click', () => handleSendMessage());
        input.addEventListener('keypress', (event) => {
            if (event.key === 'Enter') handleSendMessage();
        });
    };
    
    initChatbot();
});