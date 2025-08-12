function limparNomeProduto(nome) {
  if (!nome) return '';

  return nome
    .replace(/<br\s*\/?>/gi, ' ') 
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function loadCartItems() {
    const cart = JSON.parse(localStorage.getItem('carrinho')) || [];
    const cartContainer = document.getElementById('cart-items');
    
    console.log('Carregando carrinho:', cart);
    
    if (cart.length === 0) {
        cartContainer.innerHTML = '<div id="empty-cart" class="carrinho-vazio"><i class="fas fa-shopping-cart"></i><p>Seu carrinho está vazio</p><a href="index.html" class="btn-voltar">Continuar Comprando</a></div>';
        document.getElementById('btn-confirmar').disabled = true;
        updateTotal(0);
        return;
    }
    
    let html = '';
    let total = 0;
    
    cart.forEach((item, index) => {
        const itemTotal = item.preco * item.quantidade;
        total += itemTotal;

        const nomeExibicao = limparNomeProduto(item.nome);
        
        html += `
            <div class="cart-item" data-index="${index}">
                <div class="item-info">
                    <img src="${item.imagem}" alt="${nomeExibicao}" class="item-image" onerror="this.src='./img/placeholder.jpg'" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px;">
                    <div class="item-details" style="margin-left: 15px;">
                        <h4 style="margin: 0 0 5px 0; font-size: 16px;">${nomeExibicao}</h4>
                        <p class="item-price" style="margin: 0; color: #666; font-size: 14px;">R$ ${item.preco.toFixed(2).replace('.', ',')}</p>
                    </div>
                </div>
                <div class="item-controls" style="display: flex; align-items: center; gap: 15px;">
                    <div class="quantity-control" style="display: flex; align-items: center; gap: 10px;">
                        <button class="qty-btn decrease" data-index="${index}" style="width: 30px; height: 30px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer;">-</button>
                        <span class="qty-display" style="min-width: 20px; text-align: center;">${item.quantidade}</span>
                        <button class="qty-btn increase" data-index="${index}" style="width: 30px; height: 30px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer;">+</button>
                    </div>
                    <div class="item-total" style="font-weight: bold; min-width: 80px;">R$ ${itemTotal.toFixed(2).replace('.', ',')}</div>
                    <button class="remove-btn" data-index="${index}" style="background: #dc3545; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer;">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    cartContainer.innerHTML = html;
    updateTotal(total);
    
    setupCartEventListeners();
}

function setupCartEventListeners() {
    document.querySelectorAll('.qty-btn, .remove-btn').forEach(btn => {
        btn.replaceWith(btn.cloneNode(true));
    });

    document.querySelectorAll('.qty-btn.decrease').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const index = parseInt(this.dataset.index);
            console.log('Diminuindo quantidade do item:', index);
            updateQuantity(index, -1);
        });
    });
    
    document.querySelectorAll('.qty-btn.increase').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const index = parseInt(this.dataset.index);
            console.log('Aumentando quantidade do item:', index);
            updateQuantity(index, 1);
        });
    });
    
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const index = parseInt(this.dataset.index);
            console.log('Removendo item:', index);
            removeItem(index);
        });
    });
    
    console.log('Event listeners configurados para', document.querySelectorAll('.qty-btn, .remove-btn').length, 'botões');
}

function updateTotal(total) {
    document.getElementById('cart-total').textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;

    const paymentSelected = document.querySelector('input[name="pagamento"]:checked');
    document.getElementById('btn-confirmar').disabled = total <= 0 || !paymentSelected;
}

function updateQuantity(index, change) {
    const cart = JSON.parse(localStorage.getItem('carrinho')) || [];
    
    console.log('Atualizando quantidade:', index, change, 'Carrinho antes:', cart);
    
    if (cart[index]) {
        const oldQuantity = cart[index].quantidade;
        cart[index].quantidade += change;
        
        if (cart[index].quantidade < 1) {
            const itemName = limparNomeProduto(cart[index].nome);
            cart.splice(index, 1);
            localStorage.setItem('carrinho', JSON.stringify(cart));
            showNotification(`${itemName} removido do carrinho`, 'info');
        } else {
            localStorage.setItem('carrinho', JSON.stringify(cart));
            const itemName = limparNomeProduto(cart[index].nome);
            showNotification(`Quantidade atualizada: ${itemName} (${oldQuantity} → ${cart[index].quantidade})`, 'info');
        }
        
        console.log('Carrinho após atualização:', cart);

        loadCartItems();
    } else {
        console.error('Item não encontrado no índice:', index);
    }
}

function removeItem(index) {
    const cart = JSON.parse(localStorage.getItem('carrinho')) || [];
    
    console.log('Removendo item no índice:', index, 'Carrinho antes:', cart);
    
    if (index >= 0 && index < cart.length) {
        const itemName = limparNomeProduto(cart[index].nome);

        if (confirm(`Tem certeza que deseja remover "${itemName}" do carrinho?`)) {
            cart.splice(index, 1);
            localStorage.setItem('carrinho', JSON.stringify(cart));
            
            console.log('Carrinho após remoção:', cart);

            showNotification(`${itemName} removido do carrinho`, 'info');
            
            loadCartItems();
        }
    } else {
        console.error('Índice inválido para remoção:', index);
    }
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        z-index: 1000;
        font-weight: bold;
        animation: slideIn 0.3s ease-out;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        max-width: 300px;
        word-wrap: break-word;
        ${type === 'success' ? 'background: #28a745;' : 'background: #17a2b8;'}
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

function addStyles() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        .cart-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20px;
            border-bottom: 1px solid #eee;
            background: white;
            margin-bottom: 10px;
            border-radius: 8px;
        }
        
        .item-info {
            display: flex;
            align-items: center;
            flex: 1;
        }
        
        .qty-btn:hover {
            background-color: #f8f9fa !important;
            border-color: #007bff !important;
        }
        
        .qty-btn:active {
            background-color: #e9ecef !important;
        }
        
        .remove-btn:hover {
            background-color: #c82333 !important;
        }
        
        .forma.selected {
            border: 2px solid #007bff;
            background-color: #f8f9ff;
        }
        
        .carrinho-vazio {
            text-align: center;
            padding: 40px;
            color: #666;
        }
        
        .carrinho-vazio i {
            font-size: 48px;
            margin-bottom: 20px;
            color: #ddd;
        }
        
        .btn-voltar {
            display: inline-block;
            padding: 12px 24px;
            background: #007bff;
            color: white;
            text-decoration: none;
            border-radius: 8px;
            margin-top: 20px;
            transition: background 0.3s;
        }
        
        .btn-voltar:hover {
            background: #0056b3;
        }
    `;
    document.head.appendChild(style);
}

document.addEventListener('DOMContentLoaded', function() {
    addStyles();
    
    limparNomesCarrinho();

    loadCartItems();

    const paymentOptions = document.querySelectorAll('input[name="pagamento"]');
    paymentOptions.forEach(option => {
        option.addEventListener('change', function() {
            const cart = JSON.parse(localStorage.getItem('carrinho')) || [];
            const total = cart.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
            document.getElementById('btn-confirmar').disabled = total <= 0;

            document.querySelectorAll('.forma').forEach(forma => {
                forma.classList.remove('selected');
            });
            this.closest('.forma').classList.add('selected');
        });
    });

    document.getElementById('btn-confirmar').addEventListener('click', function() {
        const paymentMethod = document.querySelector('input[name="pagamento"]:checked');
        const cart = JSON.parse(localStorage.getItem('carrinho')) || [];
        
        if (!paymentMethod) {
            alert('Por favor, selecione uma forma de pagamento.');
            return;
        }
        
        if (cart.length === 0) {
            alert('Seu carrinho está vazio.');
            return;
        }
        
        const total = cart.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
        const paymentText = paymentMethod.value === 'cartao' ? 'Cartão' : 
                           paymentMethod.value === 'pix' ? 'Pix' : 'Boleto';
        
        const confirmMessage = `Confirmar compra de R$ ${total.toFixed(2).replace('.', ',')} via ${paymentText}?`;
        
        if (confirm(confirmMessage)) {
            showNotification('Compra finalizada com sucesso! Obrigado por comprar na React Sports.', 'success');
            localStorage.removeItem('carrinho');
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        }
    });
});

function verCarrinho() {
    const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    console.log('Carrinho atual:', carrinho);
    return carrinho;
}

function limparCarrinho() {
    if (confirm('Tem certeza que deseja limpar todo o carrinho?')) {
        localStorage.removeItem('carrinho');
        loadCartItems();
        showNotification('Carrinho limpo com sucesso', 'info');
        console.log('Carrinho limpo');
    }
}

function recarregarCarrinho() {
    loadCartItems();
    console.log('Carrinho recarregado');
}

function limparNomesCarrinho() {
    const cart = JSON.parse(localStorage.getItem('carrinho')) || [];
    let alterado = false;
    
    cart.forEach(item => {
        const nomeOriginal = item.nome;
        const nomeLimpo = limparNomeProduto(item.nome);
        
        if (nomeOriginal !== nomeLimpo) {
            item.nome = nomeLimpo;
            alterado = true;
        }
    });
    
    if (alterado) {
        localStorage.setItem('carrinho', JSON.stringify(cart));
        console.log('Nomes dos produtos no carrinho foram limpos');
        loadCartItems();
    }
}

window.verCarrinho = verCarrinho;
window.limparCarrinho = limparCarrinho;
window.recarregarCarrinho = recarregarCarrinho;
window.limparNomesCarrinho = limparNomesCarrinho;