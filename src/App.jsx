import { useEffect, useState } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useNavigate, useParams, useLocation } from 'react-router-dom'
import { ArrowRight, Menu, X, ShoppingBag, Minus, Plus, Trash2, MessageCircle, ChevronLeft } from 'lucide-react'
import { CartProvider, useCart } from './context/CartContext'
import { products, formatPrice } from './data/products'
import './App.css'

const whatsappNumber = '221764485080'

function Navbar() {
  const [open, setOpen] = useState(false)
  const { count, setCartOpen } = useCart()
  const links = [['Accueil','/'],['Boutique','/boutique'],['T-shirts','/boutique/T-shirts'],['Casquettes','/boutique/Casquettes'],['Sandales','/boutique/Sandales']]
  return <header className="navbar">
    <Link className="brand" to="/" aria-label="KING BABA accueil"><img src="/assets/brand/logoKingBaba.png" alt="KING BABA" /></Link>
    <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Ouvrir le menu">{open ? <X/> : <Menu/>}</button>
    <nav className={open ? 'nav-links open' : 'nav-links'}>{links.map(([label,to]) => <NavLink key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>)}</nav>
    <button className="cart-button" onClick={() => setCartOpen(true)} aria-label="Ouvrir le panier"><ShoppingBag/><span>{count}</span></button>
  </header>
}

function Home() {
  const navigate = useNavigate()
  const [heroIndex,setHeroIndex] = useState(0)
  const heroSlides = [
    ['/assets/products/tshirt-navy-front.png','T-shirt Lion Royal Navy'],
    ['/assets/products/tshirt-white-front.png','T-shirt Lion Royal Sénégal'],
    ['/assets/products/tshirt-yellow-front.png','T-shirt Crown Gold'],
    ['/assets/products/tshirt-black-front.png','T-shirt Lion Royal Noir'],
    ['/assets/products/tshirt-bordeaux-front.png','T-shirt Lion Bordeaux']
  ]
  useEffect(() => {
    const timer = window.setInterval(() => setHeroIndex(index => (index + 1) % heroSlides.length), 4000)
    return () => window.clearInterval(timer)
  }, [heroSlides.length])
  const categories = [
    ['T-shirts','tshirt-crown','T-shirts'],['Casquettes','cap-black','Casquettes'],['Sandales','sandals-blue','Sandales']
  ]
  return <>
    <section className="hero-section">
      <div className="hero-copy">
        <p className="eyebrow">NOUVELLE COLLECTION · 2027</p>
        <h1>KING BABA</h1>
        <h2>WEAR YOUR CROWN.</h2>
        <p className="hero-lead">Une marque de style, de caractère et d’identité.</p>
        <div className="hero-actions"><button className="button bordeaux" onClick={() => document.querySelector('#collection')?.scrollIntoView({behavior:'smooth'})}>DÉCOUVRIR LA COLLECTION <ArrowRight/></button><button className="button ghost" onClick={() => navigate('/boutique')}>EXPLORER LA BOUTIQUE</button></div>
      </div>
      <div className="hero-visual"><div className="hero-crown"></div>{heroSlides.map(([image,alt],index) => { const offset = index - heroIndex; return <img key={image} className={`hero-slide ${offset === 0 ? 'active' : offset > 0 ? 'next' : 'previous'}`} src={image} alt={alt} loading="eager"/> })}<div className="hero-dots">{heroSlides.map((slide,index) => <button key={slide[0]} className={index === heroIndex ? 'active' : ''} onClick={() => setHeroIndex(index)} aria-label={`Voir ${slide[1]}`}/>)}</div></div>
    </section>
    <section className="category-section" id="collection"><div className="section-heading"><p>LA COLLECTION</p><h2>Choisis ta couronne</h2></div>
      <div className="category-grid">{categories.map(([name,id,filter]) => { const product = products.find(p => p.id === id); return <button className="category-card" key={name} onClick={() => { navigate(`/boutique/${encodeURIComponent(filter)}`); window.scrollTo({ top: 0, behavior: 'instant' }) }}><img src={product.imageFront || product.imageBack} alt={name}/><span><b>{name}</b><em>Découvrir <ArrowRight/></em></span></button> })}</div>
    </section>
    <section className="featured-section"><div className="section-heading"><p>NOS ESSENTIELS</p><h2>Pièces remarquables</h2></div><ProductGrid items={products.filter(p => p.featured).slice(0,8)}/></section>
  </>
}

function ProductGrid({ items }) {
  return <div className="product-grid">{items.map(product => <ProductCard product={product} key={product.id}/>)}</div>
}

function ProductCard({ product }) {
  const navigate = useNavigate()
  const { addItem } = useCart()
  const quickAdd = () => addItem(product, { color: product.colors[0], size: product.category === 'T-shirts' ? 'M' : product.sizes[0], quantity:1 })
  return <article className="product-card">
    <button className="product-image" onClick={() => navigate(`/produit/${product.id}${product.category === 'T-shirts' ? '?view=back' : ''}`)} aria-label={`Voir ${product.name}`}><img src={product.imageFront || product.imageBack} alt={product.name} loading="lazy"/><span className="stock">{product.stock > 0 ? 'EN STOCK' : 'INDISPONIBLE'}</span></button>
    <div className="product-info"><p>{product.category}</p><h3>{product.name}</h3><div className="product-bottom"><strong>{formatPrice(product.price)}</strong><button onClick={quickAdd} aria-label={`Ajouter ${product.name}`}><Plus/></button></div><button className="view-button" onClick={() => navigate(`/produit/${product.id}${product.category === 'T-shirts' ? '?view=back' : ''}`)}>VOIR LE PRODUIT</button></div>
  </article>
}

function Shop() {
  const { category } = useParams()
  const navigate = useNavigate()
  const valid = ['Tous','T-shirts','Casquettes','Sandales']
  const active = valid.includes(category) ? category : 'Tous'
  const items = active === 'Tous' ? products : products.filter(p => p.category === active)
  const selectCategory = name => navigate(name === 'Tous' ? '/boutique' : `/boutique/${encodeURIComponent(name)}`)
  return <main className="shop-page"><div className="shop-title"><p>BOUTIQUE KING BABA</p><h1>{active === 'Tous' ? 'Toutes les pièces' : active}</h1></div><div className="filter-bar">{valid.map(name => <button className={active === name ? 'active' : ''} onClick={() => selectCategory(name)} key={name}>{name}</button>)}</div><ProductGrid items={items}/></main>
}

function ProductFlip({ product, startOnBack = false }) {
  const [back,setBack] = useState(false)
  useEffect(() => {
    if (!startOnBack || !product.imageBack) return
    const timer = window.setTimeout(() => setBack(true), 180)
    return () => window.clearTimeout(timer)
  }, [startOnBack, product.imageBack])
  if (!product.imageFront && product.imageBack) return <div className="single-view"><img src={product.imageBack} alt={`${product.name} dos`}/></div>
  if (!product.imageBack) return <div className="single-view"><img src={product.imageFront} alt={product.name}/></div>
  return <div className="flip-wrap"><div className={back ? 'flip-stage flipped' : 'flip-stage'} onClick={() => setBack(!back)}><div className="flip-face front"><img src={product.imageFront} alt={`${product.name} devant`}/></div><div className="flip-face reverse"><img src={product.imageBack} alt={`${product.name} dos`}/></div></div><div className="flip-controls"><button className={!back ? 'active' : ''} onClick={() => setBack(false)}>DEVANT</button><button className={back ? 'active' : ''} onClick={() => setBack(true)}>DOS</button></div></div>
}

function ProductDetails() {
  const { id } = useParams()
  const location = useLocation()
  const product = products.find(item => item.id === id)
  const [color,setColor] = useState(product?.colors[0] || '')
  const [size,setSize] = useState(product?.category === 'T-shirts' ? 'M' : product?.sizes[0] || '')
  const [quantity,setQuantity] = useState(1)
  const { addItem } = useCart()
  if (!product) return <main className="shop-page"><h1>Produit introuvable</h1></main>
  const buyNow = () => {
    addItem(product,{color,size,quantity})
  }
  const startOnBack = product?.category === 'T-shirts' && new URLSearchParams(location.search).get('view') === 'back'
  const directWhatsApp = () => {
    const text = `Bonjour KING BABA,\nJe souhaite commander:\n• ${product.name}\n• Taille: ${size}\n• Couleur: ${color}\n• Quantité: ${quantity}\n• Prix unitaire: ${formatPrice(product.price)}\n• Total: ${formatPrice(product.price * quantity)}\nMerci de confirmer la disponibilité.`
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`,'_blank','noopener,noreferrer')
  }
  return <main className="details-page"><button className="back-link" onClick={() => history.back()}><ChevronLeft/> RETOUR</button><div className="details-grid"><div className="details-media"><ProductFlip product={product} startOnBack={startOnBack}/></div><div className="details-copy"><p className="eyebrow">{product.category}</p><h1>{product.name}</h1><strong className="detail-price">{formatPrice(product.price)}</strong><p className="description">{product.description}</p><fieldset><legend>Couleur</legend><div className="swatches">{product.colors.map(value => <button key={value} className={color === value ? 'selected' : ''} onClick={() => setColor(value)}>{value}</button>)}</div></fieldset>{product.category !== 'Casquettes' && <fieldset><legend>Tailles</legend><div className="sizes">{product.sizes.filter(Boolean).map(value => <button key={value} className={size === value ? 'selected' : ''} onClick={() => setSize(value)}>{value}</button>)}</div></fieldset>}<fieldset><legend>Quantité</legend><div className="quantity"><button onClick={() => setQuantity(Math.max(1,quantity-1))}><Minus/></button><span>{quantity}</span><button onClick={() => setQuantity(quantity+1)}><Plus/></button></div></fieldset><button className="button black add-button" onClick={buyNow}>AJOUTER AU PANIER</button><button className="button whatsapp" onClick={directWhatsApp}><MessageCircle/> COMMANDER SUR WHATSAPP</button></div></div></main>
}

function CartDrawer() {
  const { items,total,cartOpen,setCartOpen,updateQuantity,removeItem } = useCart()
  const navigate = useNavigate()
  return <><div className={cartOpen ? 'drawer-backdrop visible' : 'drawer-backdrop'} onClick={() => setCartOpen(false)}></div><aside className={cartOpen ? 'cart-drawer open' : 'cart-drawer'} aria-hidden={!cartOpen}><div className="drawer-head"><h2>Votre panier</h2><button onClick={() => setCartOpen(false)}><X/></button></div>{items.length === 0 ? <div className="empty-cart"><ShoppingBag/><h3>Votre panier est vide</h3><p>Découvrez les pièces KING BABA.</p><button className="button black" onClick={() => {setCartOpen(false); navigate('/boutique')}}>CONTINUER MES ACHATS</button></div> : <><div className="cart-items">{items.map(item => <div className="cart-item" key={item.key}><img src={item.product.imageFront} alt=""/><div><h3>{item.product.name}</h3><p>{item.color}{item.size !== 'Unique' ? ` · ${item.size}` : ''}</p><strong>{formatPrice(item.product.price)}</strong><div className="cart-controls"><button onClick={() => updateQuantity(item.key,item.quantity-1)}><Minus/></button><span>{item.quantity}</span><button onClick={() => updateQuantity(item.key,item.quantity+1)}><Plus/></button><button className="remove" onClick={() => removeItem(item.key)}><Trash2/></button></div></div></div>)}</div><div className="cart-footer"><div><span>Total</span><strong>{formatPrice(total)}</strong></div><button className="button gold" onClick={() => {setCartOpen(false); navigate('/checkout')}}>FINALISER MA COMMANDE</button></div></>}</aside></>
}

function Checkout() {
  const { items,total } = useCart()
  const navigate = useNavigate()
  const [form,setForm] = useState({name:'',phone:'',city:'',address:'',delivery:'Livraison à domicile',notes:'',confirm:false})
  const [error,setError] = useState('')
  const update = e => setForm({...form,[e.target.name]:e.target.type === 'checkbox' ? e.target.checked : e.target.value})
  const submit = e => {
    e.preventDefault()
    if (!form.name || !form.phone || !form.city || !form.address || !form.confirm) { setError('Veuillez remplir tous les champs obligatoires et confirmer vos informations.'); return }
    const lines = items.map(item => `• ${item.product.name}\n• Taille: ${item.size}\n• Couleur: ${item.color}\n• Quantité: ${item.quantity}\n• Prix unitaire: ${formatPrice(item.product.price)}\n• Sous-total: ${formatPrice(item.product.price * item.quantity)}`).join('\n')
    const text = `Bonjour KING BABA,\nJe souhaite confirmer ma commande.\n\nCLIENT :\nNom : ${form.name}\nTéléphone : ${form.phone}\nVille : ${form.city}\nAdresse : ${form.address}\nLivraison : ${form.delivery}\nInstructions : ${form.notes || 'Aucune'}\n\nMA COMMANDE :\n${lines}\n\nTOTAL : ${formatPrice(total)}\nMerci de confirmer la disponibilité et les modalités de livraison.`
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`,'_blank','noopener,noreferrer')
  }
  if (!items.length) return <main className="checkout-page"><div className="empty-cart"><ShoppingBag/><h1>Panier vide</h1><button className="button black" onClick={() => navigate('/boutique')}>CONTINUER MES ACHATS</button></div></main>
  return <main className="checkout-page"><button className="back-link" onClick={() => navigate('/boutique')}><ChevronLeft/> RETOUR À LA BOUTIQUE</button><div className="checkout-grid"><form onSubmit={submit}><p className="eyebrow">DERNIÈRE ÉTAPE</p><h1>Vos informations</h1>{error && <div className="form-error">{error}</div>}<label>Nom complet *<input name="name" value={form.name} onChange={update} required/></label><label>Numéro de téléphone *<input name="phone" type="tel" value={form.phone} onChange={update} required/></label><div className="field-row"><label>Ville ou commune *<input name="city" value={form.city} onChange={update} required/></label><label>Moyen de livraison<select name="delivery" value={form.delivery} onChange={update}><option>Livraison à domicile</option><option>Retrait en boutique</option><option>Livraison en point relais</option></select></label></div><label>Adresse de livraison *<input name="address" value={form.address} onChange={update} required/></label><label>Instructions complémentaires<textarea name="notes" value={form.notes} onChange={update}/></label><label className="check"><input name="confirm" type="checkbox" checked={form.confirm} onChange={update}/><span>Je confirme que les informations et articles sont corrects.</span></label><button className="button whatsapp confirm-button" type="submit"><MessageCircle/> CONFIRMER MA COMMANDE SUR WHATSAPP</button></form><aside className="order-summary"><h2>Résumé de la commande</h2>{items.map(item => <div className="summary-item" key={item.key}><img src={item.product.imageFront} alt=""/><div><h3>{item.product.name}</h3><p>{item.color}{item.size !== 'Unique' ? ` · ${item.size}` : ''} · Qté {item.quantity}</p></div><strong>{formatPrice(item.product.price * item.quantity)}</strong></div>)}<div className="summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></div></aside></div></main>
}

function Footer() {
  return <footer><div className="footer-brand"><img src="/assets/brand/logoKingBaba.png" alt="KING BABA"/><p>Une marque de style, de caractère et d’identité. Wear your crown.</p></div><div><h3>Navigation</h3><Link to="/">Accueil</Link><Link to="/boutique">Boutique</Link><Link to="/checkout">Ma commande</Link></div><div><h3>Catégories</h3><Link to="/boutique/T-shirts">T-shirts</Link><Link to="/boutique/Casquettes">Casquettes</Link><Link to="/boutique/Sandales">Sandales</Link></div><div><h3>Contact</h3><a href="https://wa.me/221764485080" target="_blank" rel="noreferrer">WhatsApp: +221 76 448 50 80</a><div className="socials"><span>Instagram</span><span>Facebook</span></div></div><div className="copyright">© 2026 KING BABA · Tous droits réservés</div></footer>
}

function AppLayout() {
  return <><Navbar/><CartDrawer/><Routes><Route path="/" element={<Home/>}/><Route path="/boutique" element={<Shop/>}/><Route path="/boutique/:category" element={<Shop/>}/><Route path="/produit/:id" element={<ProductDetails/>}/><Route path="/checkout" element={<Checkout/>}/></Routes><Footer/><a className="floating-whatsapp" href="https://wa.me/221764485080" target="_blank" rel="noreferrer" aria-label="Contacter KING BABA sur WhatsApp"><MessageCircle/></a></>
}

export default function App() { return <BrowserRouter><CartProvider><AppLayout/></CartProvider></BrowserRouter> }
