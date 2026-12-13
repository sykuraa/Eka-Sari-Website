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

    const openModal = (triggerButton) => {
        if (!faqModal) {
            return;
        }
        if (triggerButton && faqOrderForm) {
            setRadioValue(faqOrderForm, 'keperluan', triggerButton.getAttribute('data-preset-keperluan'));
            setRadioValue(faqOrderForm, 'ukuran', triggerButton.getAttribute('data-preset-ukuran'));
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

        const lines = [
            introByPurpose[keperluan] || introByPurpose['Pesan Kerupuk'],
            '',
            `Nama: ${nama}`,
            `Ukuran: ${ukuran}`,
            `Kondisi: ${kondisi}`,
            `Jumlah: ${jumlah}`,
            `Alamat Pengiriman: ${alamat}`
        ];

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
