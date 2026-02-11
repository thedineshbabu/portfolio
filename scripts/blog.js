/**
 * blog.js — Blog post loader and renderer
 * 
 * Fetches blog post data from a local JSON file and renders
 * terminal-styled blog cards into the #blogGrid container.
 * Falls back gracefully if the fetch fails.
 * 
 * @module blog
 */

(function () {
  'use strict';

  /** @type {string} Path to the blog posts JSON data file */
  const BLOG_DATA_URL = 'assets/data/blog-posts.json';

  /** @type {HTMLElement} The grid container for blog cards */
  const blogGrid = document.getElementById('blogGrid');

  /** @type {HTMLElement} The loading indicator text */
  const blogLoading = document.getElementById('blogLoading');

  // Bail out if the grid element doesn't exist
  if (!blogGrid) return;

  /**
   * Formats an ISO date string into a human-readable format.
   * @param {string} dateStr - ISO date string (e.g. '2026-01-15')
   * @returns {string} Formatted date (e.g. 'Jan 15, 2026')
   */
  function formatDate(dateStr) {
    var date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  /**
   * Creates the HTML for a single blog card.
   * Uses terminal window styling: header with dots + body with content.
   * @param {Object} post - The blog post data object
   * @returns {string} HTML string for the blog card
   */
  function createBlogCardHTML(post) {
    // Build tag badges
    var tagsHTML = post.tags
      .map(function (tag) {
        return '<span class="blog-card__tag">' + tag + '</span>';
      })
      .join('');

    return (
      '<a href="' + post.url + '" class="blog-card reveal" target="_blank" rel="noopener noreferrer">' +
        '<div class="blog-card__header">' +
          '<span class="terminal__dot terminal__dot--red"></span>' +
          '<span class="terminal__dot terminal__dot--yellow"></span>' +
          '<span class="terminal__dot terminal__dot--green"></span>' +
          '<span class="terminal__title">post_' + post.id + '.md</span>' +
        '</div>' +
        '<div class="blog-card__body">' +
          '<h3 class="blog-card__title">' + post.title + '</h3>' +
          '<div class="blog-card__meta">' +
            '<span>' + formatDate(post.date) + '</span>' +
            '<span>' + post.readTime + '</span>' +
          '</div>' +
          '<p class="blog-card__excerpt">' + post.excerpt + '</p>' +
          '<div class="blog-card__tags">' + tagsHTML + '</div>' +
        '</div>' +
      '</a>'
    );
  }

  /**
   * Fetches blog posts from JSON and renders them into the grid.
   * Removes the loading indicator and injects blog cards.
   */
  function loadBlogPosts() {
    fetch(BLOG_DATA_URL)
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Failed to load blog posts: ' + response.status);
        }
        return response.json();
      })
      .then(function (posts) {
        // Remove loading indicator
        if (blogLoading) blogLoading.remove();

        // Sort by date, newest first
        posts.sort(function (a, b) {
          return new Date(b.date) - new Date(a.date);
        });

        // Render each blog card
        var cardsHTML = posts
          .map(function (post) {
            return createBlogCardHTML(post);
          })
          .join('');

        blogGrid.innerHTML = cardsHTML;

        // Re-observe newly added cards for scroll animations
        // (app.js will handle this if it runs after blog.js)
        if (window.observeRevealElements) {
          window.observeRevealElements();
        }
      })
      .catch(function (error) {
        console.warn('Blog loading error:', error.message);
        // Show a user-friendly error in the terminal style
        if (blogLoading) {
          blogLoading.textContent = '$ error: could not load blog posts. Check console for details.';
          blogLoading.classList.add('terminal__highlight');
          blogLoading.style.color = 'var(--accent-red)';
        }
      });
  }

  // --- Initialize: load posts when DOM is ready ---
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadBlogPosts);
  } else {
    loadBlogPosts();
  }
})();

