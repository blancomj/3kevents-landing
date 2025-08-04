// Video data
const videos = [
    {
        id: "daN8omTRF9k",
        title: "Lanzamiento de Producto",
        thumbnail: "https://img.youtube.com/vi/daN8omTRF9k/maxresdefault.jpg"
    },
    {
        id: "vOHR5FUVmmg",
        title: "Conferencia Internacional",
        thumbnail: "https://img.youtube.com/vi/vOHR5FUVmmg/maxresdefault.jpg"
    },
    {
        id: "A7PU4jb8F0o",
        title: "Evento Social Premium",
        thumbnail: "https://img.youtube.com/vi/A7PU4jb8F0o/maxresdefault.jpg"
    },
    {
        id: "hOhBs9TyBWQ",
        title: "Celebración Especial",
        thumbnail: "https://img.youtube.com/vi/hOhBs9TyBWQ/maxresdefault.jpg"
    },
    {
        id: "grRMG3iPM4w",
        title: "Evento Corporativo 2024",
        thumbnail: "https://img.youtube.com/vi/grRMG3iPM4w/maxresdefault.jpg"
    }
];

// Documents data
const documents = [
    {
        title: "Nuestro Portafolio",
        description: "Descubre nuestras propuestas para eventos empresariales, conferencias y lanzamientos.",
        image: "public/Banner3k.png",
        downloadUrl: "documentos/PORTAFOLIO3KVF.pdf"
    },
    {
        title: "Electrolit Fiesta de Verano",
        description: "Explora nuestras ideas para bodas, quinceañeros, aniversarios y celebraciones especiales.",
        image: "public/electrolit.PNG",
        downloadUrl: "documentos/Electrolitfinl31AGOSTO.pdf"
    },
    {
        title: "El Fiestón",
        description: "Conoce nuestros servicios exclusivos de decoración, catering y entretenimiento.",
        image: "public/Fieston.PNG",
        downloadUrl: "documentos/PresentacionelFieston.pdf"
    },
    {
        title: "Festival del Dulce",
        description: "Soluciones innovadoras para eventos híbridos y completamente virtuales.",
        image: "public/Festivadulce.PNG",
        downloadUrl: "documentos/FestivaldelDulce2025.pdf"
    }
];

// Global state
let currentVideoIndex = 0;
let isVideoPlaying = true;
let isVideoMuted = true;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
    initializeLucideIcons();
    initializeHeroVideo();
    initializeVideoGallery();
    initializeDocuments();
    initializeContactForm();
    initializeSmoothScrolling();
    initializeLazyLoading();
    initializeTouchGestures();
    initializeFormValidation();
    initializeProgressIndicators();

    // Test document paths
    testDocumentPaths();
});

// Initialize Lucide icons
function initializeLucideIcons() {
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// Initialize Hero Video with YouTube iframe
function initializeHeroVideo() {
    const heroVideo = document.getElementById('hero-video');
    const heroSection = document.getElementById('hero');
    const scrollIndicator = heroSection?.querySelector('.animate-bounce');

    if (!heroVideo || !heroSection) {
        console.error('Hero video elements not found');
        return;
    }

    console.log('Hero video initialized:', heroVideo.src);

    // Handle YouTube iframe events through postMessage API
    window.addEventListener('message', function (event) {
        if (event.origin !== 'https://www.youtube.com') return;

        try {
            const data = JSON.parse(event.data);
            if (data.event === 'onStateChange') {
                // YouTube video state changed
                console.log('YouTube video state:', data.info);
            }
        } catch (e) {
            // Ignore parsing errors
        }
    });

    // Smooth scroll to next section when clicking scroll indicator
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', () => {
            const nextSection = document.getElementById('video-gallery');
            if (nextSection) {
                nextSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    }

    // Add button functionality
    const ctaButton = heroSection.querySelector('button');
    if (ctaButton) {
        ctaButton.addEventListener('click', () => {
            const videoGallery = document.getElementById('video-gallery');
            if (videoGallery) {
                videoGallery.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    }

    // Intersection Observer for performance optimization
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Hero is visible, ensure video is playing
                console.log('Hero section is visible');
            } else {
                // Hero is not visible, could pause video for performance
                console.log('Hero section is not visible');
            }
        });
    }, {
        threshold: 0.1
    });

    observer.observe(heroSection);
}

// Video Gallery Functions
function initializeVideoGallery() {
    generateVideoThumbnails();
    updateMainVideo(0);

    // Navigation buttons
    document.getElementById('prev-video').addEventListener('click', previousVideo);
    document.getElementById('next-video').addEventListener('click', nextVideo);
}

function generateVideoThumbnails() {
    const container = document.getElementById('video-thumbnails');
    container.innerHTML = '';

    // Generate progress indicators
    generateProgressIndicators();

    videos.forEach((video, index) => {
        const thumbnailCard = document.createElement('div');
        thumbnailCard.className = `thumbnail-card ${index === currentVideoIndex ? 'active' : ''}`;
        thumbnailCard.onclick = () => updateMainVideo(index);

        thumbnailCard.innerHTML = `
            <div class="aspect-video relative overflow-hidden">
                <img
                    src="${video.thumbnail}"
                    alt="${video.title}"
                    class="w-full h-full object-cover"
                    loading="lazy"
                />
                <div class="play-overlay">
                    <i data-lucide="play" class="h-8 w-8 text-white drop-shadow-lg"></i>
                </div>
            </div>
            <div class="p-3">
                <h4 class="font-semibold text-sm text-center text-white line-clamp-2">
                    ${video.title}
                </h4>
            </div>
        `;

        container.appendChild(thumbnailCard);
    });

    // Re-initialize icons for new elements
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function updateMainVideo(index) {
    currentVideoIndex = index;
    const video = videos[index];
    const mainPlayer = document.getElementById('main-video-player');
    const titleElement = document.getElementById('current-video-title');
    const loadingElement = document.getElementById('video-loading');

    if (mainPlayer && titleElement) {
        // Show loading
        if (loadingElement) {
            loadingElement.classList.remove('hidden');
        }

        // Update video with lazy loading
        const videoSrc = `https://www.youtube.com/embed/${video.id}?controls=1&rel=0&modestbranding=1`;

        // Use intersection observer for lazy loading
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        mainPlayer.src = videoSrc;
                        observer.unobserve(mainPlayer);

                        // Hide loading after video loads
                        mainPlayer.onload = () => {
                            if (loadingElement) {
                                loadingElement.classList.add('hidden');
                            }
                        };
                    }
                });
            });
            observer.observe(mainPlayer);
        } else {
            // Fallback for browsers without IntersectionObserver
            mainPlayer.src = videoSrc;
            if (loadingElement) {
                loadingElement.classList.add('hidden');
            }
        }

        titleElement.textContent = video.title;

        // Update active thumbnail
        document.querySelectorAll('.thumbnail-card').forEach((card, i) => {
            if (i === index) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });

        // Update progress indicators
        updateProgressIndicators(index);
    }
}

function nextVideo() {
    const nextIndex = (currentVideoIndex + 1) % videos.length;
    updateMainVideo(nextIndex);
}

function previousVideo() {
    const prevIndex = (currentVideoIndex - 1 + videos.length) % videos.length;
    updateMainVideo(prevIndex);
}



// Documents Section
function initializeDocuments() {
    const container = document.getElementById('documents-grid');
    container.innerHTML = '';

    documents.forEach(doc => {
        const docCard = document.createElement('div');
        docCard.className = 'document-card fade-in';

        docCard.innerHTML = `
            <div class="aspect-video relative overflow-hidden">
                <img
                    src="${doc.image}"
                    alt="${doc.title}"
                    class="w-full h-full object-cover"
                    loading="lazy"
                />
                <div class="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                    <i data-lucide="file-text" class="h-12 w-12 text-white drop-shadow-lg"></i>
                </div>
            </div>
            <div class="p-6">
                <h3 class="text-xl font-bold text-white mb-2">${doc.title}</h3>
                <p class="text-gray-400 mb-4 text-sm leading-relaxed">${doc.description}</p>
                <div class="flex gap-3">
                    <a href="${doc.downloadUrl}" class="document-button" onclick="downloadDocument('${doc.title}')">
                        <i data-lucide="download" class="w-4 h-4"></i>
                        Descargar
                    </a>
                    <a href="${doc.downloadUrl}" class="document-button" onclick="viewDocument('${doc.title}')">
                        <i data-lucide="eye" class="w-4 h-4"></i>
                        Ver
                    </a>
                </div>
            </div>
        `;

        container.appendChild(docCard);
    });

    // Re-initialize icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function downloadDocument(title) {
    // Find the document by title
    const document = documents.find(doc => doc.title === title);
    if (document && document.downloadUrl) {
        try {
            console.log(`Intentando descargar: ${title} desde ${document.downloadUrl}`);

            // Create a temporary link to trigger download
            const link = document.createElement('a');
            link.href = document.downloadUrl;
            link.download = document.title + '.pdf';
            link.target = '_blank';
            link.style.display = 'none';

            // Add to DOM, click, and remove
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            console.log(`✅ Descarga iniciada: ${title}`);
        } catch (error) {
            console.error('Error al descargar documento:', error);
            // Fallback: open in new tab
            console.log('Fallback: abriendo en nueva pestaña...');
            window.open(document.downloadUrl, '_blank');
        }
    } else {
        console.error(`Documento no encontrado: ${title}`);
        alert(`Error: No se pudo encontrar el documento "${title}"`);
    }
}

function viewDocument(title) {
    // Find the document by title
    const document = documents.find(doc => doc.title === title);
    if (document && document.downloadUrl) {
        try {
            console.log(`Intentando abrir: ${title} desde ${document.downloadUrl}`);

            // Open PDF in new window/tab
            const newWindow = window.open(document.downloadUrl, '_blank');

            // Check if window opened successfully
            if (!newWindow || newWindow.closed || typeof newWindow.closed == 'undefined') {
                console.log('Ventana bloqueada, intentando descarga...');
                // Fallback: try to download instead
                downloadDocument(title);
            } else {
                console.log(`✅ Documento abierto exitosamente: ${title}`);
            }
        } catch (error) {
            console.error('Error al abrir documento:', error);
            // Fallback: try to download
            downloadDocument(title);
        }
    } else {
        console.error(`Documento no encontrado: ${title}`);
        alert(`Error: No se pudo encontrar el documento "${title}"`);
    }
}

// Contact Form
function initializeContactForm() {
    const form = document.getElementById('contact-form-element');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }
}

// Initialize form validation
function initializeFormValidation() {
    const formInputs = document.querySelectorAll('.form-input');

    formInputs.forEach(input => {
        input.addEventListener('blur', function () {
            validateField(this);
        });

        input.addEventListener('input', function () {
            // Clear error on input
            const errorElement = this.parentNode.querySelector('.field-error');
            if (errorElement) {
                errorElement.remove();
                this.classList.remove('border-red-400');
            }
        });
    });
}

// Validate individual field
function validateField(field) {
    const errorElement = field.parentNode.querySelector('.field-error');
    if (errorElement) {
        errorElement.remove();
        field.classList.remove('border-red-400');
    }

    if (field.hasAttribute('required') && !field.value.trim()) {
        showFieldError(field, 'Este campo es requerido');
        return false;
    }

    if (field.type === 'email' && field.value && !isValidEmail(field.value)) {
        showFieldError(field, 'Por favor ingresa un email válido');
        return false;
    }

    if (field.type === 'tel' && field.value && !isValidPhone(field.value)) {
        showFieldError(field, 'Por favor ingresa un teléfono válido');
        return false;
    }

    return true;
}

function handleFormSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const submitBtn = document.getElementById('submit-btn');
    const submitText = document.getElementById('submit-text');
    const submitLoading = document.getElementById('submit-loading');

    // Validate form
    if (!validateForm(form)) {
        return;
    }

    // Show loading state
    submitBtn.disabled = true;
    submitText.classList.add('hidden');
    submitLoading.classList.remove('hidden');

    const formData = new FormData(form);
    const data = {
        name: formData.get('name'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        eventType: formData.get('eventType'),
        message: formData.get('message')
    };

    // Simulate form submission with delay
    setTimeout(() => {
        console.log('Form submitted:', data);

        // Reset loading state
        submitBtn.disabled = false;
        submitText.classList.remove('hidden');
        submitLoading.classList.add('hidden');

        // Show success message
        showSuccessMessage();

        // Reset form
        form.reset();
        clearValidationErrors();

        // Send to analytics or backend
        if (typeof gtag !== 'undefined') {
            gtag('event', 'form_submit', {
                event_category: 'contact',
                event_label: data.eventType
            });
        }
    }, 2000);
}

function showSuccessMessage() {
    const successMessage = document.getElementById('success-message');
    const form = document.getElementById('contact-form-element');

    form.style.display = 'none';
    successMessage.classList.remove('hidden');
    successMessage.classList.add('fade-in');

    // Re-initialize icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Reset after 5 seconds
    setTimeout(() => {
        successMessage.classList.add('hidden');
        form.style.display = 'block';
    }, 5000);
}

// Smooth scrolling for CTA button
function initializeSmoothScrolling() {
    const ctaButton = document.querySelector('.cta-button');
    if (ctaButton) {
        ctaButton.addEventListener('click', () => {
            document.getElementById('video-gallery').scrollIntoView({
                behavior: 'smooth'
            });
        });
    }
}

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in');
        }
    });
}, observerOptions);

// Observe elements when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.document-card, .social-card, .contact-card');
    animatedElements.forEach(el => observer.observe(el));
});

// Handle window resize for responsive adjustments
window.addEventListener('resize', () => {
    // Re-calculate any responsive elements if needed
    // This is a placeholder for any responsive logic
});

// Keyboard navigation for video gallery
document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') {
        return; // Don't interfere with form inputs
    }

    switch (e.key) {
        case 'ArrowLeft':
            previousVideo();
            break;
        case 'ArrowRight':
            nextVideo();
            break;
        case ' ':
            e.preventDefault();
            togglePlayPause();
            break;
        case 'm':
        case 'M':
            toggleMute();
            break;
    }
});

// Form validation functions
function validateForm(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    clearValidationErrors();

    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            showFieldError(field, 'Este campo es requerido');
            isValid = false;
        } else if (field.type === 'email' && !isValidEmail(field.value)) {
            showFieldError(field, 'Por favor ingresa un email válido');
            isValid = false;
        } else if (field.type === 'tel' && !isValidPhone(field.value)) {
            showFieldError(field, 'Por favor ingresa un teléfono válido');
            isValid = false;
        }
    });

    return isValid;
}

function showFieldError(field, message) {
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error text-red-400 text-sm mt-1';
    errorElement.textContent = message;
    field.parentNode.appendChild(errorElement);
    field.classList.add('border-red-400');
}

function clearValidationErrors() {
    const errorElements = document.querySelectorAll('.field-error');
    errorElements.forEach(el => el.remove());

    const errorFields = document.querySelectorAll('.border-red-400');
    errorFields.forEach(field => field.classList.remove('border-red-400'));
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
    return phoneRegex.test(phone);
}

// Touch support for mobile devices
let touchStartX = 0;
let touchEndX = 0;

function initializeTouchGestures() {
    const videoGallery = document.getElementById('video-gallery');

    if (videoGallery) {
        videoGallery.addEventListener('touchstart', handleTouchStart, { passive: true });
        videoGallery.addEventListener('touchend', handleTouchEnd, { passive: true });
    }
}

function handleTouchStart(e) {
    touchStartX = e.changedTouches[0].screenX;
}

function handleTouchEnd(e) {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
}

function handleSwipe() {
    const swipeThreshold = 50;
    const swipeDistance = touchEndX - touchStartX;

    if (Math.abs(swipeDistance) > swipeThreshold) {
        if (swipeDistance > 0) {
            previousVideo(); // Swipe right = previous
        } else {
            nextVideo(); // Swipe left = next
        }
    }
}

// Progress indicators for video gallery
function initializeProgressIndicators() {
    generateProgressIndicators();
}

function generateProgressIndicators() {
    const container = document.getElementById('video-progress');
    if (!container) return;

    container.innerHTML = '';

    videos.forEach((_, index) => {
        const indicator = document.createElement('div');
        indicator.className = `progress-dot ${index === currentVideoIndex ? 'active' : ''}`;
        indicator.onclick = () => updateMainVideo(index);
        indicator.setAttribute('aria-label', `Video ${index + 1}`);
        indicator.setAttribute('role', 'button');
        indicator.setAttribute('tabindex', '0');

        // Add keyboard support
        indicator.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                updateMainVideo(index);
            }
        });

        container.appendChild(indicator);
    });
}

function updateProgressIndicators(activeIndex) {
    const indicators = document.querySelectorAll('.progress-dot');
    indicators.forEach((indicator, index) => {
        if (index === activeIndex) {
            indicator.classList.add('active');
        } else {
            indicator.classList.remove('active');
        }
    });
}

// Lazy loading functions
function initializeLazyLoading() {
    lazyLoadImages();
    lazyLoadVideos();
}

function lazyLoadImages() {
    const images = document.querySelectorAll('img[loading="lazy"]');

    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.classList.add('fade-in');
                imageObserver.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

function lazyLoadVideos() {
    const videoElements = document.querySelectorAll('iframe[data-src]');

    const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const video = entry.target;
                video.src = video.getAttribute('data-src');
                video.removeAttribute('data-src');
                videoObserver.unobserve(video);
            }
        });
    });

    videoElements.forEach(video => videoObserver.observe(video));
}

// Email App Function
function openEmailApp() {
    const email = 'juanfernando@3kevents.co';
    const subject = 'Consulta desde 3K CONCEPTS+EVENTS';
    const body = 'Hola, me gustaría obtener más información sobre sus servicios de eventos.';

    // Detectar el dispositivo
    const userAgent = navigator.userAgent.toLowerCase();
    const isMobile = /mobile|android|iphone|ipad|phone/i.test(userAgent);
    const isIOS = /iphone|ipad|ipod/i.test(userAgent);
    const isAndroid = /android/i.test(userAgent);

    let mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    // Intentar abrir la aplicación de correo nativa
    try {
        // Para dispositivos móviles, intentar abrir la app nativa
        if (isMobile) {
            if (isIOS) {
                // iOS: intentar abrir Mail app
                window.location.href = mailtoUrl;
            } else if (isAndroid) {
                // Android: intentar abrir Gmail o app de correo predeterminada
                window.location.href = mailtoUrl;
            } else {
                // Otros dispositivos móviles
                window.location.href = mailtoUrl;
            }
        } else {
            // Desktop: abrir cliente de correo predeterminado
            window.location.href = mailtoUrl;
        }

        console.log('Abriendo aplicación de correo para:', email);
    } catch (error) {
        console.error('Error al abrir aplicación de correo:', error);

        // Fallback: copiar email al portapapeles
        if (navigator.clipboard) {
            navigator.clipboard.writeText(email).then(() => {
                alert('Email copiado al portapapeles: ' + email);
            }).catch(() => {
                alert('Email: ' + email);
            });
        } else {
            alert('Email: ' + email);
        }
    }
}

// Phone App Function
function openPhoneApp() {
    const phone = '+573012171120';
    const contactName = '3K CONCEPTS+EVENTS';

    // Detectar el dispositivo
    const userAgent = navigator.userAgent.toLowerCase();
    const isMobile = /mobile|android|iphone|ipad|phone/i.test(userAgent);
    const isIOS = /iphone|ipad|ipod/i.test(userAgent);
    const isAndroid = /android/i.test(userAgent);

    let telUrl = `tel:${phone}`;

    // Intentar abrir la aplicación de teléfono nativa
    try {
        // Para dispositivos móviles, intentar abrir la app de teléfono
        if (isMobile) {
            if (isIOS) {
                // iOS: intentar abrir Phone app
                window.location.href = telUrl;
            } else if (isAndroid) {
                // Android: intentar abrir Phone app o app de llamadas predeterminada
                window.location.href = telUrl;
            } else {
                // Otros dispositivos móviles
                window.location.href = telUrl;
            }
        } else {
            // Desktop: mostrar información de contacto
            if (navigator.clipboard) {
                navigator.clipboard.writeText(phone).then(() => {
                    alert(`Teléfono copiado al portapapeles: ${phone}\n\nEn dispositivos móviles, este enlace abriría la aplicación de llamadas.`);
                }).catch(() => {
                    alert(`Teléfono: ${phone}\n\nEn dispositivos móviles, este enlace abriría la aplicación de llamadas.`);
                });
            } else {
                alert(`Teléfono: ${phone}\n\nEn dispositivos móviles, este enlace abriría la aplicación de llamadas.`);
            }
        }

        console.log('Abriendo aplicación de teléfono para:', phone);
    } catch (error) {
        console.error('Error al abrir aplicación de teléfono:', error);

        // Fallback: copiar teléfono al portapapeles
        if (navigator.clipboard) {
            navigator.clipboard.writeText(phone).then(() => {
                alert('Teléfono copiado al portapapeles: ' + phone);
            }).catch(() => {
                alert('Teléfono: ' + phone);
            });
        } else {
            alert('Teléfono: ' + phone);
        }
    }
}

// Test document paths function
function testDocumentPaths() {
    console.log('=== Testing Document Paths ===');
    documents.forEach((doc, index) => {
        console.log(`Document ${index + 1}:`);
        console.log(`  Title: ${doc.title}`);
        console.log(`  URL: ${doc.downloadUrl}`);

        // Test if file exists by trying to fetch it
        fetch(doc.downloadUrl, { method: 'HEAD' })
            .then(response => {
                if (response.ok) {
                    console.log(`  ✅ File accessible: ${response.status} ${response.statusText}`);
                } else {
                    console.log(`  ❌ File not accessible: ${response.status} ${response.statusText}`);
                }
            })
            .catch(error => {
                console.log(`  ❌ Error accessing file: ${error.message}`);
            });
    });
    console.log('=== End Document Paths Test ===');
}