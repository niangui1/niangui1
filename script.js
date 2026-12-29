// Keep the current section visible to keyboard and assistive-technology users.
const sectionLinks = [...document.querySelectorAll('.site-header nav a[href^="#"]')];

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const link = sectionLinks.find((item) => item.hash === '#' + entry.target.id);
      if (entry.isIntersecting) {
        sectionLinks.forEach((item) => item.removeAttribute('aria-current'));
        link?.setAttribute('aria-current', 'location');
      } else {
        link?.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-15% 0px -55% 0px' });

  sectionLinks.forEach((link) => {
    const section = document.querySelector(link.hash);
    if (section) observer.observe(section);
  });
}
