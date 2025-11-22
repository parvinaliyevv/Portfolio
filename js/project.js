const colors = [
  { bg: 'bg-blue-100', text: 'text-blue-800' },
  { bg: 'bg-green-100', text: 'text-green-800' },
  { bg: 'bg-purple-100', text: 'text-purple-800' },
  { bg: 'bg-yellow-100', text: 'text-yellow-800' },
  { bg: 'bg-indigo-100', text: 'text-indigo-800' },
  { bg: 'bg-pink-100', text: 'text-pink-800' },
  { bg: 'bg-red-100', text: 'text-red-800' },
  { bg: 'bg-gray-100', text: 'text-gray-800' }
];

const SLIDE_CLASSES = {
  base: 'slide absolute inset-0 w-full h-full transition-opacity duration-5000 ease-in-out',
  active: 'opacity-100 z-20 active',
  inactive: 'opacity-0 z-10'
};

const DOT_CLASSES = {
  base: 'dot h-2 rounded-full transition-all duration-300 bg-white/50 hover:bg-white cursor-pointer',
  active: 'active w-8 bg-white',
  inactive: 'w-2'
};

const params = new URLSearchParams(window.location.search);
const projectId = params.get('id');

async function loadProject() {
  try {
    const response = await fetch('./data/projects.json');
    if (!response.ok) throw new Error('Failed to load projects');
    
    const projects = await response.json();

    const project = projects.find(p => String(p.id) === projectId);

    if (!project) {
      console.warn("Project not found");
      return;
    }

    document.getElementById("project-title").innerText = project.title;

    document.getElementById("project-short").setAttribute("data-i18n", `projects.${projectId}.short`);
    document.getElementById("project-description").setAttribute("data-i18n", `projects.${projectId}.description`);
    

    document.getElementById("project-details-role").innerText = project.role;

    if (project.url != '')  {
      document.getElementById("project-details-url").innerHTML =
      `<a href='${project.url}'><span data-i18n='ui.open' class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"></span></a>`;
    }
    else {
      document.getElementById("project-details-url").setAttribute("data-i18n", "ui.noUrl");
    }
    
    if (projectId <= 1000) {
      document.getElementById("project-details-type").setAttribute("data-i18n", "ui.mobileApp");
    }
    else if (projectId <= 2000) {
      document.getElementById("project-details-type").setAttribute("data-i18n", "ui.webApp");
    }
    else if (projectId <= 3000) {
      document.getElementById("project-details-type").setAttribute("data-i18n", "ui.desktopApp");
    }
    if (project.status == "Completed") {
      document.getElementById("project-details-status").setAttribute("data-i18n", "ui.completed");
      document.getElementById("project-details-status").classList.add("bg-green-100");
      document.getElementById("project-details-status").classList.add("text-green-800");
    }
    else if (project.status == "Testing") {
      document.getElementById("project-details-status").setAttribute("data-i18n", "ui.testing");
      document.getElementById("project-details-status").classList.add("bg-yellow-100");
      document.getElementById("project-details-status").classList.add("text-yellow-800");
    }

    document.title = project.title;

    const techContainer = document.getElementById("tech-items");
    if (techContainer && project.techs) {
      const techsHtml = project.techs.map((tech, index) => {
        const color = colors[index % colors.length];
        return `<span class="px-4 py-2 ${color.bg} ${color.text} rounded-full text-sm font-medium">${tech}</span>`;
      }).join('');
      techContainer.innerHTML = techsHtml;
    }

    const videoFrame = document.getElementById("video-frame");
    const videoSection = document.getElementById("video-section");
    
    if (project.videoUrl && videoFrame) {
      videoFrame.src = project.videoUrl;
      videoSection?.classList.remove("hidden");
    } else {
      videoSection?.classList.add("hidden");
    }

    initSlidersAndDots(project);
    initSlider();

  } catch (error) {
    console.error("Error loading project:", error);
  }
}

function initSlidersAndDots(project) {
  const slider = document.getElementById("image-slider");
  const dotsContainer = document.getElementById("slider-dots");

  if (!slider || !dotsContainer || !project?.images?.length) return;

  slider.innerHTML = '';
  dotsContainer.innerHTML = '';

  const slidesFragment = document.createDocumentFragment();
  const dotsFragment = document.createDocumentFragment();

  project.images.forEach((image, index) => {
    const isActive = index === 0;

    const slide = document.createElement("div");
    slide.className = `${SLIDE_CLASSES.base} ${isActive ? SLIDE_CLASSES.active : SLIDE_CLASSES.inactive}`;
    slide.innerHTML = `<img class="w-full h-full object-${image.endsWith(".jpg") ? 'cover' : 'contain'}
    " src="${image}" alt="Project slide ${index + 1}" />`;
    slidesFragment.appendChild(slide);

    const dot = document.createElement("button");
    dot.className = `${DOT_CLASSES.base} ${isActive ? DOT_CLASSES.active : DOT_CLASSES.inactive}`;
    dot.dataset.slide = index;
    dot.ariaLabel = `Go to slide ${index + 1}`; // Доступность
    dotsFragment.appendChild(dot);
  });

  slider.appendChild(slidesFragment);
  dotsContainer.appendChild(dotsFragment);
}

function initSlider() {
  const sliderContainer = document.getElementById('image-slider-container');
  const slides = document.querySelectorAll('#image-slider .slide');
  const dots = document.querySelectorAll('.dot');
  const nextBtn = document.getElementById('next-btn');
  const prevBtn = document.getElementById('prev-btn');

  if (!sliderContainer || slides.length === 0) return;

  let currentSlide = 0;
  const totalSlides = slides.length;
  let sliderInterval;

  function updateClasses(element, removeClasses, addClasses) {
    removeClasses.split(' ').forEach(c => c && element.classList.remove(c));
    addClasses.split(' ').forEach(c => c && element.classList.add(c));
  }

  function showSlide(index) {
    slides.forEach((slide, i) => {
      if (i === index) {
        updateClasses(slide, SLIDE_CLASSES.inactive, SLIDE_CLASSES.active);
      } else {
        updateClasses(slide, SLIDE_CLASSES.active, SLIDE_CLASSES.inactive);
      }
    });

    dots.forEach((dot, i) => {
      if (i === index) {
        updateClasses(dot, DOT_CLASSES.inactive, DOT_CLASSES.active);
      } else {
        updateClasses(dot, DOT_CLASSES.active, DOT_CLASSES.inactive);
      }
    });
  }

  function nextSlide() {
    resetTimer();
    currentSlide = (currentSlide + 1) % totalSlides;
    showSlide(currentSlide);
  }

  function prevSlide() {
    resetTimer();
    currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
    showSlide(currentSlide);
  }

  function resetTimer() {
    clearInterval(sliderInterval);
    sliderInterval = setInterval(nextSlide, 5000);
  }

  let touchStartX = 0;
  
  sliderContainer.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  sliderContainer.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const distance = touchEndX - touchStartX;
    
    if (Math.abs(distance) > 50) {
        distance < 0 ? nextSlide() : prevSlide();
    }
  }, { passive: true });

  nextBtn?.addEventListener('click', nextSlide);
  prevBtn?.addEventListener('click', prevSlide);

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      currentSlide = index;
      showSlide(currentSlide);
      resetTimer();
    });
  });

  showSlide(currentSlide);
  resetTimer();
}