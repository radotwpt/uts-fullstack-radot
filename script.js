// Constants and Configuration
const API_URL = 'http://localhost:3000/api/media';
const DOM = {
    tableBody: document.getElementById('mediaTableBody'),
    form: document.getElementById('mediaForm'),
    modal: new bootstrap.Modal(document.getElementById('mediaModal')),
    deleteModal: new bootstrap.Modal(document.getElementById('deleteModal')),
    idInput: document.getElementById('mediaId'),
    modalTitle: document.getElementById('mediaModalLabel'),
    saveButton: document.getElementById('saveButton'),
    deleteButton: document.getElementById('confirmDelete'),
    alertMessage: document.getElementById('alertMessage'),
    inputs: {
        judul: document.getElementById('judul'),
        tahunRilis: document.getElementById('tahunRilis'),
        genre: document.getElementById('genre')
    }
};

// API Service
const MediaAPI = {
    async fetchAll() {
        const response = await fetch(API_URL);
        if (!response.ok) throw new APIError('Gagal memuat data media', response);
        const data = await response.json();
        return data.success ? data.data : [];
    },

    async getById(id) {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new APIError('Gagal memuat detail media', response);
        const data = await response.json();
        return data.success ? data.data : null;
    },

    async create(mediaData) {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(mediaData)
        });
        if (!response.ok) throw new APIError('Gagal menambahkan media', response);
        return response.json();
    },

    async update(id, mediaData) {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(mediaData)
        });
        if (!response.ok) throw new APIError('Gagal memperbarui media', response);
        return response.json();
    },

    async delete(id) {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new APIError('Gagal menghapus media', response);
        return response.json();
    }
};

// UI Controller
const UIController = {
    renderTable(mediaList) {
        DOM.tableBody.innerHTML = '';
        if (!mediaList.length) {
            this.showEmptyState();
            return;
        }

        mediaList.forEach(media => {
            const row = DOM.tableBody.insertRow();
            row.innerHTML = `
                <td>${media.id_media}</td>
                <td>${this.escapeHtml(media.judul)}</td>
                <td>${media.tahun_rilis}</td>
                <td>${this.escapeHtml(media.genre)}</td>
                <td>
                    <button class="btn btn-sm btn-info me-2" onclick="UIController.prepareEdit(${media.id_media})">
                        <i class="bi bi-pencil"></i> Edit
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="UIController.confirmDelete(${media.id_media}, '${this.escapeHtml(media.judul)}')">
                        <i class="bi bi-trash"></i> Hapus
                    </button>
                </td>
            `;
        });
    },

    showEmptyState() {
        DOM.tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-4">
                    <i class="bi bi-inbox display-4 d-block mb-2"></i>
                    Belum ada data media.
                </td>
            </tr>
        `;
    },

    showLoadingState() {
        DOM.tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-4">
                    <div class="spinner-border text-primary" role="status">
                        <span class="visually-hidden">Loading...</span>
                    </div>
                    <p class="mt-2">Memuat data...</p>
                </td>
            </tr>
        `;
    },

    async prepareCreate() {
        DOM.form.reset();
        DOM.modalTitle.textContent = 'Tambah Media Baru';
        DOM.saveButton.textContent = 'Tambah';
        DOM.idInput.value = '';
        DOM.modal.show();
    },

    async prepareEdit(id) {
        try {
            this.toggleLoadingOverlay(true);
            const media = await MediaAPI.getById(id);
            if (!media) throw new Error('Media tidak ditemukan');

            DOM.form.reset();
            DOM.modalTitle.textContent = 'Edit Media';
            DOM.saveButton.textContent = 'Perbarui';
            DOM.idInput.value = media.id_media;
            DOM.inputs.judul.value = media.judul;
            DOM.inputs.tahunRilis.value = media.tahun_rilis;
            DOM.inputs.genre.value = media.genre;
            DOM.modal.show();
        } catch (error) {
            this.showAlert(error.message, 'danger');
        } finally {
            this.toggleLoadingOverlay(false);
        }
    },

    async confirmDelete(id, judul) {
        const modalBody = document.querySelector('#deleteModal .modal-body');
        modalBody.innerHTML = `Yakin ingin menghapus media: <strong>"${this.escapeHtml(judul)}"</strong>?`;
        
        DOM.deleteButton.onclick = async () => {
            try {
                DOM.deleteButton.disabled = true;
                DOM.deleteButton.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Menghapus...';
                
                await MediaAPI.delete(id);
                DOM.deleteModal.hide();
                this.showAlert('Media berhasil dihapus', 'warning');
                await this.refreshTable();
            } catch (error) {
                this.showAlert(error.message, 'danger');
            } finally {
                DOM.deleteButton.disabled = false;
                DOM.deleteButton.innerHTML = '<i class="bi bi-trash"></i> Hapus';
            }
        };
        
        DOM.deleteModal.show();
    },

    showAlert(message, type = 'info') {
        DOM.alertMessage.textContent = message;
        DOM.alertMessage.className = `alert alert-${type} mt-3`;
        DOM.alertMessage.classList.remove('d-none');
        
        setTimeout(() => {
            DOM.alertMessage.classList.add('d-none');
        }, 3000);
    },

    toggleLoadingOverlay(show) {
        const overlay = document.querySelector('.loading-overlay');
        if (show) {
            overlay.style.display = 'flex';
        } else {
            overlay.style.display = 'none';
        }
    },

    showLoading() {
        DOM.saveButton.disabled = true;
        DOM.saveButton.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Menyimpan...';
    },

    hideLoading() {
        DOM.saveButton.disabled = false;
        DOM.saveButton.textContent = DOM.idInput.value ? 'Perbarui' : 'Tambah';
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    async refreshTable() {
        this.showLoadingState();
        try {
            const mediaList = await MediaAPI.fetchAll();
            this.renderTable(mediaList);
        } catch (error) {
            this.showAlert(error.message, 'danger');
            this.showEmptyState();
        }
    }
};

// Form Handler
DOM.form.addEventListener('submit', async (e) => {
    e.preventDefault();
    UIController.showLoading();

    const mediaData = {
        judul: DOM.inputs.judul.value,
        tahun_rilis: parseInt(DOM.inputs.tahunRilis.value),
        genre: DOM.inputs.genre.value
    };

    try {
        const id = DOM.idInput.value;
        if (id) {
            await MediaAPI.update(id, mediaData);
            UIController.showAlert('Media berhasil diperbarui', 'success');
        } else {
            await MediaAPI.create(mediaData);
            UIController.showAlert('Media baru berhasil ditambahkan', 'success');
        }
        
        DOM.modal.hide();
        await UIController.refreshTable();
    } catch (error) {
        UIController.showAlert(error.message, 'danger');
    } finally {
        UIController.hideLoading();
    }
});

// Custom Error Class
class APIError extends Error {
    constructor(message, response) {
        super(message);
        this.name = 'APIError';
        this.response = response;
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => UIController.refreshTable());