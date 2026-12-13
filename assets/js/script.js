document.addEventListener('DOMContentLoaded', () => {
    const menu = document.getElementById('mobileMenu');
    const menuToggleBtn = document.querySelector('[data-menu-toggle]');

    if (menuToggleBtn && menu) {
        menuToggleBtn.addEventListener('click', () => {
            menu.classList.toggle('hidden');
        });
    }

    document.querySelectorAll('[data-menu-close]').forEach((link) => {
        link.addEventListener('click', () => {
            if (menu && !menu.classList.contains('hidden')) {
                menu.classList.add('hidden');
            }
        });
    });

    // FAQ accordion (gaya Bootstrap: animasi halus, satu item terbuka sekaligus)
    const faqItems = document.querySelectorAll('[data-faq-item]');

    const setFaqState = (item, open) => {
        const button = item.querySelector('[data-faq-toggle]');
        const content = item.querySelector('[id^="faqContent-"]');
        const icon = button ? button.querySelector('svg, i') : null;
        if (!button || !content) {
            return;
        }
        item.setAttribute('data-open', open ? 'true' : 'false');
        button.setAttribute('aria-expanded', open ? 'true' : 'false');
        content.classList.toggle('grid-rows-[1fr]', open);
        content.classList.toggle('grid-rows-[0fr]', !open);
        if (icon) {
            icon.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
        }
    };

    faqItems.forEach((item) => {
        const button = item.querySelector('[data-faq-toggle]');
        if (!button) {
            return;
        }
        button.addEventListener('click', () => {
            const willOpen = item.getAttribute('data-open') !== 'true';
            faqItems.forEach((other) => setFaqState(other, other === item ? willOpen : false));
        });
    });

    // Modal FAQ & Form Pemesanan
    const waNumber = '6281234567890';
    const faqModal = document.getElementById('faqModal');
    const faqOrderForm = document.getElementById('faqOrderForm');
    const modalOpenButtons = document.querySelectorAll('[data-modal-open="faqModal"]');
    const modalCloseButtons = document.querySelectorAll('[data-modal-close]');

    const setRadioValue = (form, fieldName, value) => {
        if (!form || !value) {
            return;
        }
        const targetRadio = form.querySelector(`input[name="${fieldName}"][value="${value}"]`);
        if (targetRadio) {
            targetRadio.checked = true;
        }
    };

    // Isi form berbeda per keperluan
    const purposeConfig = {
        'Tanya Harga & Ongkir': { key: 'tanya', title: 'Tanya Harga & Ongkir', nameLabel: 'Nama Anda' },
        'Pesan Kerupuk': { key: 'pesan', title: 'Detail Pemesanan WhatsApp', nameLabel: 'Nama Pemesan' },
        'Grosir / Warung': { key: 'grosir', title: 'Pasokan Grosir / Warung', nameLabel: 'Nama Kontak / Pemilik' }
    };

    const applyPurpose = () => {
        if (!faqOrderForm) {
            return;
        }
        const checked = faqOrderForm.querySelector('input[name="keperluan"]:checked');
        const config = purposeConfig[checked ? checked.value : 'Pesan Kerupuk'] || purposeConfig['Pesan Kerupuk'];

        faqOrderForm.querySelectorAll('[data-show-for]').forEach((section) => {
            const show = section.getAttribute('data-show-for') === config.key;
            section.classList.toggle('grid-rows-[1fr]', show);
            section.classList.toggle('grid-rows-[0fr]', !show);
            section.classList.toggle('opacity-100', show);
            section.classList.toggle('opacity-0', !show);
            section.classList.toggle('!-mt-4', !show);
            section.toggleAttribute('inert', !show);
            section.setAttribute('aria-hidden', show ? 'false' : 'true');
            // field yang disembunyikan di-disable supaya tidak ikut validasi & tidak terkirim
            section.querySelectorAll('input, select, textarea').forEach((field) => {
                field.disabled = !show;
            });
        });

        const titleEl = document.getElementById('faqModalTitle');
        if (titleEl) {
            titleEl.textContent = config.title;
        }
        const nameLabel = document.getElementById('modalNamaLabel');
        if (nameLabel) {
            nameLabel.textContent = config.nameLabel;
        }
    };

    if (faqOrderForm) {
        faqOrderForm.querySelectorAll('input[name="keperluan"]').forEach((radio) => {
            radio.addEventListener('change', applyPurpose);
        });
        applyPurpose();
    }

    const openModal = (triggerButton) => {
        if (!faqModal) {
            return;
        }
        if (triggerButton && faqOrderForm) {
            setRadioValue(faqOrderForm, 'keperluan', triggerButton.getAttribute('data-preset-keperluan'));
            setRadioValue(faqOrderForm, 'ukuran', triggerButton.getAttribute('data-preset-ukuran'));
            applyPurpose();
        }

        faqModal.classList.remove('hidden');
        faqModal.classList.add('flex');
        document.body.classList.add('overflow-hidden');

        const firstInput = faqModal.querySelector('input[name="nama"]');
        if (firstInput) {
            firstInput.focus();
        }
    };

    const closeModal = () => {
        if (!faqModal) {
            return;
        }
        faqModal.classList.add('hidden');
        faqModal.classList.remove('flex');
        document.body.classList.remove('overflow-hidden');
    };

    modalOpenButtons.forEach((btn) => {
        btn.addEventListener('click', () => openModal(btn));
    });

    modalCloseButtons.forEach((btn) => {
        btn.addEventListener('click', closeModal);
    });

    if (faqModal) {
        faqModal.addEventListener('click', (event) => {
            if (event.target === faqModal) {
                closeModal();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !faqModal.classList.contains('hidden')) {
                closeModal();
            }
        });
    }

    // Kirim form pemesanan langsung ke WhatsApp
    const buildWhatsAppMessage = (formData) => {
        const keperluan = (formData.get('keperluan') || 'Pesan Kerupuk').toString().trim();
        const nama = (formData.get('nama') || '').toString().trim();
        const ukuran = (formData.get('ukuran') || 'Besar').toString().trim();
        const kondisi = (formData.get('kondisi') || 'Matang').toString().trim();
        const qty = (formData.get('jumlah') || '').toString().trim();
        const satuan = (formData.get('satuan') || 'Bal').toString().trim();
        const jumlah = `${qty} ${satuan}`;
        const alamat = (formData.get('alamat') || '').toString().trim();
        const catatan = (formData.get('catatan') || '').toString().trim();

        const introByPurpose = {
            'Tanya Harga & Ongkir': 'Halo Admin Kerupuk Eka Sari, saya ingin tanya harga & ongkos kirim:',
            'Grosir / Warung': 'Halo Admin Kerupuk Eka Sari, saya tertarik pasokan grosir / kemitraan warung:',
            'Pesan Kerupuk': 'Halo Admin Kerupuk Eka Sari, saya ingin pesan kerupuk:'
        };

        const usaha = (formData.get('usaha') || '').toString().trim();
        const jenisUsaha = (formData.get('jenis_usaha') || '').toString().trim();
        const kebutuhan = (formData.get('kebutuhan') || '').toString().trim();
        const periode = (formData.get('periode') || '').toString().trim().toLowerCase();

        const intro = introByPurpose[keperluan] || introByPurpose['Pesan Kerupuk'];
        let lines;

        if (keperluan === 'Tanya Harga & Ongkir') {
            lines = [intro, '', `Nama: ${nama}`, `Kota / Alamat: ${alamat}`];
        } else if (keperluan === 'Grosir / Warung') {
            lines = [
                intro,
                '',
                `Nama: ${nama}`,
                `Nama Usaha: ${usaha}`,
                `Jenis Usaha: ${jenisUsaha}`,
                `Estimasi Kebutuhan: ${kebutuhan} Bal ${periode}`,
                `Kota / Alamat: ${alamat}`
            ];
        } else {
            lines = [
                intro,
                '',
                `Nama: ${nama}`,
                `Ukuran: ${ukuran}`,
                `Kondisi: ${kondisi}`,
                `Jumlah: ${jumlah}`,
                `Alamat Pengiriman: ${alamat}`
            ];
        }

        if (catatan) {
            lines.push(`Catatan: ${catatan}`);
        }

        return lines.join('\n');
    };

    document.querySelectorAll('[data-order-form]').forEach((form) => {
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const message = buildWhatsAppMessage(new FormData(form));
            const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
            window.open(waUrl, '_blank', 'noopener,noreferrer');

            if (faqModal && form.closest('#faqModal')) {
                closeModal();
            }
        });
    });

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
    }
});
