/**
 * ═══════════════════════════════════════════════════════════════════════
 * CUSTOM UI NOTIFICATION SYSTEM
 * ═══════════════════════════════════════════════════════════════════════
 * 
 * Senior-level UI component library that replaces all native browser dialogs
 * (alert, confirm, prompt) with custom-styled modals matching the design system.
 * 
 * Features:
 * - Custom alert modal
 * - Custom confirm dialog
 * - Custom prompt input
 * - Toast notifications (success, error, warning, info)
 * - Notification dropdown
 * - Message center dropdown
 * - Bookmark dropdown
 * 
 * @author Senior Frontend Architect
 * @version 2.0.0
 */

const UI = {
    // Configuration
    config: {
        toastDuration: 3000,
        animationDuration: 300,
        maxToasts: 5,
        zIndexBase: 10000
    },

    // State
    state: {
        activeModals: [],
        activeToasts: [],
        activeDropdowns: []
    },

    /**
     * ═══════════════════════════════════════════════════════════════════
     * CUSTOM ALERT MODAL
     * ═══════════════════════════════════════════════════════════════════
     * Replaces native alert() with custom styled modal
     * 
     * @param {string} title - Modal title
     * @param {string} message - Alert message
     * @param {object} options - Optional configuration
     */
    alert(title, message, options = {}) {
        const defaults = {
            icon: 'ⓘ',
            iconColor: '#3b82f6',
            confirmText: 'OK',
            onClose: null
        };

        const config = { ...defaults, ...options };

        // Create modal HTML
        const modalId = `alert-${Date.now()}`;
        const modalHTML = `
            <div class="ui-modal-overlay" id="${modalId}" data-modal-type="alert">
                <div class="ui-modal-container" role="dialog" aria-labelledby="${modalId}-title" aria-modal="true">
                    <div class="ui-modal-header">
                        <div class="ui-modal-icon" style="color: ${config.iconColor};">${config.icon}</div>
                        <h3 class="ui-modal-title" id="${modalId}-title">${this.escapeHtml(title)}</h3>
                        <button class="ui-modal-close" onclick="UI.closeModal('${modalId}')" aria-label="Close">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    </div>
                    <div class="ui-modal-body">
                        <p class="ui-modal-message">${this.escapeHtml(message)}</p>
                    </div>
                    <div class="ui-modal-footer">
                        <button class="ui-btn ui-btn-primary" onclick="UI.closeModal('${modalId}')">${config.confirmText}</button>
                    </div>
                </div>
            </div>
        `;

        // Append to body
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Track modal
        this.state.activeModals.push(modalId);

        // Add event listeners
        this.setupModalListeners(modalId, config.onClose);

        // Animate in
        requestAnimationFrame(() => {
            const modal = document.getElementById(modalId);
            if (modal) modal.classList.add('active');
        });
    },

    /**
     * ═══════════════════════════════════════════════════════════════════
     * CUSTOM CONFIRM DIALOG
     * ═══════════════════════════════════════════════════════════════════
     * Replaces native confirm() with custom styled modal
     * 
     * @param {string} title - Dialog title
     * @param {string} message - Confirmation message
     * @param {function} onConfirm - Callback when confirmed
     * @param {function} onCancel - Callback when cancelled (optional)
     * @param {object} options - Optional configuration
     */
    confirm(title, message, onConfirm, onCancel = null, options = {}) {
        const defaults = {
            icon: '⚠️',
            iconColor: '#f59e0b',
            confirmText: 'Confirm',
            cancelText: 'Cancel',
            confirmStyle: 'primary', // 'primary' or 'danger'
        };

        const config = { ...defaults, ...options };

        // Create modal HTML
        const modalId = `confirm-${Date.now()}`;
        const confirmBtnClass = config.confirmStyle === 'danger' ? 'ui-btn-danger' : 'ui-btn-primary';

        const modalHTML = `
            <div class="ui-modal-overlay" id="${modalId}" data-modal-type="confirm">
                <div class="ui-modal-container" role="dialog" aria-labelledby="${modalId}-title" aria-modal="true">
                    <div class="ui-modal-header">
                        <div class="ui-modal-icon" style="color: ${config.iconColor};">${config.icon}</div>
                        <h3 class="ui-modal-title" id="${modalId}-title">${this.escapeHtml(title)}</h3>
                        <button class="ui-modal-close" onclick="UI.handleConfirmCancel('${modalId}')" aria-label="Close">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    </div>
                    <div class="ui-modal-body">
                        <p class="ui-modal-message">${this.escapeHtml(message)}</p>
                    </div>
                    <div class="ui-modal-footer">
                        <button class="ui-btn ui-btn-secondary" onclick="UI.handleConfirmCancel('${modalId}')">${config.cancelText}</button>
                        <button class="ui-btn ${confirmBtnClass}" onclick="UI.handleConfirmConfirm('${modalId}')">${config.confirmText}</button>
                    </div>
                </div>
            </div>
        `;

        // Append to body
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Store callbacks
        this.state.activeModals.push({
            id: modalId,
            onConfirm,
            onCancel
        });

        // Animate in
        requestAnimationFrame(() => {
            const modal = document.getElementById(modalId);
            if (modal) modal.classList.add('active');
        });
    },

    /**
     * ═══════════════════════════════════════════════════════════════════
     * CUSTOM PROMPT INPUT
     * ═══════════════════════════════════════════════════════════════════
     * Replaces native prompt() with custom styled modal
     * 
     * @param {string} title - Prompt title
     * @param {string} message - Prompt message
     * @param {string} defaultValue - Default input value
     * @param {function} onSubmit - Callback with input value
     * @param {function} onCancel - Callback when cancelled (optional)
     * @param {object} options - Optional configuration
     */
    prompt(title, message, defaultValue = '', onSubmit, onCancel = null, options = {}) {
        const defaults = {
            icon: '✏️',
            iconColor: '#3b82f6',
            submitText: 'Submit',
            cancelText: 'Cancel',
            placeholder: 'Enter value...',
            inputType: 'text'
        };

        const config = { ...defaults, ...options };

        // Create modal HTML
        const modalId = `prompt-${Date.now()}`;

        const modalHTML = `
            <div class="ui-modal-overlay" id="${modalId}" data-modal-type="prompt">
                <div class="ui-modal-container" role="dialog" aria-labelledby="${modalId}-title" aria-modal="true">
                    <div class="ui-modal-header">
                        <div class="ui-modal-icon" style="color: ${config.iconColor};">${config.icon}</div>
                        <h3 class="ui-modal-title" id="${modalId}-title">${this.escapeHtml(title)}</h3>
                        <button class="ui-modal-close" onclick="UI.handlePromptCancel('${modalId}')" aria-label="Close">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    </div>
                    <div class="ui-modal-body">
                        <p class="ui-modal-message">${this.escapeHtml(message)}</p>
                        <input 
                            type="${config.inputType}" 
                            class="ui-modal-input" 
                            id="${modalId}-input"
                            placeholder="${config.placeholder}"
                            value="${this.escapeHtml(defaultValue)}"
                            autofocus
                        />
                    </div>
                    <div class="ui-modal-footer">
                        <button class="ui-btn ui-btn-secondary" onclick="UI.handlePromptCancel('${modalId}')">${config.cancelText}</button>
                        <button class="ui-btn ui-btn-primary" onclick="UI.handlePromptSubmit('${modalId}')">${config.submitText}</button>
                    </div>
                </div>
            </div>
        `;

        // Append to body
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Store callbacks
        this.state.activeModals.push({
            id: modalId,
            onSubmit,
            onCancel
        });

        // Add enter key listener
        const input = document.getElementById(`${modalId}-input`);
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handlePromptSubmit(modalId);
                }
            });
        }

        // Animate in
        requestAnimationFrame(() => {
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.classList.add('active');
                input?.focus();
            }
        });
    },

    /**
     * ═══════════════════════════════════════════════════════════════════
     * TOAST NOTIFICATIONS
     * ═══════════════════════════════════════════════════════════════════
     * Show temporary notification toast
     * 
     * @param {string} message - Toast message
     * @param {string} type - Toast type: 'success', 'error', 'warning', 'info'
     * @param {number} duration - Duration in ms (default: 3000)
     */
    toast(message, type = 'info', duration = null) {
        // Ensure toast container exists
        if (!document.getElementById('ui-toast-container')) {
            const container = document.createElement('div');
            container.id = 'ui-toast-container';
            container.className = 'ui-toast-container';
            document.body.appendChild(container);
        }

        const toastDuration = duration || this.config.toastDuration;
        const toastId = `toast-${Date.now()}`;

        // Icon and color based on type
        const typeConfig = {
            success: { icon: '✓', color: '#10b981' },
            error: { icon: '✕', color: '#ef4444' },
            warning: { icon: '⚠', color: '#f59e0b' },
            info: { icon: 'ⓘ', color: '#3b82f6' }
        };

        const config = typeConfig[type] || typeConfig.info;

        // Create toast HTML
        const toastHTML = `
            <div class="ui-toast ui-toast-${type}" id="${toastId}" role="alert">
                <div class="ui-toast-icon" style="color: ${config.color};">${config.icon}</div>
                <div class="ui-toast-message">${this.escapeHtml(message)}</div>
                <button class="ui-toast-close" onclick="UI.closeToast('${toastId}')" aria-label="Close">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
        `;

        // Append to container
        const container = document.getElementById('ui-toast-container');
        container.insertAdjacentHTML('beforeend', toastHTML);

        // Track toast
        this.state.activeToasts.push(toastId);

        // Limit number of toasts
        if (this.state.activeToasts.length > this.config.maxToasts) {
            const oldestToast = this.state.activeToasts[0];
            this.closeToast(oldestToast);
        }

        // Animate in
        requestAnimationFrame(() => {
            const toast = document.getElementById(toastId);
            if (toast) toast.classList.add('active');
        });

        // Auto-dismiss
        setTimeout(() => {
            this.closeToast(toastId);
        }, toastDuration);
    },

    /**
     * ═══════════════════════════════════════════════════════════════════
     * MODAL HANDLERS
     * ═══════════════════════════════════════════════════════════════════
     */

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;

        // Animate out
        modal.classList.remove('active');

        // Remove after animation
        setTimeout(() => {
            modal.remove();
            this.state.activeModals = this.state.activeModals.filter(m =>
                typeof m === 'string' ? m !== modalId : m.id !== modalId
            );
        }, this.config.animationDuration);
    },

    handleConfirmConfirm(modalId) {
        const modalData = this.state.activeModals.find(m => m.id === modalId);
        if (modalData && modalData.onConfirm) {
            modalData.onConfirm();
        }
        this.closeModal(modalId);
    },

    handleConfirmCancel(modalId) {
        const modalData = this.state.activeModals.find(m => m.id === modalId);
        if (modalData && modalData.onCancel) {
            modalData.onCancel();
        }
        this.closeModal(modalId);
    },

    handlePromptSubmit(modalId) {
        const input = document.getElementById(`${modalId}-input`);
        const value = input ? input.value : '';

        const modalData = this.state.activeModals.find(m => m.id === modalId);
        if (modalData && modalData.onSubmit) {
            modalData.onSubmit(value);
        }
        this.closeModal(modalId);
    },

    handlePromptCancel(modalId) {
        const modalData = this.state.activeModals.find(m => m.id === modalId);
        if (modalData && modalData.onCancel) {
            modalData.onCancel();
        }
        this.closeModal(modalId);
    },

    closeToast(toastId) {
        const toast = document.getElementById(toastId);
        if (!toast) return;

        // Animate out
        toast.classList.remove('active');
        toast.classList.add('removing');

        // Remove after animation
        setTimeout(() => {
            toast.remove();
            this.state.activeToasts = this.state.activeToasts.filter(id => id !== toastId);
        }, this.config.animationDuration);
    },

    /**
     * ═══════════════════════════════════════════════════════════════════
     * DROPDOWN SYSTEM
     * ═══════════════════════════════════════════════════════════════════
     */

    toggleDropdown(dropdownId) {
        const dropdown = document.getElementById(dropdownId);
        if (!dropdown) return;

        const isActive = dropdown.classList.contains('active');

        // Close all other dropdowns
        this.closeAllDropdowns();

        // Toggle this dropdown
        if (!isActive) {
            dropdown.classList.add('active');
            this.state.activeDropdowns.push(dropdownId);

            // Add click outside listener
            setTimeout(() => {
                document.addEventListener('click', this.handleClickOutside.bind(this));
            }, 0);
        }
    },

    closeAllDropdowns() {
        this.state.activeDropdowns.forEach(id => {
            const dropdown = document.getElementById(id);
            if (dropdown) dropdown.classList.remove('active');
        });
        this.state.activeDropdowns = [];
        document.removeEventListener('click', this.handleClickOutside.bind(this));
    },

    handleClickOutside(event) {
        const isDropdownClick = event.target.closest('.ui-dropdown') ||
            event.target.closest('.icon-btn');

        if (!isDropdownClick) {
            this.closeAllDropdowns();
        }
    },

    /**
     * ═══════════════════════════════════════════════════════════════════
     * UTILITY FUNCTIONS
     * ═══════════════════════════════════════════════════════════════════
     */

    setupModalListeners(modalId, onClose) {
        const modal = document.getElementById(modalId);
        if (!modal) return;

        // Close on backdrop click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                if (onClose) onClose();
                this.closeModal(modalId);
            }
        });

        // Close on Escape key
        const escapeHandler = (e) => {
            if (e.key === 'Escape') {
                if (onClose) onClose();
                this.closeModal(modalId);
                document.removeEventListener('keydown', escapeHandler);
            }
        };
        document.addEventListener('keydown', escapeHandler);
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UI;
}

// Make globally available
window.UI = UI;

console.log('[UI System] Custom notification system loaded successfully');
