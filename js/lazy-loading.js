// Lazy loading functionality
document.addEventListener('DOMContentLoaded', () => {
  // Get all images that should be lazy loaded
  const images = document.querySelectorAll('img[data-src]');
  
  // Create an Intersection Observer
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        observer.unobserve(img);
      }
    });
  }, {
    rootMargin: '50px 0px',
    threshold: 0.1
  });

  // Start observing each image
  images.forEach(img => imageObserver.observe(img));
}); 