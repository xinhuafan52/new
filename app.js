 * 个人主页博客应用逻辑
 * 包含路由模拟、数据管理(CRUD)、UI渲染
 */
const app = {
    // 状态管理
    state: {
        currentView: 'home',
        posts: [],
        searchQuery: '',
        selectedCategory: 'All'
    },

    // 初始化
    init() {
        this.loadPosts();
        this.setupTheme();
        this.navigate('home');
        
        // 监听搜索输入
        document.addEventListener('DOMContentLoaded', () => {
            const searchInput = document.getElementById('search-input');
            if(searchInput) {
                searchInput.addEventListener('input', (e) => {
                    this.state.searchQuery = e.target.value.toLowerCase();
                    this.renderBlogList();
                });
            }
        });
    },

    // 主题设置
    setupTheme() {
        const themeToggle = document.getElementById('theme-toggle');
        const html = document.documentElement;
        const icon = themeToggle.querySelector('i');

        // 检查本地存储或系统偏好
        if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            html.classList.add('dark');
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            html.classList.remove('dark');
        }

        themeToggle.addEventListener('click', () => {
            html.classList.toggle('dark');
            if (html.classList.contains('dark')) {
                localStorage.theme = 'dark';
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            } else {
                localStorage.theme = 'light';
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            }
        });
    },

    // 数据持久化
    loadPosts() {
        const stored = localStorage.getItem('devspace_posts');
        if (stored) {
            this.state.posts = JSON.parse(stored);
        } else {
            // 初始化一些示例数据
            this.state.posts = [
                {
                    id: Date.now(),
                    title: "欢迎使用 DevSpace 博客系统",
                    category: "技术",
                    content: "# 你好！\n\n这是一个基于 LocalStorage 的纯前端博客系统。\n\n## 功能特点\n- ✅ 无需后端数据库\n- ✅ 支持暗黑模式\n- ✅ 响应式设计\n- ✅ 文章增删改查\n\n你可以点击右上角的“写文章”按钮开始创作！",
                    date: new Date().toLocaleDateString(),
                    views: 128
                },
                {
                    id: Date.now() - 10000,
                    title: "如何高效学习前端开发",
                    category: "教程",
                    content: "前端开发是一个不断变化的领域。保持好奇心，多动手实践是关键。\n\n1. 掌握 HTML/CSS/JS 基础\n2. 学习一个主流框架 (React/Vue)\n3. 构建实际项目",
                    date: new Date(Date.now() - 86400000).toLocaleDateString(),
                    views: 85
                }
            ];
            this.saveToStorage();
        }
    },

    saveToStorage() {
        localStorage.setItem('devspace_posts', JSON.stringify(this.state.posts));
    },

    // 路由导航
    navigate(view, params = null) {
        this.state.currentView = view;
        const main = document.getElementById('main-content');
        main.innerHTML = ''; // 清空内容
        main.className = "flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full fade-in";

        // 更新导航高亮
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('text-primary');
            link.classList.add('text-gray-600', 'dark:text-gray-300');
        });
        
        // 简单的高亮逻辑
        const activeBtn = Array.from(document.querySelectorAll('.nav-link')).find(b => b.textContent.includes(view === 'home' ? '首页' : view === 'blog' ? '博客' : '关于'));
        if(activeBtn) {
            activeBtn.classList.remove('text-gray-600', 'dark:text-gray-300');
            activeBtn.classList.add('text-primary');
        }

        switch(view) {
            case 'home':
                this.renderHome(main);
                break;
            case 'blog':
                this.renderBlog(main);
                break;
            case 'about':
                this.renderAbout(main);
                break;
            case 'post-detail':
                this.renderPostDetail(main, params);
                break;
        }
    },

    // 渲染首页
    renderHome(container) {
        const recentPosts = this.state.posts.slice(0, 3);
        
        const heroHTML = `
            <div class="text-center py-16 lg:py-24">
                <h1 class="text-4xl tracking-tight font-extrabold text-gray-900 dark:text-white sm:text-5xl md:text-6xl">
                    <span class="block">探索代码与生活的</span>
                    <span class="block text-primary">无限可能</span>
                </h1>
                <p class="mt-3 max-w-md mx-auto text-base text-gray-500 dark:text-gray-400 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
                    记录技术成长，分享生活感悟。这里是属于我的数字花园。
                </p>
                <div class="mt-5 max-w-md mx-auto sm:flex sm:justify-center md:mt-8">
                    <div class="rounded-md shadow">
                        <button onclick="app.navigate('blog')" class="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary hover:bg-blue-700 md:py-4 md:text-lg md:px-10 transition">
                            浏览博客
                        </button>
                    </div>
                    <div class="mt-3 rounded-md shadow sm:mt-0 sm:ml-3">
                        <button onclick="app.navigate('about')" class="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-primary bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 md:py-4 md:text-lg md:px-10 transition border-gray-200 dark:border-gray-600">
                            了解更多
                        </button>
                    </div>
                </div>
            </div>
            
            <div class="mt-12">
                <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                    <i class="fa-regular fa-newspaper mr-2 text-primary"></i> 最新文章
                </h2>
                <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    ${recentPosts.map(post => this.createPostCard(post)).join('')}
                </div>
            </div>
        `;
        container.innerHTML = heroHTML;
    },

    // 渲染博客列表页
    renderBlog(container) {
        const categories = ['All', ...new Set(this.state.posts.map(p => p.category))];
        
        const blogHTML = `
            <div class="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <h2 class="text-3xl font-bold text-gray-900 dark:text-white">博客文章</h2>
                <div class="flex gap-2 w-full md:w-auto">
                    <div class="relative flex-grow md:flex-grow-0">
                        <input type="text" id="search-input" placeholder="搜索文章..." 
                            class="w-full md:w-64 pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:outline-none">
                        <i class="fa-solid fa-search absolute left-3 top-3 text-gray-400"></i>
                    </div>
                    <select id="category-filter" onchange="app.filterByCategory(this.value)" 
                        class="border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-4 py-2 focus:ring-2 focus:ring-primary focus:outline-none">
                        ${categories.map(c => `<option value="${c}" ${this.state.selectedCategory === c ? 'selected' : ''}>${c}</option>`).join('')}
                    </select>
                </div>
            </div>
            
            <div id="posts-grid" class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <!-- 文章卡片将在这里渲染 -->
            </div>
            
            <div id="empty-state" class="hidden text-center py-12">
                <i class="fa-regular fa-folder-open text-6xl text-gray-300 dark:text-gray-600 mb-4"></i>
                <p class="text-gray-500 dark:text-gray-400">没有找到相关文章</p>
            </div>
        `;
        container.innerHTML = blogHTML;
        this.renderBlogList(); // 初始渲染列表
    },

    renderBlogList() {
        const grid = document.getElementById('posts-grid');
        const emptyState = document.getElementById('empty-state');
        if(!grid) return;

        let filtered = this.state.posts;
        
        // 分类过滤
        if (this.state.selectedCategory !== 'All') {
            filtered = filtered.filter(p => p.category === this.state.selectedCategory);
        }
        
        // 搜索过滤
        if (this.state.searchQuery) {
            filtered = filtered.filter(p => 
                p.title.toLowerCase().includes(this.state.searchQuery) || 
                p.content.toLowerCase().includes(this.state.searchQuery)
            );
        }

        if (filtered.length === 0) {
            grid.innerHTML = '';
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
            grid.innerHTML = filtered.map(post => this.createPostCard(post, true)).join('');
        }
    },

    filterByCategory(cat) {
        this.state.selectedCategory = cat;
        this.renderBlogList();
    },

    // 创建文章卡片 HTML
    createPostCard(post, showActions = false) {
        // 简单的内容截断
        const summary = post.content.replace(/#/g, '').substring(0, 100) + '...';
        
        let actionsHtml = '';
        if (showActions) {
            actionsHtml = `
                <div class="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onclick="event.stopPropagation(); app.editPost(${post.id})" class="bg-white dark:bg-gray-700 p-2 rounded-full shadow hover:text-primary" title="编辑">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button onclick="event.stopPropagation(); app.deletePost(${post.id})" class="bg-white dark:bg-gray-700 p-2 rounded-full shadow hover:text-red-500" title="删除">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            `;
        }

        return `
            <article class="group bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-700 flex flex-col h-full cursor-pointer" onclick="app.navigate('post-detail', ${post.id})">
                <div class="p-6 flex-grow relative">
                    ${actionsHtml}
                    <div class="flex items-center justify-between mb-4">
                        <span class="px-3 py-1 text-xs font-semibold text-primary bg-blue-50 dark:bg-blue-900/30 rounded-full">${post.category}</span>
                        <span class="text-xs text-gray-500 dark:text-gray-400"><i class="fa-regular fa-calendar mr-1"></i>${post.date}</span>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-primary transition-colors line-clamp-2">${post.title}</h3>
                    <p class="text-gray-600 dark:text-gray-400 text-sm line-clamp-3 mb-4">${summary}</p>
                </div>
                <div class="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
                    <span class="text-xs text-gray-500 dark:text-gray-400"><i class="fa-regular fa-eye mr-1"></i> ${post.views || 0} 阅读</span>
                    <span class="text-primary text-sm font-medium group-hover:translate-x-1 transition-transform inline-flex items-center">
                        阅读全文 <i class="fa-solid fa-arrow-right ml-1 text-xs"></i>
                    </span>
                </div>
            </article>
        `;
    },

    // 渲染文章详情
    renderPostDetail(container, postId) {
        const post = this.state.posts.find(p => p.id === postId);
        if (!post) {
            container.innerHTML = '<div class="text-center py-12 text-gray-500">文章不存在</div>';
            return;
        }

        // 增加阅读量
        post.views = (post.views || 0) + 1;
        this.saveToStorage();

        // 简单 Markdown 解析
        let formattedContent = post.content
            .replace(/^# (.*$)/gim, '<h1 class="text-3xl font-bold mb-4 mt-6 text-gray-900 dark:text-white">$1</h1>')
            .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold mb-3 mt-5 text-gray-800 dark:text-gray-100">$1</h2>')
            .replace(/^\- (.*$)/gim, '<li class="ml-4 list-disc text-gray-700 dark:text-gray-300">$1</li>')
            .replace(/\n/gim, '<br>');

        const detailHTML = `
            <div class="max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div class="p-8 md:p-12">
                    <button onclick="app.navigate('blog')" class="mb-6 text-gray-500 hover:text-primary flex items-center text-sm">
                        <i class="fa-solid fa-arrow-left mr-2"></i> 返回博客列表
                    </button>
                    
                    <div class="flex items-center gap-3 mb-6">
                        <span class="px-3 py-1 text-sm font-semibold text-primary bg-blue-50 dark:bg-blue-900/30 rounded-full">${post.category}</span>
                        <span class="text-gray-500 dark:text-gray-400 text-sm"><i class="fa-regular fa-calendar mr-1"></i>${post.date}</span>
                        <span class="text-gray-500 dark:text-gray-400 text-sm"><i class="fa-regular fa-eye mr-1"></i>${post.views} 阅读</span>
                    </div>

                    <h1 class="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-8 leading-tight">${post.title}</h1>
                    
                    <div class="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed">
                        ${formattedContent}
                    </div>

                    <div class="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
                        <div class="flex gap-4">
                             <button onclick="app.editPost(${post.id})" class="text-gray-600 dark:text-gray-400 hover:text-primary flex items-center gap-2">
                                <i class="fa-solid fa-pen-to-square"></i> 编辑
                            </button>
                            <button onclick="app.deletePost(${post.id})" class="text-gray-600 dark:text-gray-400 hover:text-red-500 flex items-center gap-2">
                                <i class="fa-solid fa-trash-can"></i> 删除
                            </button>
                        </div>
                        <button onclick="alert('分享功能暂未实现')" class="bg-primary text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition shadow-md">
                            <i class="fa-solid fa-share-nodes mr-2"></i> 分享文章
                        </button>
                    </div>
                </div0>
            </div>
        `;
        container.innerHTML = detailHTML;
    },

    // 渲染关于页面
    renderAbout(container) {
        const aboutHTML = `
            <div class="max-w-4xl mx-auto">
                <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                    <div class="h-32 bg-gradient-to-r from-blue-500 to-purple-600"></div>
                    <div class="px-8 pb-8">
                        <div class="relative flex justify-between items-end -mt-12 mb-6">
                            <img src="https://picsum.photos/200/200?random=avatar" alt="用户头像" class="w-24 h-24 rounded-full border-4 border-white dark:border-gray-800 shadow-md">
                            <div class="flex gap-3">
                                <a href="#" class="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-primary hover:text-white transition"><i class="fa-brands fa-github"></i></a>
                                <a href="#" class="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-blue-400 hover:text-white transition"><i class="fa-brands fa-twitter"></i></a>
                                <a href="#" class="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-blue-600 hover:text-white transition"><i class="fa-brands fa-linkedin-in"></i></a>
                            </div>
                        </div>
                        
                        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">关于我</h1>
                        <p class="text-gray-500 dark:text-gray-400 mt-1">全栈开发者 / 开源爱好者 / 终身学习者</p>
                        
                        <div class="mt-6 prose dark:prose-invert text-gray-700 dark:text-gray-300">
                            <p>你好！我是一名热爱技术的开发者。这个网站是我用来记录学习笔记、技术心得以及生活点滴的地方。</p>
                            <p>我主要专注于 Web 前端开发，熟悉 React、Vue 以及现代 CSS 技术栈。同时我也对后端 Node.js 和 Python 有一定的了解。</p>
                            <h3 class="text-lg font-bold mt-4 mb-2">技能栈</h3>
                            <div class="flex flex-wrap gap-2 mt-2">
                                <span class="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm">JavaScript</span>
                                <span class="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm">TypeScript</span>
                                <span class="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm">React</span>
                                <span class="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm">Node.js</span>
                                <span class="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm">Python</span>
                                <span class="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm">Docker</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML = aboutHTML;
    },

    // 编辑器相关
    openEditor(postId = null) {
        const modal = document.getElementById('editor-modal');
        const form = document.getElementById('post-form');
        const titleInput = document.getElementById('title');
        const contentInput = document.getElementById('content');
        const categoryInput = document.getElementById('category');
        const idInput = document.getElementById('post-id');
        const modalTitle = document.getElementById('modal-title');

        modal.classList.remove('hidden');
        
        if (postId) {
            const post = this.state.posts.find(p => p.id === postId);
            if (post) {
                modalTitle.textContent = "编辑文章";
                idInput.value = post.id;
                titleInput.value = post.title;
                categoryInput.value = post.category;
                contentInput.value = post.content;
            }
        } else {
            modalTitle.textContent = "发布新文章";
            form.reset();
            idInput.value = '';
        }
    },

    closeEditor() {
        document.getElementById('editor-modal').classList.add('hidden');
    },

    savePost(e) {
        e.preventDefault();
        const id = document.getElementById('post-id').value;
        const title = document.getElementById('title').value;
        const category = document.getElementById('category').value;
        const content = document.getElementById('content').value;

        if (id) {
            // 更新
            const index = this.state.posts.findIndex(p => p.id == id);
            if (index !== -1) {
                this.state.posts[index] = {
                    ...this.state.posts[index],
                    title,
                    category,
                    content
                };
            }
        } else {
            // 新建
            const newPost = {
                id: Date.now(),
                title,
                category,
                content,
                date: new Date().toLocaleDateString(),
                views: 0
            };
            this.state.posts.unshift(newPost); // 添加到开头
        }

        this.saveToStorage();
        this.closeEditor();
        
        // 刷新当前视图
        if (this.state.currentView === 'blog') {
            this.renderBlogList();
        } else if (this.state.currentView === 'post-detail') {
             // 如果在详情页编辑，重新加载详情页
             this.navigate('post-detail', parseInt(id));
        } else {
            this.navigate('home');
        }
    },

    editPost(id) {
        this.openEditor(id);
    },

    deletePost(id) {
        if(confirm('确定要删除这篇文章吗？此操作不可恢复。')) {
            this.state.posts = this.state.posts.filter(p => p.id !== id);
            this.saveToStorage();
            
            if (this.state.currentView === 'blog') {
                this.renderBlogList();
            } else if (this.state.currentView === 'post-detail') {
                this.navigate('blog');
            } else {
                this.navigate('home');
            }
        }
    }
};

// 启动应用
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});

