/* ============================================
   ABOUT PAGE - FAQ & SLIDESHOW
   ============================================ */

console.log('✅ js_about.js loaded');

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM loaded - initializing...');
    initializeFAQ();
    initializeSlideshow();
});

// ============================================
// FAQ ACCORDION
// ============================================

function initializeFAQ() {
    console.log('📖 Initializing FAQ...');
    
    const faqQuestions = document.querySelectorAll('.faq-question');
    console.log('Found', faqQuestions.length, 'FAQ questions');
    
    faqQuestions.forEach((question, index) => {
        console.log('Setting up FAQ', index + 1);
        
        question.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('FAQ', index + 1, 'clicked');
            
            const faqItem = this.parentElement;
            console.log('FAQ Item:', faqItem);
            
            // Close all other items
            document.querySelectorAll('.faq-item').forEach(item => {
                if (item !== faqItem) {
                    item.classList.remove('active');
                }
            });
            
            // Toggle current item
            faqItem.classList.toggle('active');
            console.log('Active class toggled');
        });
    });
    
    console.log('✅ FAQ initialized');
}

// ============================================
// SLIDESHOW FUNCTIONALITY
// ============================================

let currentSlideIndex = 1;

function initializeSlideshow() {
    console.log('🎬 Initializing slideshow...');
    showSlide(currentSlideIndex);
}

function changeSlide(n) {
    console.log('⬅️➡️ Changing slide by:', n);
    showSlide(currentSlideIndex += n);
}

function currentSlide(n) {
    console.log('🎯 Going to slide:', n);
    showSlide(currentSlideIndex = n);
}

function showSlide(n) {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    
    console.log('Showing slide', n, 'out of', slides.length);
    
    if (n > slides.length) {
        currentSlideIndex = 1;
    }
    if (n < 1) {
        currentSlideIndex = slides.length;
    }
    
    // Hide all slides
    slides.forEach(slide => {
        slide.classList.remove('fade');
    });
    
    // Remove active from all dots
    dots.forEach(dot => {
        dot.classList.remove('active');
    });
    
    // Show current slide
    if (slides[currentSlideIndex - 1]) {
        slides[currentSlideIndex - 1].classList.add('fade');
    }
    
    // Highlight current dot
    if (dots[currentSlideIndex - 1]) {
        dots[currentSlideIndex - 1].classList.add('active');
    }
}

// Make functions globally accessible
window.changeSlide = changeSlide;
window.currentSlide = currentSlide;