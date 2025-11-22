const colors = [
    { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-100' },
    { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-100' },
    { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-100' },
    { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-100' },
    { bg: 'bg-indigo-100', text: 'text-indigo-800', border: 'border-indigo-100' },
    { bg: 'bg-pink-100', text: 'text-pink-800', border: 'border-pink-100' },
    { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-100' },
    { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-100' }
];

const TAB_ACTIVE_CLASSES = ['active', 'bg-primary', 'text-white', 'shadow-lg', 'shadow-primary/30'];
const TAB_INACTIVE_CLASSES = ['bg-white', 'text-gray-600', 'hover:shadow-md'];


function getTechsHtml(techs) {
    return techs.slice(0, 3).map(tag => {
        const color = colors[Math.floor(Math.random() * colors.length)];
        return `
            <span class="px-2.5 py-1 ${color.bg} ${color.text} rounded-md text-xs font-medium border ${color.border}">
                ${tag}
            </span>
        `;
    }).join('');
}

function getCategory(projectId) {
    if (projectId <= 1000) return 'mobile';
    if (projectId <= 2000) return 'web';
    if (projectId <= 3000) return 'desktop';
    return 'other';
}

document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.querySelectorAll('.category-btn');
    const projectContainers = document.querySelectorAll('.projects-container');
    
    const containersMap = new Map();
    projectContainers.forEach(container => {
        const categoryKey = container.id.replace('-projects', '');
        containersMap.set(categoryKey, container);
    });

    tabs.forEach(tab => {
        tab.addEventListener('click', (event) => {
            const clickedTab = event.currentTarget;
            const category = clickedTab.dataset.category;

            tabs.forEach(t => {
                t.classList.remove(...TAB_ACTIVE_CLASSES);
                t.classList.add(...TAB_INACTIVE_CLASSES);
            });

            clickedTab.classList.remove(...TAB_INACTIVE_CLASSES);
            clickedTab.classList.add(...TAB_ACTIVE_CLASSES);

            projectContainers.forEach(container => container.classList.add('hidden'));

            const targetContainer = containersMap.get(category);
            
            if (targetContainer) {
                targetContainer.classList.remove('hidden');
                
                targetContainer.classList.remove('fade-in');
                void targetContainer.offsetWidth; 
                targetContainer.classList.add('fade-in');
            }
        });
    });
});


async function loadProjects() {
    try {
        const response = await fetch("./data/projects.json");
        if (!response.ok) throw new Error('Network response was not ok');
        
        const projects = await response.json();

        const content = {
            'mobile': [],
            'web': [],
            'desktop': [],
            'other': [],
        };

        projects.forEach(project => {
            const techsHtml = getTechsHtml(project.techs || []);
            const categoryKey = getCategory(project.id);

            const cardHtml =
                `<div class="project-card bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group border border-gray-100 h-full flex flex-col">
                    <a href='project.htm?id=${project.id}' class="aspect-video w-full overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center relative">
                        <img class="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" 
                            src="${project.cover}" onerror="this.src='https://placehold.co/600x400?text=No+Image'"/>
                        <div class="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors"></div>
                    </a>
                    <div class="p-6 flex-1 flex flex-col">
                        <h3 class="text-lg font-bold text-gray-900 mb-2 group-hover:text-primary transition-colors">${project.title}</h3>
                        <p data-i18n="projects.${project.id}.short" class="text-gray-600 mb-4 text-sm leading-relaxed line-clamp-2 flex-1"></p>
                        <div class="flex flex-wrap gap-2 mb-6"> ${techsHtml}</div>
                        <button data-i18n="ui.viewDetails" onclick="window.location.href='project.htm?id=${project.id}'" class="w-full border border-gray-200 text-gray-700 py-2.5 rounded-lg font-medium hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 text-sm"></button>
                    </div>
                </div>`;

            content[categoryKey].push(cardHtml);
        });
        
        document.getElementById('mobile-projects').innerHTML = content.mobile.join('');
        document.getElementById('web-projects').innerHTML = content.web.join('');
        document.getElementById('desktop-projects').innerHTML = content.desktop.join('');
        document.getElementById('other-projects').innerHTML = content.other.join('');

    } catch (error) {
        console.error("Error loading or rendering projects:", error);
    }
}
