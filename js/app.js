// Initialize Lenis for Smooth Scrolling
const lenis = new Lenis({
    duration: 1.5,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // luxury easing
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
})

// Use requestAnimationFrame to continuously update the scroll
function raf(time) {
    lenis.raf(time)
    requestAnimationFrame(raf)
}
requestAnimationFrame(raf)





// Cinematic Loader
window.addEventListener('load', () => {
    gsap.registerPlugin(ScrollTrigger);
    
    const tl = gsap.timeline({
        onComplete: () => {
            document.body.classList.remove('loading');
            initScrollAnimations();
        }
    });

    // Animate subtle glow
    tl.to('.loader-bg', { opacity: 1, duration: 1 })
      .to('.loader-progress', { width: '100%', duration: 2, ease: "power2.inOut" }, "-=1")
      .to('.loader-text .word', { 
          opacity: 1, 
          y: 0, 
          duration: 0.8, 
          stagger: 0.2, 
          ease: "back.out(1.7)" 
      }, "-=1.5")
      .to('.loader-text', { opacity: 0, duration: 0.5, delay: 0.5 })
      .to('#loader', { yPercent: -100, duration: 1, ease: "power4.inOut" }, "+=0.2")
      .from('.hero-content', { opacity: 0, y: 50, duration: 1.5, ease: "power3.out" }, "-=0.5")
      .from('.hero-bg-img', { scale: 1.2, duration: 3, ease: "power2.out" }, "-=1.5");
});

function initScrollAnimations() {
    // Nav Hide/Show on Scroll
    let lastScrollY = window.scrollY;
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            document.querySelector('.premium-nav').style.padding = '15px 50px';
            document.querySelector('.premium-nav').style.background = 'rgba(10,10,12,0.9)';
            document.querySelector('.premium-nav').style.backdropFilter = 'blur(10px)';
        } else {
            document.querySelector('.premium-nav').style.padding = '30px 50px';
            document.querySelector('.premium-nav').style.background = 'transparent';
            document.querySelector('.premium-nav').style.backdropFilter = 'none';
        }
    });

    // Hero Parallax
    gsap.to('.hero-bg-img', {
        yPercent: 30,
        ease: "none",
        scrollTrigger: {
            trigger: ".hero-section",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });
    
    gsap.to('.hero-content', {
        yPercent: 50,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
            trigger: ".hero-section",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });

    // Storytelling Scenes Parallax & Reveal
    const scenes = document.querySelectorAll('.scene');
    scenes.forEach((scene, i) => {
        const img = scene.querySelector('.parallax-img');
        const content = scene.querySelector('.scene-content');
        
        // Image Parallax
        gsap.to(img, {
            yPercent: 20,
            ease: "none",
            scrollTrigger: {
                trigger: scene,
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        });

        // Content Fade-in Apple Style
        gsap.from(content, {
            y: 100,
            opacity: 0,
            duration: 1.5,
            ease: "power3.out",
            scrollTrigger: {
                trigger: scene,
                start: "top 60%", // When top of scene hits 60% viewport
                toggleActions: "play reverse play reverse"
            }
        });
    });

    // AI Features staggered reveal
    gsap.from('.ai-card', {
        y: 80,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: {
            trigger: ".ai-features-section",
            start: "top 70%",
        }
    });
}

// Interactive Product Logic
// 1. Portals Setup
const overlay = document.querySelector('.portal-overlay');
const cartPortal = document.querySelector('.cart-portal');
const wishlistPortal = document.querySelector('.wishlist-portal');
const clientPortal = document.querySelector('.client-portal');

const navCartBtn = document.querySelector('.cart-btn');
const navWishlistBtn = document.querySelector('.wishlist-btn');
const navLoginBtn = document.querySelector('.login-btn');
const closePortals = document.querySelectorAll('.close-portal');

function openPortal(portal) {
    if (overlay && portal) {
        overlay.classList.add('active');
        portal.classList.add('active');
        lenis.stop();
    }
}

function closeAllPortals() {
    if(overlay) overlay.classList.remove('active');
    if(cartPortal) cartPortal.classList.remove('active');
    if(wishlistPortal) wishlistPortal.classList.remove('active');
    if(clientPortal) clientPortal.classList.remove('active');
    lenis.start();
}

if(navCartBtn) navCartBtn.addEventListener('click', (e) => { e.preventDefault(); openPortal(cartPortal); });
if(navWishlistBtn) navWishlistBtn.addEventListener('click', (e) => { e.preventDefault(); openPortal(wishlistPortal); });
if(navLoginBtn) navLoginBtn.addEventListener('click', (e) => { e.preventDefault(); openPortal(clientPortal); });
if(overlay) overlay.addEventListener('click', closeAllPortals);
closePortals.forEach(btn => btn.addEventListener('click', closeAllPortals));

// 2. Cart & Wishlist Add Logic
const cartContainer = document.querySelector('.cart-items-container');
const wishlistContainer = document.querySelector('.wishlist-items-container');
const cartTotalEl = document.querySelector('.cart-total-price');
const cartCount = document.querySelector('.cart-count');
let cartItems = [];
let wishlistItems = [];

function parsePrice(priceStr) {
    return Number(priceStr.replace(/[^0-9.-]+/g,""));
}
function formatPrice(num) {
    return '₹' + num.toLocaleString('en-IN');
}

function updateCart() {
    if(!cartContainer) return;
    cartContainer.innerHTML = '';
    let total = 0;
    cartItems.forEach((item, index) => {
        total += parsePrice(item.price);
        cartContainer.innerHTML += `
            <div class="portal-item">
                <img src="${item.img}" alt="${item.title}">
                <div class="portal-item-info">
                    <h4>${item.title}</h4>
                    <span class="portal-item-price">${item.price}</span>
                </div>
                <span class="material-symbols-outlined remove-item hover-sound" data-index="${index}" data-type="cart">delete</span>
            </div>
        `;
    });
    if(cartTotalEl) cartTotalEl.textContent = formatPrice(total);
    if(cartCount) cartCount.textContent = cartItems.length;
    bindRemoveButtons();
}

function updateWishlist() {
    if(!wishlistContainer) return;
    wishlistContainer.innerHTML = '';
    wishlistItems.forEach((item, index) => {
        wishlistContainer.innerHTML += `
            <div class="portal-item">
                <img src="${item.img}" alt="${item.title}">
                <div class="portal-item-info">
                    <h4>${item.title}</h4>
                    <span class="portal-item-price">${item.price}</span>
                </div>
                <span class="material-symbols-outlined remove-item hover-sound" data-index="${index}" data-type="wishlist">delete</span>
            </div>
        `;
    });
    bindRemoveButtons();
}

function bindRemoveButtons() {
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const index = this.getAttribute('data-index');
            if (this.getAttribute('data-type') === 'cart') {
                cartItems.splice(index, 1);
                updateCart();
            } else {
                wishlistItems.splice(index, 1);
                updateWishlist();
            }
        });
    });
}

const addCartBtns = document.querySelectorAll('.add-to-cart-btn');
addCartBtns.forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        // Find product details
        const card = this.closest('.product-card');
        const title = card.querySelector('h4') ? card.querySelector('h4').textContent : card.querySelector('h3').textContent;
        const price = card.querySelector('.price').textContent;
        const img = card.querySelector('.zoom-target') ? card.querySelector('.zoom-target').src : card.querySelector('.product-img').src;
        
        cartItems.push({ title, price, img });
        updateCart();
        
        // Soft Bounce Animation on Nav Count
        if (cartCount) {
            gsap.fromTo(cartCount, { scale: 0 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
        }
        
        // Button feedback
        const originalText = this.innerHTML;
        this.innerHTML = "Added &nbsp; ✓";
        this.style.background = "var(--color-accent)";
        this.style.color = "#000";
        setTimeout(() => {
            this.innerHTML = originalText;
            this.style.background = "transparent";
            this.style.color = "#fff";
        }, 2000);
    });
});

const wishlistBtns = document.querySelectorAll('.wishlist-trigger');
wishlistBtns.forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        this.classList.toggle('active');
        
        if (this.classList.contains('active')) {
            const card = this.closest('.product-card');
            const title = card.querySelector('h4') ? card.querySelector('h4').textContent : card.querySelector('h3').textContent;
            const price = card.querySelector('.price').textContent;
            const img = card.querySelector('.zoom-target') ? card.querySelector('.zoom-target').src : card.querySelector('.product-img').src;
            
            wishlistItems.push({ title, price, img });
            updateWishlist();
            
            gsap.to('.wishlist-icon', { color: '#ff3366', duration: 0.3 });
            gsap.fromTo('.wishlist-liquid', { scale: 0 }, { scale: 1, ease: 'elastic.out(1, 0.3)', duration: 1 });
        }
    });
});

// Expanded View Logic
const productCards = document.querySelectorAll('.product-card');

productCards.forEach(card => {
    card.addEventListener('click', (e) => {
        if(e.target.closest('.add-to-cart-btn') || e.target.closest('.wishlist-trigger') || e.target.closest('.order-now-btn') || e.target.closest('.spin-360-btn')) {
            return; // don't open on CTA clicks
        }
        if(e.target.closest('.close-expanded')) {
            return; // let the close button handler deal with it
        }
        
        // Expand
        const expandedView = card.querySelector('.product-expanded-view') || document.querySelector('.product-expanded-view');
        if (expandedView) {
            expandedView.classList.add('active');
            lenis.stop(); // Stop scrolling while in detail view
        }
    });
});

const closeExpandedBtns = document.querySelectorAll('.close-expanded');
closeExpandedBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation(); // prevent card click
        const view = e.target.closest('.product-expanded-view') || document.querySelector('.product-expanded-view');
        if (view) {
            view.classList.remove('active');
        }
        lenis.start(); // Resume scrolling
    });
});

// 360 Rotation Simulation (Drag to rotate)
let isDragging = false;
let startX = 0;

const visualBoxes = document.querySelectorAll('.expanded-visual');

visualBoxes.forEach(box => {
    let currentRotation = 0;
    const zoomTarget = box.querySelector('.zoom-target');
    const spinBtn = box.querySelector('.spin-360-btn');

    box.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX;
    });
    window.addEventListener('mouseup', () => {
        isDragging = false;
    });
    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - startX;
        currentRotation += deltaX * 0.1;
        gsap.to(zoomTarget, { rotationY: currentRotation, duration: 0.5, ease: 'power1.out' });
        startX = e.clientX;
    });

    if (spinBtn) {
        spinBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            currentRotation += 360;
            gsap.to(zoomTarget, { rotationY: currentRotation, duration: 2, ease: 'power2.inOut' });
        });
    }
});

// Order Now Animation
document.querySelectorAll('.order-now-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        const originalText = this.innerHTML;
        this.innerHTML = '<span class="material-symbols-outlined">check_circle</span> Processing...';
        setTimeout(() => {
            this.innerHTML = '<span class="material-symbols-outlined">done_all</span> Ordered!';
            this.style.background = "#fff";
            this.style.color = "#000";
            setTimeout(() => {
                this.innerHTML = originalText;
                this.style.background = "var(--color-accent)";
            }, 2000);
        }, 1500);
    });
});
