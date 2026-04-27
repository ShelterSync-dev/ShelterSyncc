/* ============================================
   BLOG PAGE - READ DATA FROM HTML & DISPLAY
   Data is stored as HTML elements in blog.html
   ============================================ */

let blogPosts = [];

document.addEventListener('DOMContentLoaded', function() {
    loadBlogPostsFromHTML();
    displayBlogPosts();
    initializeBlogModal();
});

// ============================================
// READ BLOG DATA FROM HTML ELEMENTS
// ============================================

function loadBlogPostsFromHTML() {
    const blogDataContainer = document.getElementById('blogData');
    if (!blogDataContainer) {
        console.error('❌ Blog data container not found');
        return;
    }

    const articles = blogDataContainer.querySelectorAll('.blog-post-data');
    console.log('Found articles:', articles.length);
    
    blogPosts = Array.from(articles).map((article, index) => {
        try {
            // Safely get all elements
            const idEl = article.querySelector('.post-id');
            const imageEl = article.querySelector('.post-image');
            const categoryEl = article.querySelector('.post-category');
            const titleEl = article.querySelector('.post-title');
            const summaryEl = article.querySelector('.post-summary');
            const contentEl = article.querySelector('.post-content');
            const authorEl = article.querySelector('.post-author');
            const dateEl = article.querySelector('.post-date');
            const readtimeEl = article.querySelector('.post-readtime');

            // Get content text safely
            let contentText = '';
            if (contentEl) {
                contentText = contentEl.textContent || '';
            } else {
                console.warn('⚠️ Post', index + 1, 'has no .post-content element');
            }
            
            // Convert text content to formatted paragraphs
            const paragraphs = contentText
                .split('\n\n')
                .filter(p => p.trim())
                .map(p => `<p>${p.trim().replace(/\n/g, '<br>')}</p>`)
                .join('');
            
            const postData = {
                id: idEl ? parseInt(idEl.textContent || 0) : index + 1,
                image: imageEl ? (imageEl.textContent || '').trim() : '',
                category: categoryEl ? (categoryEl.textContent || '').trim() : '',
                title: titleEl ? (titleEl.textContent || '').trim() : '',
                summary: summaryEl ? (summaryEl.textContent || '').trim() : '',
                content: paragraphs || '<p>No content available</p>',
                author: authorEl ? (authorEl.textContent || '').trim() : '',
                date: dateEl ? (dateEl.textContent || '').trim() : '',
                readTime: readtimeEl ? (readtimeEl.textContent || '').trim() : ''
            };
            
            console.log('📝 Loaded post:', postData.title);
            return postData;
        } catch (error) {
            console.error('❌ Error loading post', index + 1, ':', error);
            return null;
        }
    }).filter(post => post !== null);

    console.log('✅ Loaded', blogPosts.length, 'blog posts from HTML');
}

// ============================================
// DISPLAY BLOG POSTS
// ============================================

function displayBlogPosts() {
    const container = document.getElementById('blogContainer');
    if (!container) {
        console.error('Blog container not found');
        return;
    }

    if (blogPosts.length === 0) {
        container.innerHTML = '<p style="text-align: center; grid-column: 1/-1;">No blog posts available yet.</p>';
        return;
    }

    container.innerHTML = blogPosts.map(post => `
        <div class="blog-card" onclick="viewBlogPostModal(${post.id})">
            <div class="card-image">
                <img src="${post.image}" alt="${post.title}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <div class="card-content">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                    <span style="color: #FF914D; font-weight: 600; font-size: 0.85rem; background: #FFF0E6; padding: 4px 12px; border-radius: 20px;">
                        ${post.category}
                    </span>
                    <span style="color: #999; font-size: 0.85rem;">⏱️ ${post.readTime}</span>
                </div>
                <h3 style="margin-bottom: 0.5rem; line-height: 1.3;">${post.title}</h3>
                <p class="card-description">${post.summary}</p>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #eee;">
                    <span style="color: #999; font-size: 0.9rem;">By ${post.author}</span>
                    <span style="color: #FF914D; font-weight: 600; cursor: pointer;">Read More →</span>
                </div>
            </div>
        </div>
    `).join('');
}

// ============================================
// BLOG POST MODAL
// ============================================

function viewBlogPostModal(postId) {
    const post = blogPosts.find(p => p.id === postId);
    if (!post) {
        console.error('Blog post not found');
        return;
    }

    const modal = document.getElementById('blogModal');
    const modalBody = document.getElementById('blogModalBody');

    if (!modal || !modalBody) {
        console.error('Blog modal elements not found');
        return;
    }

    modalBody.innerHTML = `
        <div class="blog-full-content">
            <div style="margin-bottom: 2rem;">
                <div style="text-align: center; margin-bottom: 1.5rem;">
                    <div style="width: 100%; height: 300px; margin-bottom: 1rem; border-radius: 12px; overflow: hidden;">
                        <img src="${post.image}" alt="${post.title}" style="width: 100%; height: 100%; object-fit: cover;">
                    </div>
                    <span style="display: inline-block; color: #FF914D; font-weight: 600; font-size: 0.9rem; background: #FFF0E6; padding: 6px 14px; border-radius: 20px; margin-bottom: 1rem;">
                        ${post.category}
                    </span>
                </div>
                <h2 style="text-align: center; margin-bottom: 1rem;">${post.title}</h2>
                <div style="text-align: center; color: #999; margin-bottom: 1.5rem;">
                    <p style="margin-bottom: 0.5rem;">By <strong>${post.author}</strong></p>
                    <p style="margin: 0;">📅 ${post.date} • ⏱️ ${post.readTime}</p>
                </div>
            </div>

            <div style="background: #f8f9fa; padding: 1.5rem; border-radius: 8px; line-height: 1.8; color: #555;">
                ${post.content}
            </div>

            <div style="margin-top: 2rem; padding: 1.5rem; background: #fff0e6; border-radius: 8px; border-left: 4px solid #FF914D;">
                <h4 style="margin-bottom: 0.5rem; color: #333;">Did you find this helpful?</h4>
                <p style="margin: 0.5rem 0; color: #666;">Share this article with someone looking to adopt a dog!</p>
                <button class="btn btn-primary" onclick="shareBlogPost('${post.title}')" style="margin-top: 0.5rem;">
                    Share Article
                </button>
            </div>
        </div>
    `;

    modal.classList.add('active');
}

// ============================================
// SHARE FUNCTIONALITY
// ============================================

function shareBlogPost(title) {
    const articleUrl = window.location.href;
    const text = `Check out this article on PawAdopt: "${title}". Learn more about dog adoption and care!`;

    if (navigator.share) {
        navigator.share({
            title: title,
            text: text,
            url: articleUrl
        }).catch(err => console.log('Error sharing:', err));
    } else {
        const shareText = `${title}\n\n${text}\n\n${articleUrl}`;
        navigator.clipboard.writeText(shareText).then(() => {
            alert('✅ Article link copied to clipboard!');
        });
    }
}

// ============================================
// MODAL INITIALIZATION
// ============================================

function initializeBlogModal() {
    const modal = document.getElementById('blogModal');
    if (!modal) {
        console.error('Blog modal not found in DOM');
        return;
    }

    const closeBtn = modal.querySelector('.modal-close');

    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            modal.classList.remove('active');
        });
    }

    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            modal.classList.remove('active');
        }
    });
}

// Make functions global
window.viewBlogPostModal = viewBlogPostModal;
window.shareBlogPost = shareBlogPost;