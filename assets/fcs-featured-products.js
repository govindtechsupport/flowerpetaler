document.addEventListener('DOMContentLoaded', () => {

	console.log('FCS Featured Products JS Loaded');

	// --- Money formatting fallback ---
	function formatMoney(cents, format = "${{amount}}") {
		if (!cents) return '';
		const money = (cents / 100).toFixed(2);
		return format.replace("{{amount}}", money);
	}

	// --- Hover swap for secondary images ---
	document.querySelectorAll('.fcs-thumbnail-wrapper a').forEach(link => {
		const secondImg = link.querySelector('.fcs-product-secondary-image');
		if (secondImg) {
			link.addEventListener('mouseenter', () => secondImg.style.display = 'block');
			link.addEventListener('mouseleave', () => secondImg.style.display = 'none');
		}
		if (!secondImg) link.classList.add('fcs-thumbnail-only-primary');
	});

	// --- Quickview Open ---
	document.addEventListener('click', async (e) => {
		const trigger = e.target.closest('.fcs-quickview-trigger');
		if (!trigger) return;

		const handle = trigger.dataset.handle;
		const modal = document.querySelector('.fcs-product-quickview-wrapper');
		const overlay = document.querySelector('.fcs-quickview-bg');

		modal.innerHTML = '<div class="fcs-product-quickview-inner loading">Loading...</div>';
		overlay.classList.add('fcs-quickview-active');
		modal.classList.add('fcs-quickview-active');
		document.body.classList.add('fcs-quickview-active');

		try {
			const response = await fetch(`/products/${handle}.js`);
			if (!response.ok) throw new Error('Product not found');
			const product = await response.json();

			// Build product gallery
			const imagesHTML = product.images.map((img, i) => `
				<li class="${i === 0 ? 'fcs-product-quickview-gallery-active' : ''}">
				<img src="${img}" alt="${product.title}">
				</li>
			`).join('');

			// Optional description
			const descriptionHTML = product.body_html ?
				`<p>${product.body_html.substring(0, 250)}...</p>` :
				'';

			// Metafields from data attributes
			const hybridizer = trigger.dataset.hybridizer || '';
			const height = trigger.dataset.height || '';
			const size = trigger.dataset.size || '';
			const form = trigger.dataset.form || '';
			const color = trigger.dataset.color || '';
			const sku = trigger.dataset.sku || '';

			const metafieldsHTML = `
				<ul class="fcs-product-metafields">
					${color ? `<li><strong>Color: </strong>${color}</li>` : ''}
					${size ? `<li><strong>Size: </strong>${size}</li>` : ''}
					${height ? `<li><strong>Height: </strong>${height}</li>` : ''}
					${form ? `<li><strong>Form: </strong>${form}</li>` : ''}
					${hybridizer ? `<li><strong>Hybridizer: </strong>${hybridizer}</li>` : ''}
					${sku ? `<li><strong>SKU: </strong>${sku}</li>` : ''}
				</ul>
			`;

			// Quickview modal content
		modal.innerHTML = `
			<div class="fcs-product-quickview-inner">
			<button class="fcs-quickview-close" aria-label="Close Quickview">&times;</button>

			<div class="fcs-product-quickview-thumbs">
				<img src="${product.images[0]}" alt="${product.title}" class="fcs-product-quickview-primary-img">
				<ul class="fcs-product-quickview-gallery">${imagesHTML}</ul>
			</div>

			<div class="fcs-product-quickview-content-wrapper">
				<h2>${product.title}</h2>
				<div class="fcs-product-price">
				<span class="new-price">${formatMoney(product.price)}</span>
				${product.compare_at_price > product.price ? `<span class="old-price">${formatMoney(product.compare_at_price)}</span>` : ''}
				</div>
				<div class="fcs-product-stock">
				${product.available ? `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#198754" class="bi bi-check-circle-fill" viewBox="0 0 16 16"><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0m-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/></svg><span class="in-stock">In Stock</span>` : `<span class="sold-out">${window.theme_translations.sold_out}</span>`}
				</div>
				${descriptionHTML}
				${metafieldsHTML}
				<div class="fcs-cart-btn-wrapper">
					<div class="quantity-field">
						<button class="decrement-qty">-</button>
						<input type="text" name="qty" class="quantity-input" min="1" value="1" step="1">
						<button class="increment-qty">+</button>
					</div>
					<button class="fcs-add-to-cart" data-variant-id="${product.variants[0].id}" ${product.available ? '' : 'disabled'}><span>Add to cart</span></button>
				</div>

				<ul class="fcs-product-share-wrapper">
				<li><a href="https://www.facebook.com/sharer/sharer.php?u=${window.location.origin}/products/${product.handle}" target="_blank" aria-label="Share this product on facebook" class="fb-share-btn"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc.--><path d="M240 363.3L240 576L356 576L356 363.3L442.5 363.3L460.5 265.5L356 265.5L356 230.9C356 179.2 376.3 159.4 428.7 159.4C445 159.4 458.1 159.8 465.7 160.6L465.7 71.9C451.4 68 416.4 64 396.2 64C289.3 64 240 114.5 240 223.4L240 265.5L174 265.5L174 363.3L240 363.3z"/></svg></a></li>
				<li><a href="https://api.whatsapp.com/send?text=${encodeURIComponent(product.title)}%20${window.location.origin}/products/${product.handle}" target="_blank" aria-label="Share this product on whatsapp" class="whatsapp-share-btn"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.1.0 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2025 Fonticons, Inc.--><path d="M476.9 161.1C435 119.1 379.2 96 319.9 96C197.5 96 97.9 195.6 97.9 318C97.9 357.1 108.1 395.3 127.5 429L96 544L213.7 513.1C246.1 530.8 282.6 540.1 319.8 540.1L319.9 540.1C442.2 540.1 544 440.5 544 318.1C544 258.8 518.8 203.1 476.9 161.1zM319.9 502.7C286.7 502.7 254.2 493.8 225.9 477L219.2 473L149.4 491.3L168 423.2L163.6 416.2C145.1 386.8 135.4 352.9 135.4 318C135.4 216.3 218.2 133.5 320 133.5C369.3 133.5 415.6 152.7 450.4 187.6C485.2 222.5 506.6 268.8 506.5 318.1C506.5 419.9 421.6 502.7 319.9 502.7zM421.1 364.5C415.6 361.7 388.3 348.3 383.2 346.5C378.1 344.6 374.4 343.7 370.7 349.3C367 354.9 356.4 367.3 353.1 371.1C349.9 374.8 346.6 375.3 341.1 372.5C308.5 356.2 287.1 343.4 265.6 306.5C259.9 296.7 271.3 297.4 281.9 276.2C283.7 272.5 282.8 269.3 281.4 266.5C280 263.7 268.9 236.4 264.3 225.3C259.8 214.5 255.2 216 251.8 215.8C248.6 215.6 244.9 215.6 241.2 215.6C237.5 215.6 231.5 217 226.4 222.5C221.3 228.1 207 241.5 207 268.8C207 296.1 226.9 322.5 229.6 326.2C232.4 329.9 268.7 385.9 324.4 410C359.6 425.2 373.4 426.5 391 423.9C401.7 422.3 423.8 410.5 428.4 397.5C433 384.5 433 373.4 431.6 371.1C430.3 368.6 426.6 367.2 421.1 364.5z"/></svg></a></li>
				</ul>
			</div>
			</div>
      	`;

			// --- Quantity logic ---
			const qtyInput = modal.querySelector('.quantity-input');
			const incrementBtn = modal.querySelector('.increment-qty');
			const decrementBtn = modal.querySelector('.decrement-qty');
			const minQty = parseInt(qtyInput.getAttribute('min')) || 1;
			const step = parseInt(qtyInput.getAttribute('step')) || 1;

			incrementBtn.addEventListener('click', () => {
				qtyInput.value = parseInt(qtyInput.value) + step;
			});

			decrementBtn.addEventListener('click', () => {
				const newVal = parseInt(qtyInput.value) - step;
				qtyInput.value = newVal >= minQty ? newVal : minQty;
			});

			qtyInput.addEventListener('input', () => {
				qtyInput.value = qtyInput.value.replace(/[^0-9]/g, '');
			});

			qtyInput.addEventListener('focusout', () => {
				let val = parseInt(qtyInput.value);
				if (isNaN(val) || val < minQty) val = minQty;
				qtyInput.value = val;
			});

			// --- Thumbnail click ---
			modal.querySelectorAll('.fcs-product-quickview-gallery li').forEach(li => {
				li.addEventListener('click', () => {
					modal.querySelector('.fcs-product-quickview-gallery-active')?.classList.remove('fcs-product-quickview-gallery-active');
					li.classList.add('fcs-product-quickview-gallery-active');
					modal.querySelector('.fcs-product-quickview-primary-img').src = li.querySelector('img').src;
				});
			});

			// --- Add to Cart AJAX with spinner and "Added" ---
			const addToCartBtn = modal.querySelector('.fcs-add-to-cart');
			addToCartBtn.addEventListener('click', async (e) => {
				e.preventDefault();
				const quantity = parseInt(qtyInput.value) || 1;
				const variantId = addToCartBtn.dataset.variantId;
				const originalHTML = addToCartBtn.innerHTML;

				// Show spinner
				addToCartBtn.innerHTML = '<span class="fcs-nb-spinner"></span>';

				try {
					const res = await fetch('/cart/add.js', {
						method: 'POST',
						headers: {
							'Content-Type': 'application/json'
						},
						body: JSON.stringify({
							id: variantId,
							quantity: quantity
						})
					});
					const data = await res.json();

					// Show "Added" text
					addToCartBtn.textContent = 'Added';

					setTimeout(() => {
                        location.reload();
                    }, 1000);

				} catch (err) {
					console.error('Add to cart failed', err);
					addToCartBtn.innerHTML = originalHTML;
					alert('Failed to add to cart');
				}
			});

		} catch (err) {
			console.error(err);
			modal.innerHTML = `<div class="fcs-product-quickview-inner error">Error loading product.</div>`;
		}
	});

	// --- Quickview Close ---
	document.addEventListener('click', (e) => {
		if (e.target.closest('.fcs-quickview-close') || e.target.classList.contains('fcs-quickview-bg')) {
			document.querySelector('.fcs-product-quickview-wrapper').innerHTML = '';
			document.querySelector('.fcs-product-quickview-wrapper').classList.remove('fcs-quickview-active');
			document.querySelector('.fcs-quickview-bg').classList.remove('fcs-quickview-active');
			document.body.classList.remove('fcs-quickview-active');
		}
	});

});
// --- Featured Product Grid Add to Cart ---
document.addEventListener('click', async function(e) {
  const btn = e.target.closest('.fcs-cart-bth');
  if (!btn) return;

  e.preventDefault();
  const variantId = btn.dataset.variantId;
  if (!variantId) {
    alert('No variant ID found for this product.');
    return;
  }

  const originalHTML = btn.innerHTML;

  try {
    const res = await fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: variantId, quantity: 1 })
    });

    if (!res.ok) throw new Error('Add to cart failed');
    await res.json();

    // Show “Added” and refresh
    btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#cf2a94" class="bi bi-cart-check" viewBox="0 0 16 16"><path d="M11.354 6.354a.5.5 0 0 0-.708-.708L8 8.293 6.854 7.146a.5.5 0 1 0-.708.708l1.5 1.5a.5.5 0 0 0 .708 0z"/><path d="M.5 1a.5.5 0 0 0 0 1h1.11l.401 1.607 1.498 7.985A.5.5 0 0 0 4 12h1a2 2 0 1 0 0 4 2 2 0 0 0 0-4h7a2 2 0 1 0 0 4 2 2 0 0 0 0-4h1a.5.5 0 0 0 .491-.408l1.5-8A.5.5 0 0 0 14.5 3H2.89l-.405-1.621A.5.5 0 0 0 2 1zm3.915 10L3.102 4h10.796l-1.313 7zM6 14a1 1 0 1 1-2 0 1 1 0 0 1 2 0m7 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0"/></svg>';
    setTimeout(() => {
      location.reload();
    }, 1000);

  } catch (err) {
    console.error(err);
    btn.innerHTML = originalHTML;
    alert('Could not add to cart');
  }
});

// document.addEventListener('change', function(e) {
//   // Check if the changed element is our terms checkbox
//   const checkbox = e.target.closest('.fcs-terms-agreement .fcs-agree-terms');
//   if (!checkbox) return;

//   // Find the Add to Cart button within the same Quickview wrapper
//   const addToCartBtn = checkbox.closest('.fcs-product-quickview-content-wrapper').querySelector('.fcs-add-to-cart');
//   if (!addToCartBtn) return;

//   // Enable/disable the button based on checkbox state
//   addToCartBtn.disabled = !checkbox.checked;
// });
// `<div class="fcs-terms-agreement">
// 	<label style="display:flex; align-items:center; gap:6px;">
// 	<input type="checkbox" class="fcs-agree-terms" required>
// 	<span>I agree to the <a href="/pages/terms-and-conditions" target="_blank">Terms and Conditions</a></span>
// 	</label>
// </div>`