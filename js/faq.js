// FAQ Functionality
document.addEventListener('DOMContentLoaded', function() {
  // Accordion functionality
  const faqQuestions = document.querySelectorAll('.faq-question');
  
  faqQuestions.forEach(question => {
    question.addEventListener('click', () => {
      const answer = question.nextElementSibling;
      const isExpanded = question.getAttribute('aria-expanded') === 'true';
      
      // Close all other answers
      faqQuestions.forEach(q => {
        if (q !== question) {
          q.setAttribute('aria-expanded', 'false');
          q.nextElementSibling.classList.remove('active');
        }
      });
      
      // Toggle current answer
      question.setAttribute('aria-expanded', !isExpanded);
      answer.classList.toggle('active');
    });
  });

  // Search functionality
  const searchInput = document.querySelector('.faq-search input');
  const faqItems = document.querySelectorAll('.faq-item');
  
  searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    
    faqItems.forEach(item => {
      const question = item.querySelector('.faq-question span').textContent.toLowerCase();
      const answer = item.querySelector('.faq-answer').textContent.toLowerCase();
      
      if (question.includes(searchTerm) || answer.includes(searchTerm)) {
        item.style.display = 'block';
      } else {
        item.style.display = 'none';
      }
    });
  });

  // URL hash handling for direct linking to specific FAQs
  const hash = window.location.hash;
  if (hash) {
    const targetQuestion = document.querySelector(hash);
    if (targetQuestion && targetQuestion.classList.contains('faq-question')) {
      targetQuestion.click();
      targetQuestion.scrollIntoView({ behavior: 'smooth' });
    }
  }
}); 