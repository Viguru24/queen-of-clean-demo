document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Menu Toggle
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuIcon = menuBtn?.querySelector('i');

    menuBtn?.addEventListener('click', () => {
        mobileMenu?.classList.toggle('hidden');
        // Toggle icon if using Lucide
        if (menuIcon) {
            menuIcon.classList.toggle('lucide-menu');
            menuIcon.classList.toggle('lucide-x');
        }
    });

    // Close menu when clicking links
    const mobileLinks = mobileMenu?.querySelectorAll('a');
    mobileLinks?.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu?.classList.add('hidden');
        });
    });

    // 2. Intersection Observer for Scroll Animations
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, observerOptions);

    document.querySelectorAll('.animate-fade-in').forEach(el => {
        observer.observe(el);
    });

    // 3. Quote Modal Interaction
    const openModalBtn = document.querySelectorAll('.open-quote-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const modal = document.getElementById('quote-modal');

    openModalBtn.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            modal?.classList.remove('hidden');
            document.body.style.overflow = 'hidden'; // Prevent scroll
        });
    });

    closeModalBtn?.addEventListener('click', () => {
        modal?.classList.add('hidden');
        document.body.style.overflow = ''; // Restore scroll
    });

    // Close modal on outside click
    modal?.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = '';
        }
    });

    // 4. FAQ Accordion Logic
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question?.addEventListener('click', () => {
            const isOpen = item.classList.contains('active');
            
            // Close all other items
            faqItems.forEach(otherItem => {
                otherItem.classList.remove('active');
                otherItem.querySelector('.faq-answer')?.classList.add('hidden');
                otherItem.querySelector('.lucide-chevron-down')?.classList.remove('rotate-180');
            });

            if (!isOpen) {
                item.classList.add('active');
                item.querySelector('.faq-answer')?.classList.remove('hidden');
                item.querySelector('.lucide-chevron-down')?.classList.add('rotate-180');
            }
        });
    });

    // 5. Booking Form Handling
    const handleFormSubmit = async (e) => {
        e.preventDefault();
        const form = e.target;
        const btn = form.querySelector('button[type="submit"]');
        const modal = document.getElementById('quote-modal');
        const originalText = btn.innerHTML;
        
        btn.innerHTML = 'Sending...';
        btn.disabled = true;

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                const result = await response.json();
                alert(result.message || 'Thank you for your request! Chantelle will get back to you shortly.');
                form.reset();
                modal?.classList.add('hidden'); // Close modal if open
                document.body.style.overflow = '';
            } else {
                throw new Error('Failed to send request');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Sorry, there was an error sending your request. Please try again or call us directly.');
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    };

    document.getElementById('booking-form')?.addEventListener('submit', handleFormSubmit);
});
