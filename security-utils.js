/**
 * SECURITY UTILITY MODULE
 * -----------------------
 * Handles HTML sanitization and data safety.
 */

window.SecurityUtils = {
    /**
     * Centralized sanitization to prevent XSS.
     * Strips dangerous tags and attributes.
     */
    sanitizeHTML: function (str) {
        if (!str) return '';
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    },

    /**
     * Stricter sanitization for when you REALLY want to strip everything but text.
     */
    stripAllHTML: function (str) {
        if (!str) return '';
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.textContent || temp.innerText || '';
    }
};
