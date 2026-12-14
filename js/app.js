/**
 * 3D 奶蛙圣诞树主交互控制器
 */
(function (global) {
  const FrogTree = (global.FrogTree = global.FrogTree || {});

  const INSPIRE_MESSAGES = [
    '把今晚最暖的一束星光折进信封挂在树上，祝点开这封信的你岁岁常欢愉，万事皆胜意 ✨',
    'Merry Christmas！愿你的冬天有热可可、好消息和软糯糯的奶蛙陪伴，每天都闪闪发光 🎄',
    '雪花落满树梢的时候，所有的遗憾都会在年底画上句号，明年一定超多惊喜在等你 ❄️',
    '叮咚！你收到了一份来自奶蛙圣诞树的冬日好运投递：平安喜乐，钱包鼓鼓，好运连连 🎁',
    '无论今年走得多快或多慢，辛苦啦！在这个温暖的圣诞夜抱抱自己，新的一年万事顺遂 🌟'
  ];

  function formatDateTime(ts) {
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getMonth() + 1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clampScreenPos(pos, padX, padY) {
    const x = Math.min(window.innerWidth - padX, Math.max(padX, pos.x));
    const y = Math.min(window.innerHeight - 90, Math.max(padY, pos.y));
    return { x, y };
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const canvasContainer = document.getElementById('canvasContainer');
    const frogCountBadge = document.getElementById('frogCountBadge');
    const wishCountBadge = document.getElementById('wishCountBadge');

    // 3D 空间投影浮层
    const frogSpeechBubble = document.getElementById('frogSpeechBubble');
    const hoverEnvelopeCard = document.getElementById('hoverEnvelopeCard');
    const hoverEnvPhotoWrap = document.getElementById('hoverEnvPhotoWrap');
    const hoverEnvPhotoImg = document.getElementById('hoverEnvPhotoImg');
    const hoverEnvAuthor = document.getElementById('hoverEnvAuthor');
    const hoverEnvSnippet = document.getElementById('hoverEnvSnippet');

    // 顶部与外围控制栏
    const brandOrbEl = document.querySelector('.brand-orb');
    const brandTitleEl = document.querySelector('.brand-title');
    const btnAutoRotate = document.getElementById('btnAutoRotate');
    const btnShare = document.getElementById('btnShare');
    const btnWishList = document.getElementById('btnWishList');

    // 树主管理弹窗与入口
    const adminModal = document.getElementById('adminModal');
    const adminForm = document.getElementById('adminForm');
    const inputAdminKey = document.getElementById('inputAdminKey');
    const adminError = document.getElementById('adminError');
    const btnVerifyAdmin = document.getElementById('btnVerifyAdmin');
    const btnAdminEntry = document.getElementById('btnAdminEntry');
    const drawerAdminBanner = document.getElementById('drawerAdminBanner');
    const btnExitAdminInline = document.getElementById('btnExitAdminInline');

    // 分享弹窗
    const shareModal = document.getElementById('shareModal');
    const shareModeBox = document.getElementById('shareModeBox');
    const shareModeLabel = document.getElementById('shareModeLabel');
    const shareModeDesc = document.getElementById('shareModeDesc');
    const inputShareTreeName = document.getElementById('inputShareTreeName');
    const shareLinkOutput = document.getElementById('shareLinkOutput');
    const shareInvitePreview = document.getElementById('shareInvitePreview');
    const btnCopyUrlOnly = document.getElementById('btnCopyUrlOnly');
    const btnCopyInviteAll = document.getElementById('btnCopyInviteAll');
    const btnCapture = document.getElementById('btnCapture');
    const btnSnow = document.getElementById('btnSnow');
    const btnMusic = document.getElementById('btnMusic');
    const paletteRail = document.getElementById('paletteRail');
    const cameraPresetGroup = document.getElementById('cameraPresetGroup');
    const glazeGroup = document.getElementById('glazeGroup');
    const moodGroup = document.getElementById('moodGroup');
    const btnAddFrog = document.getElementById('btnAddFrog');
    const btnGather = document.getElementById('btnGather');
    const btnOpenCompose = document.getElementById('btnOpenCompose');

    // 写祝福弹窗
    const composeModal = document.getElementById('composeModal');
    const composeForm = document.getElementById('composeForm');
    const inputAuthor = document.getElementById('inputAuthor');
    const inputMessage = document.getElementById('inputMessage');
    const btnInspire = document.getElementById('btnInspire');
    const charCount = document.getElementById('charCount');
    const envelopeColorPicker = document.getElementById('envelopeColorPicker');
    const sealPicker = document.getElementById('sealPicker');
    const uploadZone = document.getElementById('uploadZone');
    const inputPhoto = document.getElementById('inputPhoto');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    const uploadPreview = document.getElementById('uploadPreview');
    const previewImg = document.getElementById('previewImg');
    const previewMeta = document.getElementById('previewMeta');
    const btnRemovePhoto = document.getElementById('btnRemovePhoto');
    const composeError = document.getElementById('composeError');
    const btnSubmitWish = document.getElementById('btnSubmitWish');

    // 拆信弹窗
    const readModal = document.getElementById('readModal');
    const letterFlap = document.getElementById('letterFlap');
    const readIndexPill = document.getElementById('readIndexPill');
    const readSeal = document.getElementById('readSeal');
    const readAuthorTitle = document.getElementById('readAuthorTitle');
    const readDate = document.getElementById('readDate');
    const readMessage = document.getElementById('readMessage');
    const readPhotoSection = document.getElementById('readPhotoSection');
    const readPolaroidBtn = document.getElementById('readPolaroidBtn');
    const readPhotoImg = document.getElementById('readPhotoImg');
    const btnLikeWish = document.getElementById('btnLikeWish');
    const readLikes = document.getElementById('readLikes');
    const btnPrevWish = document.getElementById('btnPrevWish');
    const btnNextWish = document.getElementById('btnNextWish');
    const btnDeleteWish = document.getElementById('btnDeleteWish');
    const btnLocateOnTree = document.getElementById('btnLocateOnTree');

    // 合影截帧弹窗
    const captureModal = document.getElementById('captureModal');
    const capturePreviewImg = document.getElementById('capturePreviewImg');
    const btnDownloadCapture = document.getElementById('btnDownloadCapture');

    // 信箱侧边抽屉 & 灯箱 & Toast
    const wishDrawer = document.getElementById('wishDrawer');
    const drawerSub = document.getElementById('drawerSub');
    const drawerList = document.getElementById('drawerList');
    const btnDrawerCompose = document.getElementById('btnDrawerCompose');
    const photoLightbox = document.getElementById('photoLightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const btnCloseLightbox = document.getElementById('btnCloseLightbox');
    const toastContainer = document.getElementById('toastContainer');

    // 应用状态
    let wishes = [];
    let wishRevision = 0;
    let selectedColor = 'crimson';
    let selectedSeal = '🐸';
    let pendingPhotoDataUrl = '';
    let activeWishId = null;
    let drawerFilter = 'all';
    let snowOn = true;
    let autoRotateOn = true;
    let inspireIdx = 0;
    const likedIds = new Set(JSON.parse(localStorage.getItem('frog_tree_liked_ids') || '[]'));

    const cfg = global.FROG_TREE_CONFIG || {};
    const urlParams = new URLSearchParams(window.location.search);
    const customTitle = (urlParams.get('title') || cfg.siteTitle || '奶蛙圣诞树').trim().slice(0, 24);
    if (customTitle) {
      document.title = `${customTitle} · 3D 星夜旋转许愿树`;
      if (brandTitleEl) brandTitleEl.textContent = customTitle;
    }

    const audioEngine = FrogTree.createAudioEngine();

    function showToast(text) {
      const el = document.createElement('div');
      el.className = 'toast-msg';
      el.textContent = text;
      toastContainer.appendChild(el);
      window.setTimeout(() => el.remove(), 2900);
    }

    function isAnyOverlayOpen() {
      return (
        !composeModal.hidden ||
        !readModal.hidden ||
        !wishDrawer.hidden ||
        !captureModal.hidden ||
        !shareModal.hidden ||
        !adminModal.hidden ||
        !photoLightbox.hidden
      );
    }

    function hide3DFloatingOverlays() {
      hoverEnvelopeCard.hidden = true;
      frogSpeechBubble.hidden = true;
    }

    function openModal(el) {
      hide3DFloatingOverlays();
      el.hidden = false;
    }

    function closeModal(el) {
      el.hidden = true;
    }

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.closeModal);
        if (target) closeModal(target);
      });
    });

    [composeModal, readModal, wishDrawer, captureModal, shareModal, adminModal].forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
    });

    photoLightbox.addEventListener('click', (e) => {
      if (e.target === photoLightbox || e.target === btnCloseLightbox) {
        closeModal(photoLightbox);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!photoLightbox.hidden) closeModal(photoLightbox);
      else if (!adminModal.hidden) closeModal(adminModal);
      else if (!shareModal.hidden) closeModal(shareModal);
      else if (!captureModal.hidden) closeModal(captureModal);
      else if (!readModal.hidden) closeModal(readModal);
      else if (!composeModal.hidden) closeModal(composeModal);
      else if (!wishDrawer.hidden) closeModal(wishDrawer);
    });

    // ============================================================
    // 启动 Three.js 3D 奶蛙圣诞树舞台
    // ============================================================
    const scene3D = FrogTree.createTreeScene3D(canvasContainer, {
      onWishHover(wish, screenPos) {
        if (!wish || !screenPos || !screenPos.visible || isAnyOverlayOpen()) {
          hoverEnvelopeCard.hidden = true;
          return;
        }
        frogSpeechBubble.hidden = true;
        hoverEnvAuthor.textContent = `${wish.seal || '💌'} ${wish.author}`;
        hoverEnvSnippet.textContent = wish.message;

        if (wish.photo) {
          hoverEnvPhotoImg.src = wish.photo;
          hoverEnvPhotoWrap.hidden = false;
        } else {
          hoverEnvPhotoImg.src = '';
          hoverEnvPhotoWrap.hidden = true;
        }

        const p = clampScreenPos(screenPos, 118, wish.photo ? 235 : 130);
        hoverEnvelopeCard.style.left = `${p.x}px`;
        hoverEnvelopeCard.style.top = `${p.y}px`;
        hoverEnvelopeCard.hidden = false;
      },

      onWishHoverMove(screenPos) {
        if (hoverEnvelopeCard.hidden || !screenPos || !screenPos.visible) return;
        const p = clampScreenPos(screenPos, 118, !hoverEnvPhotoWrap.hidden ? 235 : 130);
        hoverEnvelopeCard.style.left = `${p.x}px`;
        hoverEnvelopeCard.style.top = `${p.y}px`;
      },

      onWishClick(wishId) {
        if (isAnyOverlayOpen()) return;
        openReadModal(wishId);
      },

      onFrogClick(quote, screenPos) {
        if (isAnyOverlayOpen()) return;
        hoverEnvelopeCard.hidden = true;
        audioEngine.playFrogBoop();
        if (screenPos && screenPos.visible) {
          const p = clampScreenPos(screenPos, 125, 110);
          frogSpeechBubble.textContent = quote;
          frogSpeechBubble.style.left = `${p.x}px`;
          frogSpeechBubble.style.top = `${p.y}px`;
          frogSpeechBubble.hidden = false;
        }
      },

      onFrogSpeechMove(screenPos) {
        if (frogSpeechBubble.hidden || !screenPos || !screenPos.visible || isAnyOverlayOpen()) {
          frogSpeechBubble.hidden = true;
          return;
        }
        const p = clampScreenPos(screenPos, 125, 110);
        frogSpeechBubble.style.left = `${p.x}px`;
        frogSpeechBubble.style.top = `${p.y}px`;
      },

      onFrogSpeechHide() {
        frogSpeechBubble.hidden = true;
      },

      onStarClick() {
        if (isAnyOverlayOpen()) return;
        audioEngine.playWishSparkle();
        showToast('✨ 树顶星已点亮！对着旋转的星夜奶蛙树许个圣诞心愿吧');
      }
    });

    frogCountBadge.textContent = String(scene3D.getFrogCount());

    // ============================================================
    // 渲染与同步祝福数据到 3D 圣诞树
    // ============================================================
    function syncWishesTo3D(newlyAddedId) {
      wishCountBadge.textContent = String(wishes.length);
      scene3D.rebuildWishes(wishes, newlyAddedId);
      renderDrawerList();
    }

    // ============================================================
    // 拆信阅读弹窗 & 上下翻阅 & 树上旋转定位
    // ============================================================
    function openReadModal(wishId) {
      const idx = wishes.findIndex((w) => w.id === wishId);
      if (idx < 0) return;
      const wish = wishes[idx];
      activeWishId = wish.id;
      audioEngine.playChime();

      letterFlap.className = `letter-envelope-flap theme-${wish.color || 'crimson'}`;
      readIndexPill.textContent = `${idx + 1} / ${wishes.length}`;
      readSeal.textContent = wish.seal || '🐸';
      readAuthorTitle.textContent = wish.author;
      readDate.textContent = formatDateTime(wish.createdAt);
      readMessage.textContent = wish.message;

      if (wish.photo) {
        readPhotoImg.src = wish.photo;
        readPhotoSection.hidden = false;
      } else {
        readPhotoImg.src = '';
        readPhotoSection.hidden = true;
      }

      readLikes.textContent = String(wish.likes || 0);
      btnLikeWish.classList.toggle('liked', likedIds.has(wish.id));
      const canDel = FrogTree.storage.canDeleteWish(wish);
      btnDeleteWish.hidden = !canDel;
      btnDeleteWish.textContent = FrogTree.storage.isAdminMode() ? '撤下（树主）' : '撤下';

      openModal(readModal);
    }

    btnPrevWish.addEventListener('click', () => {
      if (wishes.length <= 1) return;
      const idx = wishes.findIndex((w) => w.id === activeWishId);
      const prevIdx = (idx - 1 + wishes.length) % wishes.length;
      openReadModal(wishes[prevIdx].id);
    });

    btnNextWish.addEventListener('click', () => {
      if (wishes.length <= 1) return;
      const idx = wishes.findIndex((w) => w.id === activeWishId);
      const nextIdx = (idx + 1) % wishes.length;
      openReadModal(wishes[nextIdx].id);
    });

    btnLocateOnTree.addEventListener('click', () => {
      const id = activeWishId;
      closeModal(readModal);
      if (id) {
        scene3D.focusOnWish(id);
        showToast('🎄 已将圣诞树自动旋转至这封信所在的枝头');
      }
    });

    function openPhotoLightbox() {
      const wish = wishes.find((w) => w.id === activeWishId);
      if (!wish || !wish.photo) return;
      lightboxImg.src = wish.photo;
      lightboxCaption.textContent = `📸 来自「${wish.author}」的圣诞树挂画`;
      openModal(photoLightbox);
    }

    readPolaroidBtn.addEventListener('click', openPhotoLightbox);
    readPolaroidBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openPhotoLightbox();
      }
    });

    btnLikeWish.addEventListener('click', async () => {
      const wish = wishes.find((w) => w.id === activeWishId);
      if (!wish) return;

      let delta = 1;
      if (likedIds.has(wish.id)) {
        likedIds.delete(wish.id);
        delta = -1;
      } else {
        likedIds.add(wish.id);
        audioEngine.playWishSparkle();
      }

      try {
        localStorage.setItem('frog_tree_liked_ids', JSON.stringify(Array.from(likedIds)));
      } catch (_) {}

      const updatedLikes = await FrogTree.storage.updateWishLikes(wish, delta);
      wish.likes = updatedLikes;
      readLikes.textContent = String(wish.likes);
      btnLikeWish.classList.toggle('liked', likedIds.has(wish.id));
    });

    btnDeleteWish.addEventListener('click', async () => {
      const wish = wishes.find((w) => w.id === activeWishId);
      if (!wish || btnDeleteWish.disabled || !FrogTree.storage.canDeleteWish(wish)) return;
      btnDeleteWish.disabled = true;
      try {
        await FrogTree.storage.deleteWish(wish.id);
        wishRevision++;
        wishes = wishes.filter((w) => w.id !== wish.id);
        if (activeWishId === wish.id) closeModal(readModal);
        syncWishesTo3D();
        showToast('已把这封祝福信封从 3D 圣诞树上轻轻取下');
      } catch (err) {
        showToast(err.message || '撤下失败');
      } finally {
        btnDeleteWish.disabled = false;
      }
    });

    // ============================================================
    // 写祝福 & 传照片挂上 3D 圣诞树
    // ============================================================
    function resetComposeForm() {
      composeForm.reset();
      charCount.textContent = '0';
      pendingPhotoDataUrl = '';
      previewImg.src = '';
      uploadPreview.hidden = true;
      uploadPlaceholder.hidden = false;
      composeError.hidden = true;
      composeError.textContent = '';

      selectedColor = 'crimson';
      selectedSeal = '🐸';
      envelopeColorPicker.querySelectorAll('.color-swatch').forEach((btn) => {
        const active = btn.dataset.color === selectedColor;
        btn.classList.toggle('selected', active);
        btn.setAttribute('aria-checked', String(active));
      });
      sealPicker.querySelectorAll('.seal-btn').forEach((btn) => {
        const active = btn.dataset.seal === selectedSeal;
        btn.classList.toggle('selected', active);
        btn.setAttribute('aria-checked', String(active));
      });
    }

    btnOpenCompose.addEventListener('click', () => {
      resetComposeForm();
      openModal(composeModal);
      window.setTimeout(() => inputAuthor.focus(), 100);
    });

    btnDrawerCompose.addEventListener('click', () => {
      closeModal(wishDrawer);
      resetComposeForm();
      openModal(composeModal);
      window.setTimeout(() => inputAuthor.focus(), 100);
    });

    btnInspire.addEventListener('click', () => {
      const sample = INSPIRE_MESSAGES[inspireIdx % INSPIRE_MESSAGES.length];
      inspireIdx++;
      inputMessage.value = sample;
      charCount.textContent = String(sample.length);
    });

    inputMessage.addEventListener('input', () => {
      charCount.textContent = String(inputMessage.value.length);
    });

    envelopeColorPicker.addEventListener('click', (e) => {
      const btn = e.target.closest('.color-swatch');
      if (!btn) return;
      selectedColor = btn.dataset.color;
      envelopeColorPicker.querySelectorAll('.color-swatch').forEach((item) => {
        const active = item === btn;
        item.classList.toggle('selected', active);
        item.setAttribute('aria-checked', String(active));
      });
    });

    sealPicker.addEventListener('click', (e) => {
      const btn = e.target.closest('.seal-btn');
      if (!btn) return;
      selectedSeal = btn.dataset.seal;
      sealPicker.querySelectorAll('.seal-btn').forEach((item) => {
        const active = item === btn;
        item.classList.toggle('selected', active);
        item.setAttribute('aria-checked', String(active));
      });
    });

    async function handlePhotoFile(file) {
      composeError.hidden = true;
      try {
        const result = await FrogTree.storage.compressImageFile(file);
        pendingPhotoDataUrl = result.dataUrl;
        previewImg.src = result.dataUrl;
        previewMeta.textContent = `${result.width}×${result.height} · 约 ${result.sizeKB}KB`;
        uploadPlaceholder.hidden = true;
        uploadPreview.hidden = false;
      } catch (err) {
        composeError.textContent = err.message || '图片处理失败，请重试';
        composeError.hidden = false;
      }
    }

    uploadZone.addEventListener('click', (e) => {
      if (e.target.closest('#btnRemovePhoto')) return;
      inputPhoto.click();
    });

    inputPhoto.addEventListener('change', () => {
      const file = inputPhoto.files && inputPhoto.files[0];
      if (file) handlePhotoFile(file);
    });

    uploadZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadZone.classList.add('dragover');
    });

    uploadZone.addEventListener('dragleave', () => {
      uploadZone.classList.remove('dragover');
    });

    uploadZone.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadZone.classList.remove('dragover');
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handlePhotoFile(file);
    });

    btnRemovePhoto.addEventListener('click', (e) => {
      e.stopPropagation();
      pendingPhotoDataUrl = '';
      inputPhoto.value = '';
      previewImg.src = '';
      uploadPreview.hidden = true;
      uploadPlaceholder.hidden = false;
    });

    composeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      composeError.hidden = true;

      const author = inputAuthor.value.trim();
      const message = inputMessage.value.trim();

      if (!author) {
        composeError.textContent = '请写下你的署名，让大家知道这封 3D 信封来自谁呀~';
        composeError.hidden = false;
        inputAuthor.focus();
        return;
      }

      if (!message) {
        composeError.textContent = '还没有写下祝福语呢，也可以点右上角「随机灵感」试试 ✨';
        composeError.hidden = false;
        inputMessage.focus();
        return;
      }

      btnSubmitWish.disabled = true;
      try {
        const savedWish = await FrogTree.storage.createWish({
          author,
          message,
          color: selectedColor,
          seal: selectedSeal,
          photo: pendingPhotoDataUrl || ''
        });

        wishRevision++;
        if (!wishes.some(w => w.id === savedWish.id)) wishes.push(savedWish);

        closeModal(composeModal);
        syncWishesTo3D(savedWish.id);
        audioEngine.playHangSuccess();

        showToast(
          savedWish.photo
            ? '💌 你的 3D 迷你信封与拍立得照片已挂上圣诞树，并转到你面前啦！'
            : '💌 你的 3D 蜡封祝福信封已挂上圣诞树，并自动转到你面前啦！'
        );
      } catch (err) {
        composeError.textContent = (err && err.message) || '保存失败，请稍后重试';
        composeError.hidden = false;
      } finally {
        btnSubmitWish.disabled = false;
      }
    });

    // ============================================================
    // 全部祝福信箱抽屉
    // ============================================================
    function renderDrawerList() {
      const total = wishes.length;
      const photoCount = wishes.filter((w) => Boolean(w.photo)).length;
      drawerSub.textContent = `共 ${total} 封 3D 信封挂在树上 · ${photoCount} 封配有照片相框`;

      const filtered = wishes
        .slice()
        .reverse()
        .filter((w) => (drawerFilter === 'photo' ? Boolean(w.photo) : true));

      if (filtered.length === 0) {
        drawerList.innerHTML = `<div class="drawer-empty">暂时还没有符合条件的祝福信封，快去写第一封挂上树吧 ✨</div>`;
        return;
      }

      drawerList.innerHTML = filtered
        .map(
          (w) => `
          <button type="button" class="drawer-item" data-open-wish="${escapeHtml(w.id)}">
            <span class="drawer-item-seal" aria-hidden="true">${escapeHtml(w.seal || '🐸')}</span>
            <span class="drawer-item-main">
              <span class="drawer-item-top">
                <span class="drawer-item-author">${escapeHtml(w.author)}</span>
                <span class="drawer-item-date">${formatDateTime(w.createdAt)}</span>
              </span>
              <span class="drawer-item-msg">${escapeHtml(w.message)}</span>
            </span>
            ${
              w.photo
                ? `<img class="drawer-item-thumb" src="${escapeHtml(w.photo)}" alt="附带照片缩略图" />`
                : ''
            }
          </button>
        `
        )
        .join('');
    }

    drawerList.addEventListener('click', (e) => {
      const item = e.target.closest('[data-open-wish]');
      if (!item) return;
      const wishId = item.dataset.openWish;
      closeModal(wishDrawer);
      scene3D.focusOnWish(wishId);
      openReadModal(wishId);
    });

    document.querySelectorAll('.filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        drawerFilter = chip.dataset.filter;
        document.querySelectorAll('.filter-chip').forEach((c) => {
          c.classList.toggle('active', c === chip);
        });
        renderDrawerList();
      });
    });

    btnWishList.addEventListener('click', () => {
      renderDrawerList();
      openModal(wishDrawer);
    });

    // ============================================================
    // 3D 舞台周边控制栏（配色、视角、釉色、表情、聚会、合影、音效）
    // ============================================================
    paletteRail.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-palette]');
      if (!btn) return;
      const key = btn.dataset.palette;
      scene3D.setPalette(key);
      document.body.className = key === 'emerald' ? '' : `theme-${key}`;
      paletteRail.querySelectorAll('.palette-orb').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });

    cameraPresetGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cam]');
      if (!btn) return;
      scene3D.setCameraPreset(btn.dataset.cam);
      cameraPresetGroup.querySelectorAll('.chip-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });

    glazeGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-glaze]');
      if (!btn) return;
      scene3D.setGlaze(btn.dataset.glaze);
      glazeGroup.querySelectorAll('.glaze-dot').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      audioEngine.playFrogBoop();
    });

    moodGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mood]');
      if (!btn) return;
      scene3D.setMood(btn.dataset.mood);
      moodGroup.querySelectorAll('.chip-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      audioEngine.playFrogBoop();
    });

    btnAddFrog.addEventListener('click', () => {
      const count = scene3D.dispenseOneFrog();
      frogCountBadge.textContent = String(count);
      audioEngine.playFrogBoop();
      showToast(`🐸 噗通！第 ${count} 只 3D 奶蛙已跳上圣诞树`);
    });

    btnGather.addEventListener('click', () => {
      const active = scene3D.toggleGatherMode();
      btnGather.classList.toggle('active', active);
      btnGather.setAttribute('aria-pressed', String(active));
      btnGather.textContent = active ? '🎄 返回树上' : '🎪 围坐聚会';
      audioEngine.playWishSparkle();
      showToast(active ? '🎪 18 只不同动作的奶蛙滑下舞台围成一圈开派对啦！' : '🎄 奶蛙们已纷纷飞回粒子圣诞树');
    });

    btnAutoRotate.addEventListener('click', () => {
      autoRotateOn = !autoRotateOn;
      scene3D.setAutoRotate(autoRotateOn);
      btnAutoRotate.classList.toggle('active', autoRotateOn);
      btnAutoRotate.setAttribute('aria-pressed', String(autoRotateOn));
      btnAutoRotate.innerHTML = autoRotateOn ? '<span>🔄 自转中</span>' : '<span>⏸ 已停转</span>';
    });

    btnCapture.addEventListener('click', () => {
      const dataUrl = scene3D.captureSnapshotDataUrl();
      capturePreviewImg.src = dataUrl;
      btnDownloadCapture.href = dataUrl;
      audioEngine.playChime();
      openModal(captureModal);
    });

    btnSnow.addEventListener('click', () => {
      snowOn = !snowOn;
      scene3D.setSnowEnabled(snowOn);
      btnSnow.classList.toggle('active', snowOn);
      btnSnow.setAttribute('aria-pressed', String(snowOn));
    });

    btnMusic.addEventListener('click', () => {
      const playing = audioEngine.toggleMusic();
      btnMusic.classList.toggle('active', playing);
      btnMusic.setAttribute('aria-pressed', String(playing));
      showToast(playing ? '🎵 圣诞八音盒已开启' : '🔇 圣诞八音盒已静音');
    });

    // ============================================================
    // 分享链接给朋友弹窗 & 剪贴板复制
    // ============================================================
    function buildShareUrl() {
      const nameVal = (inputShareTreeName.value || '').trim();
      const baseHref = window.location.href.split('?')[0].split('#')[0];
      if (!nameVal || nameVal === (cfg.siteTitle || '奶蛙圣诞树')) {
        return baseHref;
      }
      return `${baseHref}?title=${encodeURIComponent(nameVal)}`;
    }

    function refreshShareFields() {
      const url = buildShareUrl();
      const invite = cfg.shareInviteText || '🎄 来我的 3D 奶蛙圣诞树写一封冬日祝福、挂张照片吧 🐸💌';
      shareLinkOutput.value = url;
      shareInvitePreview.value = `${invite}\n👉 ${url}`;
    }

    function updateShareModeUI() {
      const mode = FrogTree.storage.getMode();
      const isLocalHost =
        window.location.protocol === 'file:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1';

      if (mode === 'api' || mode === 'supabase') {
        shareModeBox.className = 'share-status-box mode-online';
        shareModeLabel.textContent =
          mode === 'supabase'
            ? '多人云端实时同步已开启（Supabase）'
            : '多人在线实时同步已开启（全栈服务端）';
        shareModeDesc.textContent = isLocalHost
          ? '当前正在本地服务端运行。部署到 Zeabur / Render 等公网平台后，直接把链接发给朋友就能一起写寄语并互看！'
          : '把下方链接发给微信/QQ 好友，所有朋友写下的寄语和照片都会实时挂到同一棵 3D 奶蛙圣诞树上！';
      } else {
        shareModeBox.className = 'share-status-box mode-local';
        shareModeLabel.textContent = '当前为本地单机预览模式';
        shareModeDesc.textContent =
          '当前寄语仅保存在本机浏览器中。按 README.md 指南 3 分钟部署到 Zeabur / Render 或配置免费 Supabase 后，即可生成公网链接让朋友们一起写寄语并互看！';
      }
    }

    async function copyTextWithFallback(text) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (_) {}
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (_) {}
      ta.remove();
      return ok;
    }

    btnShare.addEventListener('click', () => {
      inputShareTreeName.value = customTitle;
      updateShareModeUI();
      refreshShareFields();
      openModal(shareModal);
    });

    inputShareTreeName.addEventListener('input', refreshShareFields);

    btnCopyUrlOnly.addEventListener('click', async () => {
      const ok = await copyTextWithFallback(shareLinkOutput.value);
      showToast(ok ? '🔗 分享链接已复制到剪贴板！' : '请手动全选复制上方链接');
    });

    btnCopyInviteAll.addEventListener('click', async () => {
      const ok = await copyTextWithFallback(shareInvitePreview.value);
      showToast(ok ? '✨ 邀请语和链接已复制，快去发给朋友吧！' : '请手动复制上方邀请文案');
    });

    // ============================================================
    // 树主管理口令模式（可删掉树上任意一封信封）
    // ============================================================
    function syncAdminUI() {
      const isAdmin = FrogTree.storage.isAdminMode();
      drawerAdminBanner.hidden = !isAdmin;
      btnAdminEntry.classList.toggle('active', isAdmin);
      btnAdminEntry.textContent = isAdmin ? '🛡️ 树主管理中 · 点击退出' : '🔑 树主管理';
    }

    function openAdminPrompt() {
      adminError.hidden = true;
      adminError.textContent = '';
      inputAdminKey.value = '';
      openModal(adminModal);
      window.setTimeout(() => inputAdminKey.focus(), 80);
    }

    function handleAdminLogout() {
      FrogTree.storage.logoutAdmin();
      syncAdminUI();
      showToast('已退出树主管理模式');
    }

    btnAdminEntry.addEventListener('click', () => {
      if (FrogTree.storage.isAdminMode()) {
        handleAdminLogout();
      } else {
        closeModal(wishDrawer);
        openAdminPrompt();
      }
    });

    btnExitAdminInline.addEventListener('click', handleAdminLogout);

    // 快捷彩蛋入口：连点左上角奶蛙头像 3 下直接打开树主口令窗口
    if (brandOrbEl) {
      let tapCount = 0;
      let tapTimer = null;
      brandOrbEl.style.cursor = 'pointer';
      brandOrbEl.addEventListener('click', () => {
        tapCount++;
        if (tapTimer) window.clearTimeout(tapTimer);
        if (tapCount >= 3) {
          tapCount = 0;
          if (FrogTree.storage.isAdminMode()) {
            handleAdminLogout();
          } else {
            openAdminPrompt();
          }
        } else {
          tapTimer = window.setTimeout(() => { tapCount = 0; }, 750);
        }
      });
    }

    adminForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      adminError.hidden = true;
      btnVerifyAdmin.disabled = true;
      try {
        await FrogTree.storage.verifyAdminKey(inputAdminKey.value);
        inputAdminKey.value = '';
        closeModal(adminModal);
        syncAdminUI();
        showToast('🛡️ 树主管理模式已开启！点开任意信封即可撤下');
      } catch (err) {
        adminError.textContent = (err && err.message) || '口令验证失败';
        adminError.hidden = false;
        inputAdminKey.focus();
      } finally {
        btnVerifyAdmin.disabled = false;
      }
    });

    syncAdminUI();

    // 加载数据并挂载到 3D 圣诞树；若为多人在线模式，定时静默拉取朋友的新寄语
    async function refreshWishes(initial) {
      // 写入、撤下或更新列表后，忽略更早发出的读取请求。
      const revision = ++wishRevision;
      try {
        const latest = await FrogTree.storage.loadWishes();
        if (revision !== wishRevision) return;
        const previous = new Map(wishes.map(w => [w.id, w]));
        const added = latest.filter(w => !previous.has(w.id));
        const changedOwner = latest.some(w => previous.get(w.id)?.isMine !== w.isMine);
        if (!initial && !added.length && latest.length === wishes.length && !changedOwner) return;
        wishes = latest;
        const newest = initial ? null : added[added.length - 1];
        syncWishesTo3D(newest?.id);
        if (!readModal.hidden) {
          const current = wishes.find(w => w.id === activeWishId);
          if (current) btnDeleteWish.hidden = !FrogTree.storage.canDeleteWish(current);
          else closeModal(readModal);
        }
        if (newest) showToast(`💌 刚刚收到「${newest.author}」挂上的新寄语！`);
      } catch (err) {
        if (initial) showToast('寄语暂时加载失败，请稍后刷新');
      }
    }

    await refreshWishes(true);

    if (FrogTree.storage.isOnlineShared()) {
      const pollMs = Math.max(8000, Number(cfg.pollIntervalMs || 15000));
      window.setInterval(() => refreshWishes(false), pollMs);
    }
  });
})(window);
