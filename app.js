// Import the AI inference ability to generate content
import { generateText, generateImage } from 'https://websim.ai/v1/ai-inference.js';
// Import the database ability to store generated content
import { getTable } from 'https://websim.ai/v1/database.js';

// Initialize content libraries and statistics
let contentLibrary = {
    images: [],
    articles: [],
    social: []
};

let stats = {
    totalGenerated: 0,
    totalUploaded: 0,
    estimatedRevenue: 0
};

// Local database tables
const imagesTable = getTable('images');
const articlesTable = getTable('articles');
const socialTable = getTable('social');
const statsTable = getTable('stats');

// Initialize the application
async function initApp() {
    // Set up event listeners
    setupEventListeners();
    
    // Load data from database
    await loadDataFromDatabase();
    
    // Update the UI
    updateStats();
    renderLibraries();
}

// Load data from database
async function loadDataFromDatabase() {
    try {
        // Load content libraries
        const savedImages = await imagesTable.getAll();
        if (savedImages && savedImages.length > 0) {
            contentLibrary.images = savedImages;
        }
        
        const savedArticles = await articlesTable.getAll();
        if (savedArticles && savedArticles.length > 0) {
            contentLibrary.articles = savedArticles;
        }
        
        const savedSocial = await socialTable.getAll();
        if (savedSocial && savedSocial.length > 0) {
            contentLibrary.social = savedSocial;
        }
        
        // Load stats
        const savedStats = await statsTable.get('userStats');
        if (savedStats) {
            stats = savedStats;
        }
        
        console.log('Data loaded from database successfully');
    } catch (error) {
        console.error('Error loading data from database:', error);
    }
}

// Set up event listeners for the application
function setupEventListeners() {
    // Workflow navigation
    document.querySelectorAll('.workflow-list li').forEach(item => {
        item.addEventListener('click', () => {
            const workflow = item.getAttribute('data-workflow');
            switchWorkflow(workflow);
        });
    });

    // Library tabs
    document.querySelectorAll('.library-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.getAttribute('data-tab');
            switchLibraryTab(tabId);
        });
    });

    // Stock photo generator
    document.getElementById('generate-photo').addEventListener('click', generateStockPhoto);
    document.getElementById('save-photo').addEventListener('click', saveGeneratedPhoto);
    document.getElementById('download-photo').addEventListener('click', downloadGeneratedPhoto);

    // Article generator
    document.getElementById('generate-article').addEventListener('click', generateArticleContent);
    document.getElementById('save-article').addEventListener('click', saveGeneratedArticle);
    document.getElementById('download-article').addEventListener('click', downloadGeneratedArticle);

    // Social media generator
    document.getElementById('generate-social').addEventListener('click', generateSocialContent);
    document.getElementById('save-social').addEventListener('click', saveGeneratedSocial);
    document.getElementById('download-social').addEventListener('click', downloadGeneratedSocial);
}

// Switch between different workflows
function switchWorkflow(workflow) {
    // Update active class on list items
    document.querySelectorAll('.workflow-list li').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-workflow="${workflow}"]`).classList.add('active');

    // Show the selected workflow panel
    document.querySelectorAll('.workflow-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    document.getElementById(`workflow-${workflow}`).classList.add('active');
}

// Switch between library tabs
function switchLibraryTab(tabId) {
    // Update active class on tabs
    document.querySelectorAll('.library-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');

    // Show the selected library content
    document.querySelectorAll('.library-content').forEach(content => {
        content.classList.add('hidden');
    });
    document.getElementById(`library-${tabId}`).classList.remove('hidden');
}

// Update statistics display
function updateStats() {
    document.getElementById('total-generated').textContent = stats.totalGenerated;
    document.getElementById('total-uploaded').textContent = stats.totalUploaded;
    document.getElementById('est-revenue').textContent = `$${stats.estimatedRevenue.toFixed(2)}`;
    
    // Save stats to database
    statsTable.set('userStats', stats);
}

// Render content libraries
function renderLibraries() {
    renderImageLibrary();
    renderArticleLibrary();
    renderSocialLibrary();
}

// Render image library
function renderImageLibrary() {
    const libraryContainer = document.getElementById('library-images');
    
    if (contentLibrary.images.length === 0) {
        libraryContainer.innerHTML = '<p class="empty-library-message">No saved images yet. Generate and save some stock photos!</p>';
        return;
    }
    
    // Create grid for images
    let html = '<div class="library-grid">';
    
    contentLibrary.images.forEach((image, index) => {
        html += `
            <div class="library-item" data-id="${image.id}">
                <img src="${image.url}" alt="${image.prompt}">
                <div class="library-item-info">
                    <div class="library-item-title">${truncateText(image.prompt, 30)}</div>
                    <div class="library-item-date">${formatDate(image.createdAt)}</div>
                </div>
                <div class="library-item-actions">
                    <button class="item-action-button" data-action="download" data-index="${index}">📥</button>
                    <button class="item-action-button" data-action="delete" data-index="${index}">🗑️</button>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    libraryContainer.innerHTML = html;
    
    // Add event listeners to action buttons
    libraryContainer.querySelectorAll('.item-action-button').forEach(button => {
        button.addEventListener('click', (e) => {
            const action = button.getAttribute('data-action');
            const index = parseInt(button.getAttribute('data-index'));
            
            if (action === 'download') {
                downloadImage(contentLibrary.images[index]);
            } else if (action === 'delete') {
                deleteImage(index);
            }
        });
    });
}

// Render article library
function renderArticleLibrary() {
    const libraryContainer = document.getElementById('library-articles');
    
    if (contentLibrary.articles.length === 0) {
        libraryContainer.innerHTML = '<p class="empty-library-message">No saved articles yet. Generate and save some articles!</p>';
        return;
    }
    
    let html = '';
    
    contentLibrary.articles.forEach((article, index) => {
        html += `
            <div class="article-preview" data-id="${article.id}">
                <h3>${article.title}</h3>
                <div class="article-preview-content">
                    ${article.content.substring(0, 300)}...
                </div>
                <div class="article-preview-meta">
                    <div>${formatDate(article.createdAt)}</div>
                    <div>
                        <button class="secondary-button" data-action="view" data-index="${index}">View</button>
                        <button class="secondary-button" data-action="download" data-index="${index}">Download</button>
                        <button class="secondary-button" data-action="delete" data-index="${index}">Delete</button>
                    </div>
                </div>
            </div>
        `;
    });
    
    libraryContainer.innerHTML = html;
    
    // Add event listeners to buttons
    libraryContainer.querySelectorAll('.secondary-button').forEach(button => {
        button.addEventListener('click', (e) => {
            const action = button.getAttribute('data-action');
            const index = parseInt(button.getAttribute('data-index'));
            
            if (action === 'view') {
                viewArticle(contentLibrary.articles[index]);
            } else if (action === 'download') {
                downloadArticle(contentLibrary.articles[index]);
            } else if (action === 'delete') {
                deleteArticle(index);
            }
        });
    });
}

// Render social media library
function renderSocialLibrary() {
    const libraryContainer = document.getElementById('library-social');
    
    if (contentLibrary.social.length === 0) {
        libraryContainer.innerHTML = '<p class="empty-library-message">No saved social media posts yet. Generate and save some content!</p>';
        return;
    }
    
    let html = '';
    
    contentLibrary.social.forEach((post, index) => {
        html += `
            <div class="social-post-preview" data-id="${post.id}">
                <div class="social-post-header">
                    <span class="platform-icon">${getPlatformIcon(post.platform)}</span>
                    <span class="social-post-platform">${post.platform.charAt(0).toUpperCase() + post.platform.slice(1)}</span>
                </div>
                <div class="social-post-content">
                    ${post.content}
                    ${post.imageUrl ? `<img src="${post.imageUrl}" class="social-post-image" alt="Post image">` : ''}
                </div>
                <div class="social-post-meta">
                    <div>${formatDate(post.createdAt)}</div>
                    <div>
                        <button class="secondary-button" data-action="download" data-index="${index}">Download</button>
                        <button class="secondary-button" data-action="delete" data-index="${index}">Delete</button>
                    </div>
                </div>
            </div>
        `;
    });
    
    libraryContainer.innerHTML = html;
    
    // Add event listeners to buttons
    libraryContainer.querySelectorAll('.secondary-button').forEach(button => {
        button.addEventListener('click', (e) => {
            const action = button.getAttribute('data-action');
            const index = parseInt(button.getAttribute('data-index'));
            
            if (action === 'download') {
                downloadSocialPost(contentLibrary.social[index]);
            } else if (action === 'delete') {
                deleteSocialPost(index);
            }
        });
    });
}

// Generate stock photo
async function generateStockPhoto() {
    const promptElement = document.getElementById('photo-prompt');
    const styleElement = document.getElementById('photo-style');
    const tagsElement = document.getElementById('photo-tags');
    
    const prompt = promptElement.value.trim();
    const style = styleElement.value;
    const tags = tagsElement.value.trim();
    
    if (!prompt) {
        alert('Please enter a description for the stock photo.');
        return;
    }
    
    // Show loading state
    const resultContainer = document.getElementById('photo-result');
    resultContainer.innerHTML = '<p class="placeholder-text">Generating image...</p>';
    
    try {
        // Format the prompt with the selected style
        let enhancedPrompt = prompt;
        if (style === 'realistic') {
            enhancedPrompt += ', photorealistic, high resolution, professional photography';
        } else if (style === 'artistic') {
            enhancedPrompt += ', artistic style, creative composition, vibrant colors';
        } else if (style === 'minimal') {
            enhancedPrompt += ', minimalist style, clean, simple, elegant, uncluttered';
        } else if (style === 'corporate') {
            enhancedPrompt += ', corporate style, professional, business setting, clean lighting';
        }
        
        // Add stock photo specific instructions
        enhancedPrompt += ', stock photo, high quality, commercial use';
        
        // Generate the image using the AI inference ability
        const imageResult = await generateImage({
            prompt: enhancedPrompt
        });
        
        if (imageResult && imageResult.url) {
            // Display the generated image
            resultContainer.innerHTML = `<img src="${imageResult.url}" alt="${prompt}" style="max-width: 100%; max-height: 400px;">`;
            
            // Enable action buttons
            document.getElementById('save-photo').disabled = false;
            document.getElementById('download-photo').disabled = false;
            
            // Store the generated image data temporarily
            resultContainer.dataset.imageUrl = imageResult.url;
            resultContainer.dataset.prompt = prompt;
            resultContainer.dataset.tags = tags;
            
            // Update stats
            stats.totalGenerated++;
            updateStats();
        } else {
            resultContainer.innerHTML = '<p class="placeholder-text">Failed to generate image. Please try again.</p>';
        }
    } catch (error) {
        console.error('Error generating image:', error);
        resultContainer.innerHTML = '<p class="placeholder-text">An error occurred while generating the image.</p>';
    }
}

// Save generated photo to library
async function saveGeneratedPhoto() {
    const resultContainer = document.getElementById('photo-result');
    const imageUrl = resultContainer.dataset.imageUrl;
    const prompt = resultContainer.dataset.prompt;
    const tags = resultContainer.dataset.tags;
    
    if (!imageUrl) {
        alert('No image to save. Please generate an image first.');
        return;
    }
    
    // Create image object
    const image = {
        id: generateId(),
        url: imageUrl,
        prompt: prompt,
        tags: tags.split(',').map(tag => tag.trim()),
        createdAt: new Date().toISOString(),
        uploaded: false
    };
    
    // Add to library
    contentLibrary.images.push(image);
    
    // Save to database
    await imagesTable.add(image);
    
    // Update UI
    renderImageLibrary();
    
    // Show success message
    alert('Image saved to library!');
}

// Download generated photo
function downloadGeneratedPhoto() {
    const resultContainer = document.getElementById('photo-result');
    const imageUrl = resultContainer.dataset.imageUrl;
    const prompt = resultContainer.dataset.prompt;
    
    if (!imageUrl) {
        alert('No image to download. Please generate an image first.');
        return;
    }
    
    // Download the image
    downloadImage({
        url: imageUrl,
        prompt: prompt
    });
}

// Generate article content
async function generateArticleContent() {
    const topicElement = document.getElementById('article-topic');
    const keywordsElement = document.getElementById('article-keywords');
    const lengthElement = document.getElementById('article-length');
    
    const topic = topicElement.value.trim();
    const keywords = keywordsElement.value.trim();
    const length = lengthElement.value;
    
    if (!topic) {
        alert('Please enter a topic for the article.');
        return;
    }
    
    // Show loading state
    const resultContainer = document.getElementById('article-result');
    resultContainer.innerHTML = '<p class="placeholder-text">Generating article...</p>';
    
    try {
        // Determine word count based on selected length
        let wordCount = 500;
        if (length === 'medium') {
            wordCount = 1000;
        } else if (length === 'long') {
            wordCount = 1500;
        }
        
        // Prepare the prompt for the AI
        const keywordsArray = keywords ? keywords.split(',').map(k => k.trim()) : [];
        const prompt = `Write a high-quality, engaging article about ${topic} that is approximately ${wordCount} words long. 
        ${keywordsArray.length > 0 ? `Include the following keywords naturally throughout the article: ${keywordsArray.join(', ')}.` : ''}
        Structure the article with a compelling headline, introduction, several informative sections with subheadings, and a conclusion.
        The article should be informative, well-researched, and written in a professional tone that would be suitable for publication.
        Format the article in markdown.`;
        
        // Generate the article using the AI inference ability
        const articleResult = await generateText({
            prompt: prompt,
            temperature: 0.7,
            max_tokens: wordCount * 2 // Allocate enough tokens
        });
        
        if (articleResult && articleResult.text) {
            // Convert markdown to HTML for display
            const articleHtml = marked.parse(articleResult.text);
            
            // Display the generated article
            resultContainer.innerHTML = articleHtml;
            
            // Enable action buttons
            document.getElementById('save-article').disabled = false;
            document.getElementById('download-article').disabled = false;
            
            // Extract title from the article (assuming it starts with a # heading)
            let title = topic; // Default to topic if no title found
            const titleMatch = articleResult.text.match(/^#\s+(.+)$/m);
            if (titleMatch && titleMatch[1]) {
                title = titleMatch[1];
            }
            
            // Store the generated article data temporarily
            resultContainer.dataset.articleText = articleResult.text;
            resultContainer.dataset.articleTitle = title;
            resultContainer.dataset.articleKeywords = keywords;
            
            // Update stats
            stats.totalGenerated++;
            updateStats();
        } else {
            resultContainer.innerHTML = '<p class="placeholder-text">Failed to generate article. Please try again.</p>';
        }
    } catch (error) {
        console.error('Error generating article:', error);
        resultContainer.innerHTML = '<p class="placeholder-text">An error occurred while generating the article.</p>';
    }
}

// Save generated article to library
async function saveGeneratedArticle() {
    const resultContainer = document.getElementById('article-result');
    const articleText = resultContainer.dataset.articleText;
    const articleTitle = resultContainer.dataset.articleTitle;
    const articleKeywords = resultContainer.dataset.articleKeywords;
    
    if (!articleText) {
        alert('No article to save. Please generate an article first.');
        return;
    }
    
    // Create article object
    const article = {
        id: generateId(),
        title: articleTitle,
        content: articleText,
        keywords: articleKeywords ? articleKeywords.split(',').map(k => k.trim()) : [],
        createdAt: new Date().toISOString(),
        uploaded: false
    };
    
    // Add to library
    contentLibrary.articles.push(article);
    
    // Save to database
    await articlesTable.add(article);
    
    // Update UI
    renderArticleLibrary();
    
    // Show success message
    alert('Article saved to library!');
}

// Download generated article
function downloadGeneratedArticle() {
    const resultContainer = document.getElementById('article-result');
    const articleText = resultContainer.dataset.articleText;
    const articleTitle = resultContainer.dataset.articleTitle;
    
    if (!articleText) {
        alert('No article to download. Please generate an article first.');
        return;
    }
    
    // Download the article
    downloadArticle({
        title: articleTitle,
        content: articleText
    });
}

// Generate social media content
async function generateSocialContent() {
    const platformElement = document.getElementById('social-platform');
    const topicElement = document.getElementById('social-topic');
    const toneElement = document.getElementById('social-tone');
    const includeImageElement = document.getElementById('include-image');
    
    const platform = platformElement.value;
    const topic = topicElement.value.trim();
    const tone = toneElement.value;
    const includeImage = includeImageElement.checked;
    
    if (!topic) {
        alert('Please enter a topic for the social media post.');
        return;
    }
    
    // Show loading state
    const resultContainer = document.getElementById('social-result');
    resultContainer.innerHTML = '<p class="placeholder-text">Generating social media content...</p>';
    
    try {
        // Prepare the prompt for the AI
        const prompt = `Create a ${tone} social media post for ${platform} about ${topic}. 
        ${getPlatformInstructions(platform)}
        The post should be engaging, shareable, and designed to generate high engagement.`;
        
        // Generate the social post using the AI inference ability
        const socialResult = await generateText({
            prompt: prompt,
            temperature: 0.8,
            max_tokens: 500
        });
        
        let imageUrl = null;
        
        // Generate image if requested
        if (includeImage) {
            try {
                const imageResult = await generateImage({
                    prompt: `${topic}, ${tone} style, perfect for ${platform} social media post, high quality`
                });
                
                if (imageResult && imageResult.url) {
                    imageUrl = imageResult.url;
                }
            } catch (imageError) {
                console.error('Error generating image for social post:', imageError);
            }
        }
        
        if (socialResult && socialResult.text) {
            // Display the generated social post
            let html = `<div class="social-post-preview">
                <div class="social-post-header">
                    <span class="platform-icon">${getPlatformIcon(platform)}</span>
                    <span class="social-post-platform">${platform.charAt(0).toUpperCase() + platform.slice(1)}</span>
                </div>
                <div class="social-post-content">
                    ${socialResult.text.replace(/\n/g, '<br>')}
                    ${imageUrl ? `<img src="${imageUrl}" class="social-post-image" alt="Post image">` : ''}
                </div>
            </div>`;
            
            resultContainer.innerHTML = html;
            
            // Enable action buttons
            document.getElementById('save-social').disabled = false;
            document.getElementById('download-social').disabled = false;
            
            // Store the generated social post data temporarily
            resultContainer.dataset.socialText = socialResult.text;
            resultContainer.dataset.socialPlatform = platform;
            resultContainer.dataset.socialTone = tone;
            resultContainer.dataset.socialImageUrl = imageUrl || '';
            
            // Update stats
            stats.totalGenerated++;
            updateStats();
        } else {
            resultContainer.innerHTML = '<p class="placeholder-text">Failed to generate social media content. Please try again.</p>';
        }
    } catch (error) {
        console.error('Error generating social media content:', error);
        resultContainer.innerHTML = '<p class="placeholder-text">An error occurred while generating the social media content.</p>';
    }
}

// Save generated social media post to library
async function saveGeneratedSocial() {
    const resultContainer = document.getElementById('social-result');
    const socialText = resultContainer.dataset.socialText;
    const socialPlatform = resultContainer.dataset.socialPlatform;
    const socialTone = resultContainer.dataset.socialTone;
    const socialImageUrl = resultContainer.dataset.socialImageUrl;
    
    if (!socialText) {
        alert('No social media content to save. Please generate content first.');
        return;
    }
    
    // Create social post object
    const socialPost = {
        id: generateId(),
        platform: socialPlatform,
        content: socialText,
        tone: socialTone,
        imageUrl: socialImageUrl || null,
        createdAt: new Date().toISOString(),
        uploaded: false
    };
    
    // Add to library
    contentLibrary.social.push(socialPost);
    
    // Save to database
    await socialTable.add(socialPost);
    
    // Update UI
    renderSocialLibrary();
    
    // Show success message
    alert('Social media post saved to library!');
}

// Download generated social media post
function downloadGeneratedSocial() {
    const resultContainer = document.getElementById('social-result');
    const socialText = resultContainer.dataset.socialText;
    const socialPlatform = resultContainer.dataset.socialPlatform;
    
    if (!socialText) {
        alert('No social media content to download. Please generate content first.');
        return;
    }
    
    // Download the social post
    downloadSocialPost({
        platform: socialPlatform,
        content: socialText
    });
}

// View article in a modal or popup
function viewArticle(article) {
    // For simplicity, we'll just alert the content in this MVP
    // In a real app, you'd show this in a modal
    alert(`${article.title}\n\n${article.content}`);
}

// Download image
function downloadImage(image) {
    // Create a temporary link to download the image
    const link = document.createElement('a');
    link.href = image.url;
    link.download = `stock-photo-${truncateText(image.prompt, 20).replace(/\s+/g, '-').toLowerCase()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Increment upload count (as a proxy for downloads/usage)
    if (!image.uploaded) {
        stats.totalUploaded++;
        stats.estimatedRevenue += generateRandomRevenue(0.1, 2.0);
        updateStats();
        
        // Mark as uploaded in library
        const foundImage = contentLibrary.images.find(img => img.id === image.id);
        if (foundImage) {
            foundImage.uploaded = true;
            imagesTable.update(foundImage.id, foundImage);
        }
    }
}

// Download article
function downloadArticle(article) {
    // Create a temporary link to download the article as a markdown file
    const blob = new Blob([article.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${article.title.replace(/\s+/g, '-').toLowerCase()}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // Increment upload count (as a proxy for downloads/usage)
    if (!article.uploaded) {
        stats.totalUploaded++;
        stats.estimatedRevenue += generateRandomRevenue(1.0, 5.0);
        updateStats();
        
        // Mark as uploaded in library
        const foundArticle = contentLibrary.articles.find(a => a.id === article.id);
        if (foundArticle) {
            foundArticle.uploaded = true;
            articlesTable.update(foundArticle.id, foundArticle);
        }
    }
}

// Download social media post
function downloadSocialPost(post) {
    // Create a temporary link to download the social post as a text file
    const content = `Platform: ${post.platform}\n\n${post.content}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${post.platform}-post-${new Date().getTime()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // Increment upload count (as a proxy for downloads/usage)
    if (!post.uploaded) {
        stats.totalUploaded++;
        stats.estimatedRevenue += generateRandomRevenue(0.5, 3.0);
        updateStats();
        
        // Mark as uploaded in library
        const foundPost = contentLibrary.social.find(p => p.id === post.id);
        if (foundPost) {
            foundPost.uploaded = true;
            socialTable.update(foundPost.id, foundPost);
        }
    }
}

// Delete image from library
async function deleteImage(index) {
    if (confirm('Are you sure you want to delete this image?')) {
        const imageId = contentLibrary.images[index].id;
        contentLibrary.images.splice(index, 1);
        try {
            await imagesTable.delete(imageId);
            console.log(`Deleted image with ID: ${imageId}`);
        } catch (error) {
            console.error(`Error deleting image: ${error}`);
        }
        renderImageLibrary();
    }
}

// Delete article from library
async function deleteArticle(index) {
    if (confirm('Are you sure you want to delete this article?')) {
        const articleId = contentLibrary.articles[index].id;
        contentLibrary.articles.splice(index, 1);
        try {
            await articlesTable.delete(articleId);
            console.log(`Deleted article with ID: ${articleId}`);
        } catch (error) {
            console.error(`Error deleting article: ${error}`);
        }
        renderArticleLibrary();
    }
}

// Delete social post from library
async function deleteSocialPost(index) {
    if (confirm('Are you sure you want to delete this social media post?')) {
        const postId = contentLibrary.social[index].id;
        contentLibrary.social.splice(index, 1);
        try {
            await socialTable.delete(postId);
            console.log(`Deleted social post with ID: ${postId}`);
        } catch (error) {
            console.error(`Error deleting social post: ${error}`);
        }
        renderSocialLibrary();
    }
}

// Utility Functions

// Generate a random ID
function generateId() {
    return `id-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Truncate text to a specified length
function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
}

// Generate random revenue amount
function generateRandomRevenue(min, max) {
    return Math.random() * (max - min) + min;
}

// Get platform-specific icon
function getPlatformIcon(platform) {
    switch (platform) {
        case 'instagram':
            return '📸';
        case 'twitter':
            return '🐦';
        case 'linkedin':
            return '💼';
        case 'facebook':
            return '👍';
        default:
            return '📱';
    }
}

// Get platform-specific instructions
function getPlatformInstructions(platform) {
    switch (platform) {
        case 'instagram':
            return 'Include relevant hashtags. Keep it visual and engaging. Use emojis where appropriate.';
        case 'twitter':
            return 'Keep it concise and under 280 characters. Include relevant hashtags and a clear call to action.';
        case 'linkedin':
            return 'Use a professional tone. Include industry insights and focus on providing value to professionals.';
        case 'facebook':
            return 'Create an engaging post that encourages comments and sharing. Use conversational language.';
        default:
            return 'Create an engaging social media post that resonates with the audience.';
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);