// Configuración general
const CONFIG = {
    animationDuration: 300,
    scrollOffset: 80,
    maxFileSize: 100 * 1024 * 1024, // 100MB
    allowedFileTypes: ['.dcm', '.zip', '.pdf'],
    emailRegex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    phoneRegex: /^[\+]?[1-9][\d]{0,15}$/
};

// Estado de la aplicación
const AppState = {
    isLoading: false,
    formData: {},
    currentSection: 'home'
};

// Inicialización cuando el DOM está listo
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Función principal de inicialización
function initializeApp() {
    setupNavigation();
    setupScrollAnimations();
    setupFormValidation();
    setupFileUpload();
    setupSmoothScrolling();
    setupAccordion();
    setupIntersectionObserver();
    setupPWAFeatures();
    
    console.log('🧠 Neuroimágenes App inicializada correctamente');
}

// ========== NAVEGACIÓN ==========
function setupNavigation() {
    const navbar = document.querySelector('.navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Efecto de scroll en el navbar
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
    
    // Resaltar enlace activo
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (href.startsWith('#')) {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    scrollToElement(targetElement);
                    updateActiveNavLink(this);
                }
            }
        });
    });
    
    // Colapsar navbar en móvil después de click
    const navbarToggler = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.querySelector('.navbar-collapse');
    
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navbarCollapse.classList.contains('show')) {
                navbarToggler.click();
            }
        });
    });
}

function updateActiveNavLink(activeLink) {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    activeLink.classList.add('active');
}

// ========== SCROLL SUAVE ==========
function setupSmoothScrolling() {
    const buttons = document.querySelectorAll('a[href^="#"]');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            e.preventDefault();
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                scrollToElement(targetElement);
            }
        });
    });
}

function scrollToElement(element) {
    const offsetTop = element.offsetTop - CONFIG.scrollOffset;
    
    window.scrollTo({
        top: offsetTop,
        behavior: 'smooth'
    });
}

// ========== ANIMACIONES DE SCROLL ==========
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observar elementos que deben animarse
    const animatedElements = document.querySelectorAll(
        '.process-card, .service-item, .pricing-card, .contact-card, .accordion-item'
    );
    
    animatedElements.forEach(el => {
        observer.observe(el);
    });
}

// ========== INTERSECTION OBSERVER PARA NAVEGACIÓN ==========
function setupIntersectionObserver() {
    const sections = document.querySelectorAll('section[id]');
    
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                AppState.currentSection = id;
                
                // Actualizar navegación activa
                const correspondingNavLink = document.querySelector(`a[href="#${id}"]`);
                if (correspondingNavLink) {
                    updateActiveNavLink(correspondingNavLink);
                }
            }
        });
    }, {
        threshold: 0.6,
        rootMargin: '-80px 0px -20% 0px'
    });
    
    sections.forEach(section => {
        sectionObserver.observe(section);
    });
}

// ========== ACORDEÓN FAQ ==========
function setupAccordion() {
    const accordionButtons = document.querySelectorAll('.accordion-button');
    
    accordionButtons.forEach(button => {
        button.addEventListener('click', function() {
            const target = this.getAttribute('data-bs-target');
            const accordionItem = this.closest('.accordion-item');
            
            // Agregar animación suave
            setTimeout(() => {
                if (!this.classList.contains('collapsed')) {
                    accordionItem.classList.add('active');
                } else {
                    accordionItem.classList.remove('active');
                }
            }, 100);
        });
    });
}

// ========== VALIDACIÓN DE FORMULARIO ==========
function setupFormValidation() {
    const form = document.getElementById('consultationForm');
    const submitButton = form.querySelector('button[type="submit"]');
    
    // Validación en tiempo real
    const inputs = form.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => clearFieldError(input));
    });
    
    // Manejo del envío del formulario
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            submitForm(this);
        }
    });
    
    // Validación del checkbox de consentimiento
    const consentCheckbox = document.getElementById('consent');
    consentCheckbox.addEventListener('change', function() {
        updateSubmitButtonState();
    });
}

function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.getAttribute('name') || field.id;
    let isValid = true;
    let errorMessage = '';
    
    // Limpiar errores previos
    clearFieldError(field);
    
    // Validaciones específicas
    if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = 'Este campo es obligatorio';
    } else if (field.type === 'email' && value && !CONFIG.emailRegex.test(value)) {
        isValid = false;
        errorMessage = 'Ingrese un email válido';
    } else if (field.type === 'tel' && value && !CONFIG.phoneRegex.test(value)) {
        isValid = false;
        errorMessage = 'Ingrese un teléfono válido';
    }
    
    if (!isValid) {
        showFieldError(field, errorMessage);
    }
    
    return isValid;
}

function showFieldError(field, message) {
    field.classList.add('is-invalid');
    
    // Crear o actualizar mensaje de error
    let errorDiv = field.parentNode.querySelector('.invalid-feedback');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'invalid-feedback';
        field.parentNode.appendChild(errorDiv);
    }
    errorDiv.textContent = message;
}

function clearFieldError(field) {
    field.classList.remove('is-invalid');
    const errorDiv = field.parentNode.querySelector('.invalid-feedback');
    if (errorDiv) {
        errorDiv.remove();
    }
}

function validateForm() {
    const form = document.getElementById('consultationForm');
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    // Validar consentimiento
    const consentCheckbox = document.getElementById('consent');
    if (!consentCheckbox.checked) {
        showNotification('Debe aceptar el consentimiento informado', 'warning');
        isValid = false;
    }
    
    return isValid;
}

function updateSubmitButtonState() {
    const form = document.getElementById('consultationForm');
    const submitButton = form.querySelector('button[type="submit"]');
    const consentCheckbox = document.getElementById('consent');
    
    if (consentCheckbox.checked) {
        submitButton.disabled = false;
        submitButton.classList.remove('disabled');
    } else {
        submitButton.disabled = true;
        submitButton.classList.add('disabled');
    }
}

// ========== MANEJO DE ARCHIVOS ==========
function setupFileUpload() {
    const fileInput = document.querySelector('input[type="file"]');
    
    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelection);
        
        // Drag and drop
        const formSection = fileInput.closest('.col-12');
        formSection.addEventListener('dragover', handleDragOver);
        formSection.addEventListener('drop', handleFileDrop);
    }
}

function handleFileSelection(event) {
    const file = event.target.files[0];
    if (file) {
        validateFile(file);
    }
}

function handleDragOver(event) {
    event.preventDefault();
    event.currentTarget.classList.add('drag-over');
}

function handleFileDrop(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('drag-over');
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
        const fileInput = event.currentTarget.querySelector('input[type="file"]');
        fileInput.files = files;
        validateFile(files[0]);
    }
}

function validateFile(file) {
    const fileInput = document.querySelector('input[type="file"]');
    
    // Validar tamaño
    if (file.size > CONFIG.maxFileSize) {
        showFieldError(fileInput, 'El archivo es demasiado grande (máximo 100MB)');
        fileInput.value = '';
        return false;
    }
    
    // Validar tipo
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    if (!CONFIG.allowedFileTypes.includes(fileExtension)) {
        showFieldError(fileInput, 'Tipo de archivo no permitido');
        fileInput.value = '';
        return false;
    }
    
    clearFieldError(fileInput);
    showNotification(`Archivo "${file.name}" seleccionado correctamente`, 'success');
    return true;
}

// ========== ENVÍO DE FORMULARIO ==========
function submitForm(form) {
    if (AppState.isLoading) return;
    
    AppState.isLoading = true;
    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.innerHTML;
    
    // Mostrar estado de carga
    submitButton.innerHTML = '<i class="bi bi-hourglass-split me-2"></i>Enviando...';
    submitButton.classList.add('loading');
    submitButton.disabled = true;
    
    // Recopilar datos del formulario
    const formData = new FormData(form);
    AppState.formData = Object.fromEntries(formData.entries());
    
    // Simular envío (aquí conectarías con tu backend)
    setTimeout(() => {
        // Resetear estado
        AppState.isLoading = false;
        submitButton.innerHTML = originalText;
        submitButton.classList.remove('loading');
        submitButton.disabled = false;
        
        // Mostrar confirmación
        showSuccessModal();
        
        // Limpiar formulario
        form.reset();
        updateSubmitButtonState();
        
    }, 2000);
}

function showSuccessModal() {
    const modalHtml = `
        <div class="modal fade" id="successModal" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header border-0">
                        <h5 class="modal-title text-primary">
                            <i class="bi bi-check-circle-fill me-2"></i>
                            Solicitud enviada
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <p class="mb-3">Su solicitud ha sido enviada correctamente.</p>
                        <p class="mb-0">
                            <strong>Próximos pasos:</strong><br>
                            1. Recibirá una confirmación por email<br>
                            2. Le enviaremos los datos para el pago<br>
                            3. Una vez confirmado el pago, comenzaremos el análisis
                        </p>
                    </div>
                    <div class="modal-footer border-0">
                        <button type="button" class="btn btn-primary" data-bs-dismiss="modal">
                            Entendido
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Agregar modal al DOM
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Mostrar modal
    const modal = new bootstrap.Modal(document.getElementById('successModal'));
    modal.show();
    
    // Limpiar modal del DOM cuando se cierre
    document.getElementById('successModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });
}

// ========== NOTIFICACIONES ==========
function showNotification(message, type = 'info') {
    const notificationId = 'notification-' + Date.now();
    const notificationHtml = `
        <div id="${notificationId}" class="alert alert-${type} alert-dismissible fade show position-fixed" 
             style="top: 100px; right: 20px; z-index: 9999; min-width: 300px;">
            <i class="bi bi-${getNotificationIcon(type)} me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', notificationHtml);
    
    // Auto-remover después de 5 segundos
    setTimeout(() => {
        const notification = document.getElementById(notificationId);
        if (notification) {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 150);
        }
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        success: 'check-circle-fill',
        warning: 'exclamation-triangle-fill',
        danger: 'x-circle-fill',
        info: 'info-circle-fill'
    };
    return icons[type] || icons.info;
}

// ========== FUNCIONES PWA ==========
function setupPWAFeatures() {
    // Registrar Service Worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then((registration) => {
                    console.log('SW registrado: ', registration);
                })
                .catch((registrationError) => {
                    console.log('SW registration falló: ', registrationError);
                });
        });
    }
    
    // Detectar instalación de PWA
    let deferredPrompt;
    
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        showInstallBanner();
    });
    
    // Detectar si ya está instalada
    window.addEventListener('appinstalled', (evt) => {
        console.log('PWA instalada');
        hideInstallBanner();
    });
}

function showInstallBanner() {
    const bannerHtml = `
        <div id="installBanner" class="alert alert-primary alert-dismissible fade show position-fixed" 
             style="bottom: 20px; left: 50%; transform: translateX(-50%); z-index: 9999; max-width: 400px;">
            <div class="d-flex align-items-center">
                <i class="bi bi-phone me-2"></i>
                <span class="flex-grow-1">¿Instalar como app móvil?</span>
                <button id="installButton" class="btn btn-sm btn-outline-primary me-2">Instalar</button>
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', bannerHtml);
    
    document.getElementById('installButton').addEventListener('click', installPWA);
}

function installPWA() {
    const deferredPrompt = window.deferredPrompt;
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('Usuario aceptó instalar PWA');
            }
            window.deferredPrompt = null;
            hideInstallBanner();
        });
    }
}

function hideInstallBanner() {
    const banner = document.getElementById('installBanner');
    if (banner) {
        banner.remove();
    }
}

// ========== UTILIDADES GENERALES ==========

// Debounce function para optimizar rendimiento
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function para scroll events
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Formatear números para precios
function formatPrice(amount) {
    return new Intl.NumberFormat('es-AR', {
        style: 'currency',
        currency: 'ARS',
        minimumFractionDigits: 0
    }).format(amount);
}

// Detectar dispositivo móvil
function isMobile() {
    return window.innerWidth <= 768;
}

// Obtener información del navegador para analytics
function getBrowserInfo() {
    return {
        userAgent: navigator.userAgent,
        language: navigator.language,
        platform: navigator.platform,
        screenWidth: screen.width,
        screenHeight: screen.height,
        viewport: {
            width: window.innerWidth,
            height: window.innerHeight
        }
    };
}

// ========== EVENTOS DE RENDIMIENTO ==========

// Optimizar scroll events
const optimizedScrollHandler = throttle(() => {
    // Manejar efectos de scroll optimizados
    const scrollTop = window.pageYOffset;
    
    // Parallax effect sutil en hero
    const heroSection = document.querySelector('.hero-section');
    if (heroSection && scrollTop < window.innerHeight) {
        const parallaxSpeed = scrollTop * 0.1;
        heroSection.style.transform = `translateY(${parallaxSpeed}px)`;
    }
}, 16); // ~60fps

window.addEventListener('scroll', optimizedScrollHandler);

// Optimizar resize events
const optimizedResizeHandler = debounce(() => {
    // Recalcular dimensiones si es necesario
    AppState.viewport = {
        width: window.innerWidth,
        height: window.innerHeight,
        isMobile: isMobile()
    };
    
    // Reajustar elementos si es necesario
    if (AppState.viewport.isMobile !== isMobile()) {
        // El dispositivo cambió de orientación o tamaño
        location.reload(); // Reiniciar si hay cambios significativos
    }
}, 250);

window.addEventListener('resize', optimizedResizeHandler);

// ========== MANEJO DE ERRORES ==========
window.addEventListener('error', (event) => {
    console.error('Error global capturado:', event.error);
    
    // En producción, aquí enviarías el error a un servicio de logging
    if (AppState.isProduction) {
        // sendErrorToLoggingService(event.error);
    }
});

// Manejo de errores de promesas no capturadas
window.addEventListener('unhandledrejection', (event) => {
    console.error('Promesa rechazada no manejada:', event.reason);
    
    // Prevenir que aparezca en la consola del navegador
    event.preventDefault();
});

// ========== FUNCIONES DE ACCESIBILIDAD ==========

// Mejorar navegación por teclado
document.addEventListener('keydown', (event) => {
    // Escape para cerrar modales
    if (event.key === 'Escape') {
        const openModal = document.querySelector('.modal.show');
        if (openModal) {
            const modal = bootstrap.Modal.getInstance(openModal);
            modal?.hide();
        }
    }
    
    // Enter en botones personalizados
    if (event.key === 'Enter' && event.target.classList.contains('custom-button')) {
        event.target.click();
    }
});

// Anunciar cambios de página para lectores de pantalla
function announcePageChange(sectionName) {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = `Navegando a sección: ${sectionName}`;
    
    document.body.appendChild(announcement);
    
    setTimeout(() => {
        document.body.removeChild(announcement);
    }, 1000);
}

// ========== DATOS DE CONFIGURACIÓN ==========

// Configuración para diferentes entornos
const ENVIRONMENT_CONFIG = {
    development: {
        apiUrl: 'http://localhost:3000/api',
        debug: true,
        analytics: false
    },
    production: {
        apiUrl: 'https://api.drasterffen.com',
        debug: false,
        analytics: true
    }
};

// Detectar entorno
const isDevelopment = window.location.hostname === 'localhost' || 
                     window.location.hostname === '127.0.0.1';

AppState.environment = isDevelopment ? 'development' : 'production';
AppState.config = ENVIRONMENT_CONFIG[AppState.environment];

// ========== MANIFEST.JSON PARA PWA ==========
// Crear manifest dinámicamente si no existe
function createManifest() {
    const manifestData = {
        name: "Neuroimágenes - Dra. Marina Steffen",
        short_name: "Neuroimágenes",
        description: "Segunda opinión en neuroimágenes - Consultas especializadas",
        start_url: "/",
        display: "standalone",
        background_color: "#1e3a8a",
        theme_color: "#1e3a8a",
        orientation: "portrait",
        icons: [
            {
                src: "icons/icon-192x192.png",
                sizes: "192x192",
                type: "image/png"
            },
            {
                src: "icons/icon-512x512.png",
                sizes: "512x512",
                type: "image/png"
            }
        ],
        categories: ["medical", "health", "productivity"],
        lang: "es-AR",
        dir: "ltr"
    };
    
    // Verificar si ya existe el manifest
    if (!document.querySelector('link[rel="manifest"]')) {
        const manifestBlob = new Blob([JSON.stringify(manifestData)], {
            type: 'application/json'
        });
        const manifestURL = URL.createObjectURL(manifestBlob);
        
        const link = document.createElement('link');
        link.rel = 'manifest';
        link.href = manifestURL;
        document.head.appendChild(link);
    }
}

// Inicializar manifest si es necesario
createManifest();

// ========== ANALYTICS SIMPLES ==========
function trackEvent(eventName, properties = {}) {
    if (!AppState.config.analytics) return;
    
    // Simular tracking de eventos
    const eventData = {
        event: eventName,
        timestamp: new Date().toISOString(),
        properties: {
            ...properties,
            page: AppState.currentSection,
            userAgent: navigator.userAgent
        }
    };
    
    console.log('📊 Analytics Event:', eventData);
    
    // Aquí integrarías con Google Analytics, Mixpanel, etc.
    // gtag('event', eventName, properties);
}

// Trackear eventos importantes
document.addEventListener('DOMContentLoaded', () => {
    trackEvent('page_load');
});

// Trackear clics en botones importantes
document.addEventListener('click', (event) => {
    const target = event.target;
    
    if (target.classList.contains('btn-primary') || target.classList.contains('btn-accent')) {
        trackEvent('button_click', {
            button_text: target.textContent.trim(),
            section: AppState.currentSection
        });
    }
});

// ========== LOGGING Y DEBUG ==========
const Logger = {
    info: (message, data = null) => {
        if (AppState.config.debug) {
            console.log(`ℹ️ ${message}`, data);
        }
    },
    
    warn: (message, data = null) => {
        console.warn(`⚠️ ${message}`, data);
    },
    
    error: (message, error = null) => {
        console.error(`❌ ${message}`, error);
    },
    
    success: (message, data = null) => {
        if (AppState.config.debug) {
            console.log(`✅ ${message}`, data);
        }
    }
};

// Exportar funciones principales para uso global
window.NeuroApp = {
    scrollToElement,
    showNotification,
    validateForm,
    trackEvent,
    Logger,
    AppState
};

Logger.success('Aplicación de Neuroimágenes cargada completamente');

// ========== SERVICE WORKER INLINE ==========
// Crear service worker básico si no existe
if ('serviceWorker' in navigator && !navigator.serviceWorker.controller) {
    const swCode = `
        const CACHE_NAME = 'neuroapp-v1';
        const urlsToCache = [
            '/',
            '/styles.css',
            '/script.js',
            'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css',
            'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js',
            'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css'
        ];

        self.addEventListener('install', event => {
            event.waitUntil(
                caches.open(CACHE_NAME)
                    .then(cache => cache.addAll(urlsToCache))
            );
        });

        self.addEventListener('fetch', event => {
            event.respondWith(
                caches.match(event.request)
                    .then(response => {
                        if (response) {
                            return response;
                        }
                        return fetch(event.request);
                    })
            );
        });
    `;
    
    const swBlob = new Blob([swCode], { type: 'application/javascript' });
    const swUrl = URL.createObjectURL(swBlob);
    
    navigator.serviceWorker.register(swUrl)
        .then(() => Logger.success('Service Worker registrado'))
        .catch(error => Logger.error('Error registrando Service Worker', error));
}