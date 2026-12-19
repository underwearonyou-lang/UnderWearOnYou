import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Instagram, ShoppingBag, X, Plus, Minus, Heart, ArrowRight, LoaderCircle } from "lucide-react";
import { isSupabaseConfigured, supabase } from "./supabase";
import "./styles.css";

const INSTAGRAM_URL = "https://www.instagram.com/underwearonyou?avpt=eHBjcW5hdHdtazhq&utm_source=qr";
const DEMO_PRODUCT = {
  id: "demo-black-pink",
  name: "Парный комплект Black & Pink",
  description: "Парный комплект: женские кружевные трусики и мужские боксеры. Чёрный цвет с нежными розовыми деталями.",
  price: 70,
  category: "Комплекты",
  sizes: ["M + L", "M + XL", "M + 2XL", "L + L", "L + XL", "L + 2XL"],
  image_url: "https://atzrtljktmshhiostsze.supabase.co/storage/v1/object/public/product-images/photo_2026-12-19_21-12-01.jpg"
};

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [category, setCategory] = useState("Все товары");
  const [cart, setCart] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let alive = true;
    async function loadProducts() {
      if (!isSupabaseConfigured) {
        setProducts([DEMO_PRODUCT]);
        setLoading(false);
        setLoadError("Не заполнены настройки Supabase. Показан демонстрационный товар.");
        return;
      }
      const { data, error } = await supabase
        .from("products")
        .select("id,name,description,price,category,sizes,image_url,product_url")
        .eq("active", true)
        .order("created_at", { ascending: false });
      if (!alive) return;
      if (error) {
        setLoadError("Не удалось загрузить каталог из Supabase: " + error.message);
        setProducts([]);
      } else {
        setProducts(data || []);
      }
      setLoading(false);
    }
    loadProducts();
    return () => { alive = false; };
  }, []);

  const categories = ["Все товары", "Женское", "Мужское", "Комплекты"];
  const visibleProducts = useMemo(
    () => category === "Все товары" ? products : products.filter(p => p.category === category),
    [products, category]
  );
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  function addToCart(product) {
    const size = selectedSizes[product.id] || (product.sizes?.[0] ?? "Уточнить размер");
    setCart(current => {
      const existing = current.find(item => item.id === product.id && item.size === size);
      if (existing) return current.map(item => item === existing ? { ...item, quantity: item.quantity + 1 } : item);
      return [...current, { ...product, size, quantity: 1 }];
    });
    setNotice("Добавлено в корзину");
    window.setTimeout(() => setNotice(""), 2200);
  }

  function changeQuantity(id, size, delta) {
    setCart(current => current
      .map(item => item.id === id && item.size === size ? { ...item, quantity: item.quantity + delta } : item)
      .filter(item => item.quantity > 0));
  }

  async function checkout() {
    if (!cart.length) return;
    const lines = cart.map((item, index) =>
      `${index + 1}. ${item.name}\nРазмер: ${item.size}\nКоличество: ${item.quantity}\nЦена: ${Number(item.price).toFixed(2)} BYN\nСсылка: ${item.product_url || window.location.href}`
    );
    const message = `Здравствуйте! Хочу оформить заказ в UnderWearOnYou:\n\n${lines.join("\n\n")}\n\nИтого: ${total.toFixed(2)} BYN`;
    try {
      await navigator.clipboard.writeText(message);
      setNotice("Текст заказа скопирован. Вставьте его в Direct.");
    } catch {
      setNotice("Скопируйте состав заказа вручную после перехода в Instagram.");
    }
    window.open(INSTAGRAM_URL, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="app-shell">
      <div className="topline">BEAUTIFUL UNDERWEAR · FOR HER & HIM</div>
      <header className="header">
        <a className="brand" href="#" aria-label="UnderWearOnYou">
          <span className="brand-name">UnderWearOnYou</span>
          <span className="brand-heart">♡</span>
        </a>
        <p className="tagline">Красивое бельё для каждого</p>
        <button className="cart-button" onClick={() => setCartOpen(true)} aria-label="Открыть корзину">
          <ShoppingBag size={20} />
          <span>Корзина</span>
          {cartCount > 0 && <b className="cart-count">{cartCount}</b>}
        </button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">A LITTLE LOVE, A LOT OF BEAUTY</span>
            <h1>Бельё, в котором<br/><em>чувствуешь себя</em> особенной</h1>
            <p>Нежные детали, красивые комплекты и бельё для неё и для него.</p>
            <a className="hero-link" href="#catalog">Смотреть каталог <ArrowRight size={16}/></a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-circle"></div>
            <div className="hero-ribbon">UnderWearOnYou ♡</div>
            <div className="hero-caption">made with love</div>
          </div>
        </section>

        <section className="catalog" id="catalog">
          <div className="section-heading">
            <span className="eyebrow">OUR COLLECTION</span>
            <h2>Каталог <span>♡</span></h2>
            <p>Выбери то, что подходит именно вам</p>
          </div>
          <div className="filters">
            {categories.map(item => (
              <button key={item} className={category === item ? "filter active" : "filter"} onClick={() => setCategory(item)}>{item}</button>
            ))}
          </div>

          {loading ? (
            <div className="state"><LoaderCircle className="spin" /> Загружаем каталог...</div>
          ) : loadError ? (
            <div className="notice-box">{loadError}</div>
          ) : null}

          {!loading && visibleProducts.length === 0 && !loadError && (
            <div className="state">Пока здесь нет товаров. Скоро добавим новые красивые модели ♡</div>
          )}

          <div className="product-grid">
            {visibleProducts.map(product => (
              <article className="product-card" key={product.id}>
                <div className="product-image-wrap">
                  {product.image_url ? <img src={product.image_url} alt={product.name} className="product-image" loading="lazy"/> :
                    <div className="image-placeholder">UnderWearOnYou ♡</div>}
                  <span className="product-tag">{product.category}</span>
                </div>
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p className="product-description">{product.description}</p>
                  <div className="product-bottom">
                    <strong>{Number(product.price).toFixed(2)} BYN</strong>
                    <span className="size-label">Размер</span>
                  </div>
                  {product.sizes?.length > 0 && (
                    <select value={selectedSizes[product.id] || product.sizes[0]} onChange={e => setSelectedSizes(v => ({...v, [product.id]: e.target.value}))}>
                      {product.sizes.map(size => <option key={size} value={size}>{size}</option>)}
                    </select>
                  )}
                  <button className="add-button" onClick={() => addToCart(product)}>В корзину <Plus size={16}/></button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-brand">UnderWearOnYou <span>♡</span></div>
        <p>Красивое бельё для неё и для него</p>
        <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer"><Instagram size={17}/> Заказы в Instagram Direct</a>
        <small>© {new Date().getFullYear()} UnderWearOnYou</small>
      </footer>

      {notice && <div className="toast">{notice}</div>}
      {cartOpen && (
        <div className="drawer-backdrop" onMouseDown={e => e.target === e.currentTarget && setCartOpen(false)}>
          <aside className="drawer">
            <div className="drawer-head"><h2>Твоя корзина</h2><button className="icon-button" onClick={() => setCartOpen(false)}><X/></button></div>
            {cart.length === 0 ? <div className="empty-cart"><Heart size={28}/><p>Корзина пока пуста</p></div> : (
              <>
                <div className="cart-items">
                  {cart.map(item => (
                    <div className="cart-item" key={`${item.id}-${item.size}`}>
                      {item.image_url ? <img src={item.image_url} alt=""/> : <div className="mini-placeholder">♡</div>}
                      <div className="cart-item-main">
                        <b>{item.name}</b><small>Размер: {item.size}</small><strong>{Number(item.price).toFixed(2)} BYN</strong>
                        <div className="quantity">
                          <button onClick={() => changeQuantity(item.id, item.size, -1)}><Minus size={13}/></button>
                          <span>{item.quantity}</span>
                          <button onClick={() => changeQuantity(item.id, item.size, 1)}><Plus size={13}/></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-total"><span>Итого</span><strong>{total.toFixed(2)} BYN</strong></div>
                <button className="checkout-button" onClick={checkout}>Перейти к заказу в Instagram <ArrowRight size={17}/></button>
                <p className="cart-hint">Текст заказа скопируется. В Instagram останется вставить его в Direct.</p>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
