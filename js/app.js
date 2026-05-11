document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const datePickerInput = document.getElementById('date-picker');
    const timeSlotsContainer = document.getElementById('time-slots-container');
    const slotsGrid = document.getElementById('slots-grid');
    const bookingSummary = document.getElementById('booking-summary');
    const summaryTime = document.getElementById('summary-time');
    const selectedDateDisplay = document.getElementById('selected-date-display');
    const bookBtn = document.getElementById('book-btn');

    let selectedDate = null;
    let selectedSlot = null;

    // Initialize Flatpickr
    const fp = flatpickr(datePickerInput, {
        minDate: "today",
        dateFormat: "Y-m-d",
        altInput: true,
        altFormat: "F j, Y",
        theme: "dark",
        disableMobile: "true", // Use custom theme on mobile as well
        onChange: function(selectedDates, dateStr, instance) {
            if (selectedDates.length > 0) {
                selectedDate = selectedDates[0];
                const dateOptions = { weekday: 'short', month: 'short', day: 'numeric' };
                selectedDateDisplay.textContent = selectedDate.toLocaleDateString('en-US', dateOptions);
                
                // Reset selected slot
                selectedSlot = null;
                bookingSummary.classList.add('hidden');
                
                // Generate and show slots
                generateTimeSlots(selectedDate);
                timeSlotsContainer.classList.remove('hidden');
            }
        }
    });

    // Generate Hourly Time Slots (e.g., 6 AM to 11 PM)
    function generateTimeSlots(date) {
        slotsGrid.innerHTML = ''; // Clear existing slots
        
        const isToday = date.toDateString() === new Date().toDateString();
        const currentHour = new Date().getHours();

        const startHour = 6; // 6 AM
        const endHour = 23;  // 11 PM

        let delay = 0;

        for (let i = startHour; i <= endHour; i++) {
            // Skip past hours if today
            if (isToday && i <= currentHour) continue;

            const isBooked = Math.random() < 0.3; // Simulate 30% slots booked randomly

            const slotBtn = document.createElement('button');
            const formattedTime = formatHour(i);
            
            slotBtn.textContent = formattedTime;
            slotBtn.className = `p-2 rounded-lg text-sm font-medium transition-all duration-200 slot-animate border ${
                isBooked 
                ? 'bg-dark-800/50 border-gray-800 text-gray-600 cursor-not-allowed opacity-50' 
                : 'bg-dark-800 border-gray-700 text-gray-300 hover:border-turf-500 hover:text-turf-400'
            }`;
            slotBtn.style.animationDelay = `${delay}s`;
            delay += 0.03;

            if (!isBooked) {
                slotBtn.addEventListener('click', () => selectSlot(slotBtn, formattedTime));
            } else {
                slotBtn.disabled = true;
                slotBtn.title = 'Already booked';
            }

            slotsGrid.appendChild(slotBtn);
        }

        // Handle case where no slots are available today (late night)
        if (slotsGrid.children.length === 0) {
            slotsGrid.innerHTML = '<p class="col-span-full text-center text-sm text-gray-500 py-4">No slots available for this date.</p>';
        }
    }

    function selectSlot(btnElement, time) {
        // Deselect previous
        const prevSelected = slotsGrid.querySelector('.selected-slot');
        if (prevSelected) {
            prevSelected.classList.remove('selected-slot', 'bg-turf-600/20', 'border-turf-500', 'text-white');
            prevSelected.classList.add('bg-dark-800', 'border-gray-700', 'text-gray-300');
        }

        // Select new
        btnElement.classList.remove('bg-dark-800', 'border-gray-700', 'text-gray-300');
        btnElement.classList.add('selected-slot', 'bg-turf-600/20', 'border-turf-500', 'text-white');
        
        selectedSlot = time;
        
        // Show summary
        summaryTime.textContent = time;
        bookingSummary.classList.remove('hidden');
        
        // Slight scroll to summary if on mobile
        if(window.innerWidth < 640) {
            bookingSummary.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    function formatHour(hour) {
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:00 ${ampm}`;
    }

    // Handle Quick Booking Submission
    bookBtn.addEventListener('click', () => {
        if (!selectedDate || !selectedSlot) return;
        
        currentBookingDate = selectedDate;
        currentBookingSlot = selectedSlot;
        
        openMobileNumberModal();
    });

    // --- Detailed Booking Logic ---
    const detailedDatePickerInput = document.getElementById('detailed-date-picker');
    const detailedTimeSlotsContainer = document.getElementById('detailed-time-slots-container');
    const detailedSlotsGrid = document.getElementById('detailed-slots-grid');
    const detailedBookingSummary = document.getElementById('detailed-booking-summary');
    const detailedSummaryTime = document.getElementById('detailed-summary-time');
    const detailedDateDisplay = document.getElementById('detailed-date-display');
    const detailedBookBtn = document.getElementById('detailed-book-btn');
    const detailedEmptyState = document.getElementById('detailed-empty-state');

    let detailedSelectedDate = null;
    let detailedSelectedSlot = null;

    if (detailedDatePickerInput) {
        const detailedFp = flatpickr(detailedDatePickerInput, {
            minDate: "today",
            dateFormat: "Y-m-d",
            altInput: true,
            altFormat: "F j, Y",
            theme: "dark",
            disableMobile: "true",
            inline: true, // Make it an inline calendar for detailed view
            onChange: function(selectedDates, dateStr, instance) {
                if (selectedDates.length > 0) {
                    detailedSelectedDate = selectedDates[0];
                    const dateOptions = { weekday: 'short', month: 'short', day: 'numeric' };
                    detailedDateDisplay.textContent = `for ${detailedSelectedDate.toLocaleDateString('en-US', dateOptions)}`;
                    
                    // Reset selected slot
                    detailedSelectedSlot = null;
                    detailedBookingSummary.classList.add('hidden');
                    
                    // Generate and show slots
                    generateDetailedTimeSlots(detailedSelectedDate);
                    detailedEmptyState.classList.add('hidden');
                    detailedTimeSlotsContainer.classList.remove('hidden');
                }
            }
        });

        function generateDetailedTimeSlots(date) {
            detailedSlotsGrid.innerHTML = ''; 
            
            const isToday = date.toDateString() === new Date().toDateString();
            const currentHour = new Date().getHours();

            const startHour = 6; 
            const endHour = 23;  

            let delay = 0;

            for (let i = startHour; i <= endHour; i++) {
                if (isToday && i <= currentHour) continue;

                const isBooked = Math.random() < 0.3; 

                const slotBtn = document.createElement('button');
                const formattedTime = formatHour(i);
                
                slotBtn.textContent = formattedTime;
                slotBtn.className = `p-3 rounded-xl text-sm font-semibold transition-all duration-200 slot-animate border ${
                    isBooked 
                    ? 'bg-dark-950/50 border-gray-800 text-gray-600 cursor-not-allowed opacity-50' 
                    : 'bg-dark-950 border-gray-700 text-gray-300 hover:border-turf-500 hover:text-turf-400 hover:shadow-lg hover:shadow-turf-500/10'
                }`;
                slotBtn.style.animationDelay = `${delay}s`;
                delay += 0.02;

                if (!isBooked) {
                    slotBtn.addEventListener('click', () => selectDetailedSlot(slotBtn, formattedTime));
                } else {
                    slotBtn.disabled = true;
                    slotBtn.title = 'Already booked';
                }

                detailedSlotsGrid.appendChild(slotBtn);
            }

            if (detailedSlotsGrid.children.length === 0) {
                detailedSlotsGrid.innerHTML = '<p class="col-span-full text-center text-sm text-gray-500 py-8">No slots available for this date.</p>';
            }
        }

        function selectDetailedSlot(btnElement, time) {
            const prevSelected = detailedSlotsGrid.querySelector('.selected-slot');
            if (prevSelected) {
                prevSelected.classList.remove('selected-slot', 'bg-turf-600/20', 'border-turf-500', 'text-white');
                prevSelected.classList.add('bg-dark-950', 'border-gray-700', 'text-gray-300');
            }

            btnElement.classList.remove('bg-dark-950', 'border-gray-700', 'text-gray-300');
            btnElement.classList.add('selected-slot', 'bg-turf-600/20', 'border-turf-500', 'text-white');
            
            detailedSelectedSlot = time;
            
            detailedSummaryTime.textContent = time;
            detailedBookingSummary.classList.remove('hidden');
            
            if(window.innerWidth < 1024) {
                detailedBookingSummary.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }

        detailedBookBtn.addEventListener('click', () => {
            if (!detailedSelectedDate || !detailedSelectedSlot) return;

            currentBookingDate = detailedSelectedDate;
            currentBookingSlot = detailedSelectedSlot;
            
            openMobileNumberModal();
        });
    }

    // --- Booking Modal Flow Logic ---
    let currentBookingDate = null;
    let currentBookingSlot = null;
    let userMobileNumber = '';

    const modalBackdrop = document.getElementById('modal-backdrop');
    const mobileModal = document.getElementById('mobile-number-modal');
    const confirmModal = document.getElementById('confirmation-modal');
    const successModal = document.getElementById('success-modal');
    
    const userMobileInput = document.getElementById('user-mobile');
    const mobileError = document.getElementById('mobile-error');
    
    // Modal Open/Close functions
    function showModalEl(el) {
        el.classList.remove('hidden');
        setTimeout(() => {
            el.classList.remove('opacity-0', 'scale-95');
        }, 10);
    }
    
    function hideModalEl(el) {
        el.classList.add('opacity-0', 'scale-95');
        setTimeout(() => {
            el.classList.add('hidden');
        }, 300);
    }

    function openMobileNumberModal() {
        modalBackdrop.classList.remove('hidden');
        setTimeout(() => modalBackdrop.classList.remove('opacity-0'), 10);
        document.body.style.overflow = 'hidden';
        
        userMobileInput.value = '';
        mobileError.classList.add('hidden');
        showModalEl(mobileModal);
    }
    
    function closeAllModals() {
        hideModalEl(mobileModal);
        hideModalEl(confirmModal);
        hideModalEl(successModal);
        
        modalBackdrop.classList.add('opacity-0');
        setTimeout(() => {
            modalBackdrop.classList.add('hidden');
            document.body.style.overflow = '';
        }, 300);
    }

    // Modal Event Listeners
    document.getElementById('cancel-mobile-btn')?.addEventListener('click', closeAllModals);
    
    document.getElementById('submit-mobile-btn')?.addEventListener('click', () => {
        const val = userMobileInput.value.replace(/\D/g, '');
        if (val.length < 10) {
            mobileError.classList.remove('hidden');
            return;
        }
        mobileError.classList.add('hidden');
        userMobileNumber = val;
        
        // Hide mobile modal, show confirm modal
        hideModalEl(mobileModal);
        
        // Populate confirm modal
        const dateOptions = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
        document.getElementById('confirm-date').textContent = currentBookingDate.toLocaleDateString('en-US', dateOptions);
        document.getElementById('confirm-time').textContent = currentBookingSlot;
        document.getElementById('confirm-mobile').textContent = '+91 ' + userMobileNumber;
        
        setTimeout(() => {
            showModalEl(confirmModal);
        }, 300);
    });

    document.getElementById('back-to-mobile-btn')?.addEventListener('click', () => {
        hideModalEl(confirmModal);
        setTimeout(() => {
            showModalEl(mobileModal);
        }, 300);
    });

    document.getElementById('final-confirm-btn')?.addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        const originalHtml = btn.innerHTML;
        btn.innerHTML = `<svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Processing...`;
        btn.disabled = true;

        try {
            // Call the Node.js backend
            const dateStr = currentBookingDate.toLocaleDateString();
            const message = `Booking Confirmed!\nProTurf\nDate: ${dateStr}\nTime: ${currentBookingSlot}\nAmount: Rs.1200\nSee you on the pitch!`;
            
            const response = await fetch('http://localhost:3000/api/send-sms', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    phoneNumber: '+91' + userMobileNumber,
                    message: message
                })
            });
            
            const data = await response.json();
            console.log("SMS API Response:", data);
        } catch (error) {
            console.error("Failed to send SMS:", error);
            // We continue anyway to show success UI for the demo
        }

        btn.innerHTML = originalHtml;
        btn.disabled = false;
        
        hideModalEl(confirmModal);
        setTimeout(() => {
            showModalEl(successModal);
            
            // Reset main UI
            if (fp) fp.clear();
            timeSlotsContainer.classList.add('hidden');
            bookingSummary.classList.add('hidden');
            
            const detailedEmptyState = document.getElementById('detailed-empty-state');
            if (detailedDatePickerInput && detailedEmptyState) {
                 const detailedFp = detailedDatePickerInput._flatpickr;
                 if (detailedFp) detailedFp.clear();
                 detailedTimeSlotsContainer.classList.add('hidden');
                 detailedBookingSummary.classList.add('hidden');
                 detailedEmptyState.classList.remove('hidden');
                 detailedDateDisplay.textContent = '';
            }
        }, 300);
    });
    
    document.getElementById('close-success-btn')?.addEventListener('click', closeAllModals);

    // --- Mobile Sidebar Logic ---
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const closeSidebarBtn = document.getElementById('close-sidebar-btn');
    const mobileSidebar = document.getElementById('mobile-sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    function openSidebar() {
        mobileSidebar.classList.remove('translate-x-full');
        sidebarOverlay.classList.remove('hidden');
        // Slight delay for opacity transition to work
        setTimeout(() => sidebarOverlay.classList.remove('opacity-0'), 10);
        document.body.style.overflow = 'hidden'; // Prevent scrolling when sidebar is open
    }

    function closeSidebar() {
        mobileSidebar.classList.add('translate-x-full');
        sidebarOverlay.classList.add('opacity-0');
        setTimeout(() => sidebarOverlay.classList.add('hidden'), 300);
        document.body.style.overflow = ''; 
    }

    if (mobileMenuBtn && closeSidebarBtn && mobileSidebar && sidebarOverlay) {
        mobileMenuBtn.addEventListener('click', openSidebar);
        closeSidebarBtn.addEventListener('click', closeSidebar);
        sidebarOverlay.addEventListener('click', closeSidebar);
        
        // Close sidebar when a link is clicked
        mobileLinks.forEach(link => {
            link.addEventListener('click', closeSidebar);
        });
    }
});
