/**
 * Agência Um - Lógica Principal do Frontend
 * * Este arquivo gerencia:
 * 1.  Toggle do menu mobile.
 * 2.  Toggle do modo escuro (dark mode) com persistência.
 * 3.  Animações ao rolar a página (IntersectionObserver).
 * 4.  Validação e envio do formulário de contato.
 *
 * O código foi escrito em Vanilla JS para performance e sem dependências.
 */

// Placeholders para configuração do proprietário do site
const OWNER_WHATSAPP = '{{OWNER_WHATSAPP}}'; // Ex: 5511999999999
const OWNER_EMAIL = '{{OWNER_EMAIL}}'; // Ex: contato@agenciaum.com.br

// Placeholders para configuração do EmailJS
// Substitua pelas suas chaves reais do EmailJS
const EMAILJS_CONFIG = {
    serviceID: '{{EMAILJS_SERVICE_ID}}',
    templateID: '{{EMAILJS_TEMPLATE_ID}}',
    publicKey: '{{EMAILJS_PUBLIC_KEY}}'
};

document.addEventListener('DOMContentLoaded', () => {
    // Inicializa todos os módulos da aplicação
    initMobileMenu();
    initDarkMode();
    initScrollAnimations();
    initContactForm();
});

/**
 * 1. Gerenciamento do Menu Mobile
 */
function initMobileMenu() {
    const menuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');

    if (menuButton && mobileMenu) {
        menuButton.addEventListener('click', () => {
            const isExpanded = menuButton.getAttribute('aria-expanded') === 'true';
            menuButton.setAttribute('aria-expanded', !isExpanded);
            mobileMenu.classList.toggle('hidden');
            document.body.classList.toggle('no-scroll', !isExpanded);
        });
    }
}

/**
 * 2. Gerenciamento do Modo Escuro (Dark Mode)
 */
function initDarkMode() {
    const themeToggleButtons = document.querySelectorAll('#dark-mode-toggle, #dark-mode-toggle-mobile');
    const sunIcon = `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>`;
    const moonIcon = `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>`;

    const applyTheme = (isDark) => {
        document.documentElement.classList.toggle('dark', isDark);
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        themeToggleButtons.forEach(btn => btn.innerHTML = isDark ? sunIcon : moonIcon);
    };
    
    // Verifica tema salvo ou preferência do sistema
    const isDarkMode = localStorage.getItem('theme') === 'dark' || 
                       (localStorage.getItem('theme') === null && window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    applyTheme(isDarkMode);

    themeToggleButtons.forEach(button => {
        button.addEventListener('click', () => {
            const isDark = document.documentElement.classList.contains('dark');
            applyTheme(!isDark);
        });
    });
}

/**
 * 3. Animações de Scroll (Fade/Slide in)
 */
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    
    // Respeita a preferência do usuário por movimento reduzido
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
        animatedElements.forEach(el => el.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target); // Anima apenas uma vez
            }
        });
    }, {
        threshold: 0.1 // O elemento é considerado visível com 10% de sua área na tela
    });

    animatedElements.forEach(el => observer.observe(el));
}


/**
 * 4. Validação e Envio do Formulário de Contato
 */
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const phoneInput = form.querySelector('#telefone');
    
    // Máscara para telefone
    phoneInput?.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        value = value.replace(/^(\d{2})(\d)/g, '($1) $2');
        value = value.replace(/(\d)(\d{4})$/, '$1-$2');
        e.target.value = value.slice(0, 15);
    });
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Verifica o campo honeypot
        if (form.website.value) {
            console.log('Spam detectado (honeypot preenchido).');
            return;
        }

        if (validateForm(form)) {
            await handleFormSubmission(form);
        }
    });
}

/**
 * Valida todos os campos do formulário
 * @param {HTMLFormElement} form - O formulário a ser validado
 * @returns {boolean} - True se o formulário for válido
 */
function validateForm(form) {
    let isValid = true;
    const inputs = form.querySelectorAll('[required]');

    inputs.forEach(input => {
        const errorMsgContainer = input.nextElementSibling;
        let message = '';
        
        // Validação geral
        if (!input.value.trim()) {
            message = 'Este campo é obrigatório.';
        } 
        // Validação específica por tipo
        else if (input.type === 'email' && !/^\S+@\S+\.\S+$/.test(input.value)) {
            message = 'Por favor, insira um e-mail válido.';
        }
        else if (input.minLength > 0 && input.value.length < input.minLength) {
            message = `O campo deve ter no mínimo ${input.minLength} caracteres.`;
        }

        if (message) {
            isValid = false;
            input.classList.add('invalid');
            if (errorMsgContainer) errorMsgContainer.textContent = message;
        } else {
            input.classList.remove('invalid');
            if (errorMsgContainer) errorMsgContainer.textContent = '';
        }
    });

    return isValid;
}

/**
 * Orquestra o envio do formulário
 * @param {HTMLFormElement} form - O formulário a ser enviado
 */
async function handleFormSubmission(form) {
    const submitButton = form.querySelector('button[type="submit"]');
    const spinner = form.querySelector('#form-spinner');
    
    // Desabilita o botão e mostra o spinner
    submitButton.disabled = true;
    spinner.classList.remove('hidden');

    try {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        const messageText = `
*Novo Pedido de Orçamento (Agência Um)*

*Nome:* ${data.nome}
*E-mail:* ${data.email}
*Telefone:* ${data.telefone}
*Serviço de Interesse:* ${data.servico}

*Mensagem:*
${data.mensagem}
        `.trim();
        
        // 1. Abre o WhatsApp em nova aba
        const whatsappUrl = `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(messageText)}`;
        window.open(whatsappUrl, '_blank');
        
        // 2. Tenta enviar por EmailJS
        let emailSent = false;
        if (typeof emailjs !== 'undefined' && EMAILJS_CONFIG.serviceID.includes('{{') === false) {
             try {
                await emailjs.send(EMAILJS_CONFIG.serviceID, EMAILJS_CONFIG.templateID, data, EMAILJS_CONFIG.publicKey);
                console.log('E-mail enviado com sucesso via EmailJS.');
                emailSent = true;
            } catch (error) {
                console.error('Falha ao enviar e-mail com EmailJS:', error);
                // Fallback para mailto:
                openMailto(messageText);
            }
        } else {
            console.warn('EmailJS não configurado. Utilizando fallback mailto:.');
            openMailto(messageText);
        }

        showToast('Sua mensagem foi enviada com sucesso! Entraremos em contato em breve.', 'success');
        form.reset();

    } catch (error) {
        console.error('Erro ao processar o formulário:', error);
        showToast('Ocorreu um erro ao enviar sua mensagem. Tente novamente.', 'error');
    } finally {
        // Reabilita o botão e esconde o spinner
        submitButton.disabled = false;
        spinner.classList.add('hidden');
        // Limpa mensagens de erro
        form.querySelectorAll('.form-error-msg').forEach(el => el.textContent = '');
        form.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
    }
}

/**
 * Função de fallback que abre o cliente de e-mail padrão.
 * @param {string} body - O corpo do e-mail.
 */
function openMailto(body) {
    const subject = "Pedido de Orçamento - Agência Um";
    const mailtoUrl = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoUrl);
}

/**
 * Exibe uma mensagem de feedback (toast).
 * @param {string} message - A mensagem a ser exibida.
 * @param {'success'|'error'} type - O tipo de mensagem.
 */
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    if (!toast || !toastMessage) return;

    toastMessage.textContent = message;
    toast.className = `fixed bottom-5 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg shadow-md text-white transition-opacity duration-300`; // Reset classes
    
    if (type === 'success') {
        toast.classList.add('bg-green-600');
    } else {
        toast.classList.add('bg-red-600');
    }
    
    toast.classList.remove('opacity-0');

    setTimeout(() => {
        toast.classList.add('opacity-0');
    }, 5000); // O toast some após 5 segundos
}