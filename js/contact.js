document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Get form data
            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                subject: document.getElementById('subject').value,
                message: document.getElementById('message').value,
                timestamp: new Date().toISOString()
            };

            try {
                // Show loading state
                const submitButton = contactForm.querySelector('button[type="submit"]');
                const originalText = submitButton.textContent;
                submitButton.textContent = 'Sending...';
                submitButton.disabled = true;

               
                await sendContactMessage(formData);

                
                showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
                
                
                contactForm.reset();
            } catch (error) {
                console.error('Error sending message:', error);
                showNotification('Failed to send message. Please try again later.', 'error');
            } finally {
               
                submitButton.textContent = originalText;
                submitButton.disabled = false;
            }
        });
    }
});


async function sendContactMessage(formData) {
    
    return new Promise((resolve) => {
        setTimeout(() => {
            console.log('Message sent:', formData);
            resolve();
        }, 1000);
    });
}


function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    document.body.appendChild(notification);

   
    setTimeout(() => {
        notification.remove();
    }, 5000);
} 