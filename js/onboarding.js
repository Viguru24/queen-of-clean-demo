document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('quote-modal');
    const steps = document.querySelectorAll('.onboarding-step');
    const progressSteps = document.querySelectorAll('.progress-step');
    const progressLines = document.querySelectorAll('.progress-line');
    
    let currentStep = 1;
    let formData = {
        serviceType: 'Regular',
        bedrooms: '3 Bedrooms',
        bathrooms: '2 Bathrooms'
    };

    // Transition Helper
    function goToStep(stepNumber) {
        steps.forEach(s => s.classList.add('hidden'));
        steps.forEach(s => s.classList.remove('active'));
        
        const nextStep = document.getElementById(`step${stepNumber}`);
        nextStep.classList.remove('hidden');
        nextStep.classList.add('active');

        // Update Progress Bar
        progressSteps.forEach((ps, idx) => {
            if (idx + 1 < stepNumber) {
                ps.classList.add('completed');
                ps.classList.remove('active');
            } else if (idx + 1 === stepNumber) {
                ps.classList.add('active');
                ps.classList.remove('completed');
            } else {
                ps.classList.remove('active', 'completed');
            }
        });

        progressLines.forEach((pl, idx) => {
            if (idx + 1 < stepNumber) {
                pl.classList.add('bg-gold');
                pl.classList.remove('bg-pearl');
            } else {
                pl.classList.remove('bg-gold');
                pl.classList.add('bg-pearl');
            }
        });

        currentStep = stepNumber;
        
        // Re-init Lucide for new icons
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    // Step 1: Service Selection
    const serviceOptions = document.querySelectorAll('.service-option');
    serviceOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            serviceOptions.forEach(o => o.classList.remove('active', 'bg-pearl/30'));
            opt.classList.add('active', 'bg-pearl/30');
            formData.serviceType = opt.dataset.value;
        });
    });

    document.getElementById('nextToStep2').addEventListener('click', () => {
        formData.bedrooms = document.querySelector('select[name="bedrooms"]').value;
        formData.bathrooms = document.querySelector('select[name="bathrooms"]').value;
        goToStep(2);
    });

    // Step 2: Form Submission
    document.getElementById('backToStep1').addEventListener('click', () => goToStep(1));

    const onboardingForm = document.getElementById('onboardingForm');
    onboardingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const fData = new FormData(onboardingForm);
        const customerDetails = Object.fromEntries(fData.entries());
        
        const fullQuoteData = {
            ...formData,
            ...customerDetails,
            message: `Order for ${formData.bedrooms}, ${formData.bathrooms}`
        };

        try {
            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(fullQuoteData)
            });

            if (response.ok) {
                goToStep(3);
            } else {
                alert('There was an error processing your royal request. Please try again.');
            }
        } catch (error) {
            console.error('Submission Error:', error);
            alert('Unable to connect to the castle. Please check your connection.');
        }
    });

    // Step 3: Finish
    document.getElementById('finishOnboarding').addEventListener('click', () => {
        modal.classList.add('hidden');
        // Reset for next time?
        setTimeout(() => goToStep(1), 500);
    });

    // Exit Intent Logic (Ported from Micro Meadow WebsitePopup.jsx)
    let exitIntentTriggered = false;
    
    document.addEventListener('mouseleave', (e) => {
        if (e.clientY < 0 && !exitIntentTriggered) {
            const hasSeenModal = localStorage.getItem('queen_onboarding_seen');
            if (!hasSeenModal) {
                modal.classList.remove('hidden');
                exitIntentTriggered = true;
                localStorage.setItem('queen_onboarding_seen', 'true');
            }
        }
    });
});
