import { useCallback, useEffect, useMemo, useState } from 'react'
import { categories, demoListings, formatKES } from './data'
import MessagesWorkspace from './Messages.jsx'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || '/api'

function readStoredCart() {
  try {
    return JSON.parse(localStorage.getItem('domora-cart') || '[]')
  } catch (error) {
    console.error('Could not read the saved cart.', error)
    return []
  }
}

function readStoredWishlist() {
  try {
    return JSON.parse(localStorage.getItem('domora-wishlist') || '[]')
  } catch (error) {
    console.error('Could not read the saved wishlist.', error)
    return []
  }
}

function App() {
  const [listings, setListings] = useState(demoListings)
  const [apiState, setApiState] = useState('connecting')
  const [apiReload, setApiReload] = useState(0)
  const [page, setPage] = useState('Home')
  const [query, setQuery] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [category, setCategory] = useState('All')
  const [cart, setCart] = useState(readStoredCart)
  const [wishlist, setWishlist] = useState(readStoredWishlist)
  const [selected, setSelected] = useState(null)
  const [messageListing, setMessageListing] = useState(null)
  const [notice, setNotice] = useState('')
  const [authToken, setAuthToken] = useState(localStorage.getItem('domora-token') || '')
  const [account, setAccount] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('domora-account') || 'null')
    } catch (error) {
      console.error('Could not read the saved account profile.', error)
      return null
    }
  })
  const [showAuth, setShowAuth] = useState(false)

  useEffect(() => {
    let active = true
    const parameters = new URLSearchParams({ per_page: '48' })
    if (searchTerm.trim()) parameters.set('q', searchTerm.trim())
    if (category !== 'All') {
      parameters.set('category', category.toLowerCase().replace(/&/g, '').trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
    }

    fetch(`${API_URL}/listings?${parameters}`)
      .then((response) => {
        if (!response.ok) throw new Error(`Catalog request failed (${response.status}).`)
        return response.json()
      })
      .then((payload) => {
        if (!active) return
        const rows = payload.data || payload
        if (!Array.isArray(rows)) throw new Error('The catalog response is invalid.')
        if (!rows.length && !searchTerm.trim() && category === 'All') {
          setListings(demoListings)
          setApiState('empty')
          return
        }
        setListings(rows.map((item) => ({
          ...item,
          category: item.category?.name || item.category,
          image: item.image_url || item.image,
          seller: item.seller?.business_name || item.seller?.name || item.seller,
          seller_id: item.seller?.id || item.user_id,
        })))
        setApiState('online')
      })
      .catch((error) => {
        if (!active) return
        console.error('DOMORA API is unavailable; displaying clearly labelled sample listings.', error)
        setApiState('demo')
      })
    return () => { active = false }
  }, [apiReload, category, searchTerm])

  useEffect(() => {
    localStorage.setItem('domora-cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    if (!authToken) return undefined
    let active = true
    fetch(`${API_URL}/auth/me`, { headers: { Accept: 'application/json', Authorization: `Bearer ${authToken}` } })
      .then(async (response) => {
        if (response.status === 401) {
          localStorage.removeItem('domora-token')
          localStorage.removeItem('domora-account')
          if (active) {
            setAuthToken('')
            setAccount(null)
            setNotice('Your session expired. Please sign in again.')
          }
          return
        }
        const result = await response.json()
        if (!response.ok) throw new Error(result.message || 'Could not refresh account details.')
        if (active) {
          setAccount(result.user)
          localStorage.setItem('domora-account', JSON.stringify(result.user))
        }
      })
      .catch((error) => {
        console.error('Could not refresh the account session.', error)
        if (active) setNotice('Account services are unavailable right now.')
      })
    return () => { active = false }
  }, [authToken])

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timer)
  }, [notice])

  const filteredListings = useMemo(() => listings.filter((listing) => {
    const matchesCategory = category === 'All' || listing.category === category
    const term = searchTerm.trim().toLowerCase()
    const matchesQuery = !term || `${listing.title} ${listing.category} ${listing.location} ${listing.seller}`.toLowerCase().includes(term)
    return matchesCategory && matchesQuery
  }), [category, listings, searchTerm])

  const goTo = (nextPage) => {
    setPage(nextPage)
    setSelected(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const addToCart = (listing) => {
    if (listing.listing_type !== 'product') {
      setSelected(listing)
      return
    }
    setCart((items) => {
      const current = items.find((item) => item.id === listing.id)
      return current
        ? items.map((item) => item.id === listing.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...items, { ...listing, quantity: 1 }]
    })
    setNotice('Added to your cart')
  }

  const updateQuantity = (id, amount) => setCart((items) => items
    .map((item) => item.id === id ? { ...item, quantity: item.quantity + amount } : item)
    .filter((item) => item.quantity > 0))

  const toggleWishlist = (listing) => {
    setWishlist((items) => {
      const next = items.some((item) => item.id === listing.id)
        ? items.filter((item) => item.id !== listing.id)
        : [...items, listing]
      localStorage.setItem('domora-wishlist', JSON.stringify(next))
      return next
    })
  }

  const handleAuth = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const mode = form.get('mode')
    const payload = {
      email: form.get('email'),
      password: form.get('password'),
    }
    if (mode === 'register') {
      payload.name = form.get('name')
      payload.password_confirmation = form.get('password_confirmation')
    }
    try {
      const response = await fetch(`${API_URL}/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Account request failed.')
      setAuthToken(result.token)
      setAccount(result.user)
      localStorage.setItem('domora-token', result.token)
      localStorage.setItem('domora-account', JSON.stringify(result.user))
      setShowAuth(false)
      setNotice(`Welcome${result.user?.name ? `, ${result.user.name}` : ''}!`)
    } catch (error) {
      setNotice(error.message)
    }
  }

  const logout = async () => {
    try {
      const response = await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}`, Accept: 'application/json' },
      })
      if (!response.ok) throw new Error('Sign-out failed. Please try again.')
      setAuthToken('')
      setAccount(null)
      localStorage.removeItem('domora-token')
      localStorage.removeItem('domora-account')
      setNotice('You have signed out')
    } catch (error) {
      setNotice(error.message)
    }
  }

  const cartTotal = cart.reduce((total, item) => total + Number(item.price) * item.quantity, 0)
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  return (
    <div className="app-shell">
      <div className="utility-bar">
        <span>Kenya-wide shopping & local listings</span>
        <div><button onClick={() => goTo('Contact Us')}>Help centre</button><button onClick={() => goTo('Sell on DOMORA')}>Sell on DOMORA</button></div>
      </div>
      <header className="main-header">
        <button className="wordmark" onClick={() => goTo('Home')} aria-label="DOMORA home"><span className="brand-symbol">D</span><span>DOMORA</span></button>
        <form className="search-form" onSubmit={(event) => { event.preventDefault(); setCategory('All'); setSearchTerm(query); goTo('Shop') }}>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products, property, cars and more" aria-label="Search marketplace" />
          <button type="submit">Search</button>
        </form>
        <div className="header-controls">
          <button className="header-link" onClick={() => setNotice('Delivery is available across Kenya. Select a location at checkout.')}>⌖ <span><small>Deliver to</small><strong>Nairobi</strong></span></button>
          {authToken
            ? <button className="header-link" onClick={logout}>Sign out</button>
            : <button className="header-link" onClick={() => setShowAuth(true)}>♙ <span><small>Welcome</small><strong>Sign in</strong></span></button>}
          <button className="header-link cart-link" onClick={() => goTo('Cart')}>♧ <span><small>My</small><strong>Cart ({cartCount})</strong></span></button>
        </div>
      </header>
      <nav className="main-nav" aria-label="Main navigation">
        {['Home', 'Shop', 'Categories', 'Vehicles', 'Property', 'Services', 'Sell on DOMORA'].map((item) => (
          <button className={page === item ? 'nav-active' : ''} key={item} onClick={() => { setCategory(item === 'Vehicles' || item === 'Property' || item === 'Services' ? item : 'All'); goTo(item) }}>{item}</button>
        ))}
        <div className="nav-more">
          <button onClick={() => goTo('More')}>My DOMORA⌄</button>
          <div className="nav-menu">
            {['My Orders', 'Wishlist', 'Messages', 'Buyer Dashboard', 'Seller Dashboard', 'Admin Dashboard', 'About Us', 'Contact Us'].map((item) => <button key={item} onClick={() => goTo(item)}>{item}</button>)}
          </div>
        </div>
      </nav>

      <main>
        {apiState === 'demo' && <div className="api-notice">Preview mode: showing sample marketplace listings. Start the Laravel API to load live listings and enable accounts. <button className="text-action" onClick={() => setApiReload((attempt) => attempt + 1)}>Retry connection →</button></div>}
        {apiState === 'empty' && <div className="api-notice">No approved seller listings yet. These sample listings are for preview; real purchases become available after sellers are approved and add products.</div>}
        {selected
          ? <ListingDetails listing={selected} onBack={() => setSelected(null)} onAdd={() => addToCart(selected)} onMessage={() => { setMessageListing(selected); goTo('Messages') }} />
          : page === 'Home'
            ? <HomePage listings={filteredListings} setCategory={setCategory} onOpen={setSelected} onAdd={addToCart} onWishlist={toggleWishlist} wishlist={wishlist} onNavigate={goTo} />
            : <WorkspacePage
              page={page}
              messageListing={messageListing}
              listings={filteredListings}
              category={category}
              setCategory={setCategory}
              cart={cart}
              cartTotal={cartTotal}
              wishlist={wishlist}
              token={authToken}
              account={account}
              onOpen={setSelected}
              onAdd={addToCart}
              onWishlist={toggleWishlist}
              onQuantity={updateQuantity}
              onCheckoutComplete={() => setCart([])}
              onNavigate={goTo}
              onNotice={setNotice}
              onAuth={() => setShowAuth(true)}
              apiUrl={API_URL}
            />}
      </main>
      <Footer onNavigate={goTo} />
      {notice && <div className="toast" role="status">{notice}</div>}
      {showAuth && <AuthDialog onClose={() => setShowAuth(false)} onSubmit={handleAuth} />}
    </div>
  )
}

function HomePage({ listings, setCategory, onOpen, onAdd, onWishlist, wishlist, onNavigate }) {
  const dealItems = listings.filter((item) => item.oldPrice).slice(0, 4)
  return (
    <>
      <section className="hero-wrap">
        <aside className="category-rail">
          <h2>Shop by category</h2>
          {categories.map((item) => <button key={item.name} onClick={() => { setCategory(item.name); onNavigate('Categories') }}><span className={`category-icon ${item.color}`}>{item.icon}</span>{item.name}<span className="rail-chevron">›</span></button>)}
        </aside>
        <div className="hero-banner">
          <div className="hero-copy"><span className="kicker">DISCOVER DOMORA</span><h1>Everything you need.<br /><em>All in one marketplace.</em></h1><p>Shop new products, find local services, and discover listings from sellers across Kenya.</p><button className="button-primary" onClick={() => onNavigate('Shop')}>Explore the marketplace <span>→</span></button><div className="hero-trust"><span>✓ Verified sellers</span><span>✓ Buyer protection</span></div></div>
          <div className="hero-photo"><img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=85" alt="Shop and discover on DOMORA" /><div className="hero-sticker"><strong>10</strong><span>ways to<br />find more</span></div></div>
        </div>
        <aside className="trust-rail">
          <div className="trust-card"><span>✓</span><div><strong>Verified sellers</strong><small>Shop with confidence</small></div></div>
          <div className="trust-card"><span>⌖</span><div><strong>Made for Kenya</strong><small>Listings near you</small></div></div>
          <div className="trust-card"><span>◉</span><div><strong>Pay your way</strong><small>M-Pesa, cards & more</small></div></div>
          <button className="seller-promo" onClick={() => onNavigate('Sell on DOMORA')}><strong>Have something to sell?</strong><span>Open your DOMORA shop →</span></button>
        </aside>
      </section>

      <section className="quick-categories content-panel">
        <SectionHeading eyebrow="Explore every possibility" title="One marketplace, many ways to shop" action="All categories" onAction={() => onNavigate('Categories')} />
        <div className="category-grid">{categories.map((item) => <button className="category-tile" key={item.name} onClick={() => { setCategory(item.name); onNavigate('Categories') }}><span className={`category-icon ${item.color}`}>{item.icon}</span><strong>{item.name}</strong></button>)}</div>
      </section>

      <section className="content-panel">
        <SectionHeading eyebrow="Worth a closer look" title="Deals picked for you" action="Shop all deals" onAction={() => onNavigate('Shop')} />
        <ListingGrid listings={dealItems.length ? dealItems : listings.slice(0, 4)} onOpen={onOpen} onAdd={onAdd} onWishlist={onWishlist} wishlist={wishlist} />
      </section>

      <section className="content-panel">
        <SectionHeading eyebrow="More than just shopping" title="Discover what's around you" action="Browse all listings" onAction={() => onNavigate('Shop')} />
        <div className="discovery-grid">
          <DiscoveryCard title="Find your next car" sub="Vehicles from sellers near you" category="Vehicles" image="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=85" onClick={() => { setCategory('Vehicles'); onNavigate('Vehicles') }} />
          <DiscoveryCard title="A place to call home" sub="Homes, apartments and land" category="Property" image="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=85" onClick={() => { setCategory('Property'); onNavigate('Property') }} />
          <DiscoveryCard title="Local skills, real people" sub="Book trusted services" category="Services" image="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=85" onClick={() => { setCategory('Services'); onNavigate('Services') }} />
        </div>
      </section>

      <section className="seller-banner"><div><span className="kicker">FOR BUSINESSES & INDEPENDENT SELLERS</span><h2>Your next customer<br />is already looking.</h2><p>Grow your business with a DOMORA shop, or post a local listing in minutes.</p><button className="button-primary" onClick={() => onNavigate('Sell on DOMORA')}>Start selling on DOMORA →</button></div><div className="seller-banner-art"><span>DOMORA</span><strong>Sell more.<br />Grow locally.</strong></div></section>
    </>
  )
}

function SectionHeading({ eyebrow, title, action, onAction }) {
  return <div className="section-heading"><div><span className="kicker">{eyebrow}</span><h2>{title}</h2></div>{action && <button className="text-action" onClick={onAction}>{action} <span>→</span></button>}</div>
}

function ListingGrid({ listings, onOpen, onAdd, onWishlist, wishlist }) {
  if (!listings.length) return <div className="empty-state">No listings match that search. Try another category or search term.</div>
  return <div className="listing-grid">{listings.map((item) => <ListingCard key={item.id} listing={item} onOpen={onOpen} onAdd={onAdd} onWishlist={onWishlist} saved={wishlist.some((saved) => saved.id === item.id)} />)}</div>
}

function ListingCard({ listing, onOpen, onAdd, onWishlist, saved }) {
  const isClassified = listing.listing_type !== 'product'
  return (
    <article className="listing-card">
      <button className="listing-image" onClick={() => onOpen(listing)} aria-label={`View ${listing.title}`}><img src={listing.image || listing.image_url} alt={listing.title} loading="lazy" /><span className={`listing-type ${isClassified ? 'classified' : ''}`}>{isClassified ? 'DIRECT LISTING' : 'BUY ON DOMORA'}</span><span className="listing-badge">{listing.badge || (listing.is_verified ? 'Verified seller' : 'Local listing')}</span></button>
      <div className="listing-copy"><span className="listing-category">{listing.category}</span><button className="listing-title" onClick={() => onOpen(listing)}>{listing.title}</button><strong className="listing-price">{formatKES(Number(listing.price || 0))}{listing.category === 'Property' && listing.badge?.includes('monthly') ? <small>/mo</small> : null}</strong>{listing.oldPrice && <del>{formatKES(Number(listing.oldPrice))}</del>}<div className="listing-meta"><span>★ {listing.rating || 'New'}</span><span>{listing.location}</span></div>
        <div className="listing-actions"><button className="button-outline" onClick={() => onOpen(listing)}>{isClassified ? 'Contact seller' : 'View details'}</button><button className={`save-button ${saved ? 'saved' : ''}`} onClick={() => onWishlist(listing)} aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}>{saved ? '♥' : '♡'}</button>{!isClassified && <button className="add-button" onClick={() => onAdd(listing)} aria-label="Add to cart">+</button>}</div>
      </div>
    </article>
  )
}

function DiscoveryCard({ title, sub, category, image, onClick }) {
  return <button className="discovery-card" onClick={onClick}><img src={image} alt="" loading="lazy" /><span className="discovery-shade" /><span className="discovery-copy"><small>{category}</small><strong>{title}</strong><span>{sub}</span></span><span className="discovery-arrow">↗</span></button>
}

function makeWhatsAppUrl(phone, title) {
  const digits = String(phone).split('').filter((character) => character >= '0' && character <= '9').join('')
  const message = encodeURIComponent(`Hi, I'm interested in ${title} on DOMORA.`)
  return `https://wa.me/${digits}?text=${message}`
}

function ListingDetails({ listing, onBack, onAdd, onMessage }) {
  const isClassified = listing.listing_type !== 'product'
  return <section className="page-wrap details-page"><button className="back-link" onClick={onBack}>← Back to marketplace</button><div className="details-layout"><div className="details-photo"><img src={listing.image || listing.image_url} alt={listing.title} /></div><div className="details-copy"><span className="kicker">{listing.category} · {isClassified ? 'DIRECT LISTING' : 'DOMORA SHOP'}</span><h1>{listing.title}</h1><div className="rating-line">★ {listing.rating || 'New'} <span>·</span> {listing.location}</div><strong className="details-price">{formatKES(Number(listing.price || 0))}</strong><p>{listing.description || 'Connect directly with this marketplace seller for more details, availability and delivery options.'}</p><div className="seller-proof"><span className="verified-mark">✓</span><span><strong>{listing.seller || 'DOMORA seller'}</strong><small>Seller rating {listing.rating || 'New'} · {listing.location}</small></span></div><div className="details-actions">{isClassified ? <button className="button-primary" onClick={onMessage}>Message seller</button> : <button className="button-primary" onClick={onAdd}>Add to cart · {formatKES(Number(listing.price || 0))}</button>}{listing.contact_phone && <a className="button-outline" href={makeWhatsAppUrl(listing.contact_phone, listing.title)} target="_blank" rel="noreferrer">Message on WhatsApp</a>}<span>Buyer protection · Secure checkout</span></div></div></div></section>
}

function WorkspacePage({ page, messageListing, listings, category, setCategory, cart, cartTotal, wishlist, token, account, onOpen, onAdd, onWishlist, onQuantity, onCheckoutComplete, onNavigate, onNotice, onAuth, apiUrl }) {
  const pageCategory = ['Vehicles', 'Property', 'Services'].includes(page) ? page : null
  const [formBusy, setFormBusy] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [orderResult, setOrderResult] = useState('')
  const [userOrders, setUserOrders] = useState([])
  const [ordersMessage, setOrdersMessage] = useState('')

  useEffect(() => {
    if (!token || !['My Orders', 'Buyer Dashboard'].includes(page)) return undefined

    let active = true
    fetch(`${apiUrl}/orders`, { headers: { Accept: 'application/json', Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.message || 'Could not load your orders.')
        if (active) setUserOrders(result.data || [])
      })
      .catch((error) => {
        console.error('Could not load buyer orders.', error)
        if (active) setOrdersMessage(error.message)
      })
    return () => { active = false }
  }, [apiUrl, page, token])

  if (page === 'Cart') return <section className="page-wrap workspace"><SectionHeading eyebrow="Your basket" title="Shopping cart" /><div className="cart-layout"><div className="cart-lines">{cart.length ? cart.map((item) => <div className="cart-line" key={item.id}><img src={item.image} alt="" /><div><strong>{item.title}</strong><small>{item.seller} · {item.location}</small><span>{formatKES(Number(item.price))}</span></div><div className="quantity-controls"><button onClick={() => onQuantity(item.id, -1)} aria-label="Decrease quantity">−</button><span>{item.quantity}</span><button onClick={() => onQuantity(item.id, 1)} aria-label="Increase quantity">+</button></div></div>) : <div className="empty-state">Your cart is empty. Browse the marketplace to find something you need.</div>}</div><aside className="summary-card"><h3>Order summary</h3><div><span>Subtotal</span><strong>{formatKES(cartTotal)}</strong></div><div><span>Delivery</span><span>Confirm with seller</span></div><div className="summary-total"><span>Total before delivery</span><strong>{formatKES(cartTotal)}</strong></div><button className="button-primary full-width" disabled={!cart.length} onClick={() => onNavigate('Checkout')}>Continue to checkout</button><small>Secure checkout · Buyer protection</small></aside></div></section>

  if (page === 'Checkout') return <section className="page-wrap workspace"><SectionHeading eyebrow="Complete your purchase" title="Checkout" /><div className="checkout-layout"><form className="form-card" onSubmit={async (event) => { event.preventDefault(); setCheckoutError(''); setOrderResult(''); if (!token) { onAuth(); return } setFormBusy(true); try { const form = new FormData(event.currentTarget); const response = await fetch(`${apiUrl}/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ delivery_name: form.get('name'), delivery_phone: form.get('phone'), delivery_address: form.get('address'), payment_method: form.get('payment_method'), items: cart.map((item) => ({ listing_id: item.id, quantity: item.quantity })) }) }); const result = await response.json(); if (!response.ok) throw new Error(result.message || 'Checkout could not be completed.'); setOrderResult(`Order ${result.order?.code || ''} created and awaiting payment. Payment provider setup is required to collect funds.`); onCheckoutComplete() } catch (error) { setCheckoutError(error.message) } finally { setFormBusy(false) } }}><h3>Delivery details</h3><label>Full name<input name="name" required /></label><label>Phone number<input name="phone" type="tel" placeholder="+254 7XX XXX XXX" required /></label><label>Delivery address<input name="address" placeholder="Street, building and town" required /></label><label>Payment method<select name="payment_method" required><option value="mpesa">M-Pesa</option><option value="airtel_money">Airtel Money</option><option value="visa">Visa</option><option value="mastercard">Mastercard</option><option value="bank_transfer">Bank transfer</option></select></label>{checkoutError && <p className="form-error" role="alert">{checkoutError}</p>}{orderResult && <p className="form-success" role="status">{orderResult}</p>}<button className="button-primary" disabled={formBusy || !cart.length}>{formBusy ? 'Processing…' : 'Place order'}</button></form><aside className="summary-card"><h3>Order summary</h3><div><span>Items ({cart.length})</span><strong>{formatKES(cartTotal)}</strong></div><div className="summary-total"><span>Total</span><strong>{formatKES(cartTotal)}</strong></div><small>Payment collection remains unavailable until a provider is configured.</small></aside></div></section>

  if (page === 'Shop' || page === 'Categories' || pageCategory) return <section className="page-wrap workspace"><SectionHeading eyebrow={pageCategory ? 'Browse local listings' : 'The DOMORA marketplace'} title={pageCategory || page} /><div className="filter-row"><div className="category-pills"><button className={category === 'All' ? 'selected' : ''} onClick={() => { setCategory('All'); onNavigate('Shop') }}>All</button>{categories.map((item) => <button className={category === item.name ? 'selected' : ''} key={item.name} onClick={() => { setCategory(item.name); onNavigate(['Vehicles', 'Property', 'Services'].includes(item.name) ? item.name : 'Shop') }}>{item.name}</button>)}</div><span>{listings.length} listings</span></div><ListingGrid listings={pageCategory ? listings.filter((item) => item.category === pageCategory) : listings} onOpen={onOpen} onAdd={onAdd} onWishlist={onWishlist} wishlist={wishlist} /></section>

  if (page === 'Wishlist') return <section className="page-wrap workspace"><SectionHeading eyebrow="Saved for later" title="Your wishlist" /><ListingGrid listings={wishlist} onOpen={onOpen} onAdd={onAdd} onWishlist={onWishlist} wishlist={wishlist} /></section>

  if (page === 'Sell on DOMORA' || page === 'Seller Dashboard') return <SellerWorkspace token={token} role={account?.role} apiUrl={apiUrl} listings={listings} onAuth={onAuth} onNotice={onNotice} />

  if (page === 'Buyer Dashboard' || page === 'My Orders') return <section className="page-wrap workspace"><SectionHeading eyebrow="Your marketplace account" title={page} /><div className="dashboard-grid"><div className="dashboard-card"><span className="dashboard-icon">▣</span><h3>Track your purchases</h3><p>View your orders, delivery progress and payment status in one place.</p><button className="button-outline" onClick={() => token ? onNavigate('My Orders') : onAuth()}>{token ? 'View my orders' : 'Sign in to view orders'}</button></div><div className="dashboard-card"><span className="dashboard-icon">♡</span><h3>Saved listings</h3><p>Keep track of products, homes and services you are interested in.</p><button className="button-outline" onClick={() => onNavigate('Wishlist')}>Open wishlist ({wishlist.length})</button></div></div>{page === 'My Orders' && <section className="seller-listings"><SectionHeading eyebrow="Purchase history" title="My Orders" />{ordersMessage && <p className="form-error" role="alert">{ordersMessage}</p>}{userOrders.length ? <div className="order-list">{userOrders.map((order) => <article className="order-card" key={order.id}><div><strong>{order.code}</strong><small>{String(order.created_at || '').slice(0, 10)}</small></div><span className="order-status">{order.status.replaceAll('_', ' ')}</span><strong>{formatKES(Number(order.total))}</strong><span>{order.items?.length || 0} items</span></article>)}</div> : <div className="empty-state">{token ? 'Your orders will appear here after you place your first order.' : 'Sign in to view your orders.'}</div>}</section>}</section>

  if (page === 'Messages') return <MessagesWorkspace token={token} account={account} apiUrl={apiUrl} initialListing={messageListing} onAuth={onAuth} />

  if (page === 'Admin Dashboard') return <AdminWorkspace token={token} apiUrl={apiUrl} onAuth={onAuth} />

  if (page === 'About Us' || page === 'Contact Us' || page === 'More') return <section className="page-wrap workspace"><SectionHeading eyebrow="A marketplace for Kenya" title={page === 'More' ? 'My DOMORA' : page} /><div className="dashboard-card long-copy"><p>DOMORA brings online shopping and local classifieds together. Find products from businesses, discover property and vehicles, explore farm listings, and connect with service providers across Kenya.</p><p>Our goal is to make local discovery convenient while helping buyers make informed decisions. Look for verified seller details and use the platform's buyer-protection tools when available.</p>{page === 'Contact Us' && <p>For customer support, email <a href="mailto:support@domora.co.ke">support@domora.co.ke</a>.</p>}</div></section>

  return <section className="page-wrap workspace"><SectionHeading eyebrow="Explore DOMORA" title={page} /><ListingGrid listings={listings} onOpen={onOpen} onAdd={onAdd} onWishlist={() => onNotice('Saved.')} wishlist={wishlist} /></section>
}

function SellerWorkspace({ token, role, apiUrl, listings, onAuth, onNotice }) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [sellerListings, setSellerListings] = useState([])
  const [dashboardError, setDashboardError] = useState('')
  const isSeller = role === 'seller'

  useEffect(() => {
    if (!token || !isSeller) return undefined
    let active = true
    fetch(`${apiUrl}/seller/dashboard`, { headers: { Accept: 'application/json', Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.message || 'Could not load seller dashboard.')
        if (active) setSellerListings(result.listings?.data || [])
      })
      .catch((requestError) => {
        console.error('Could not load seller dashboard.', requestError)
        if (active) setDashboardError(requestError.message)
      })
    return () => { active = false }
  }, [apiUrl, isSeller, token])

  const submitForm = async (event, endpoint, payload, successMessage) => {
    const formElement = event.currentTarget
    event.preventDefault()
    setError('')
    setSuccess('')
    if (!token) {
      onAuth()
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch(`${apiUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Your request could not be completed.')
      setSuccess(result.message || successMessage)
      if (endpoint === '/listings') formElement.reset()
    } catch (requestError) {
      setError(requestError.message)
      onNotice(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-wrap workspace">
      <SectionHeading eyebrow="Grow your business" title="Sell on DOMORA" />
      <div className="seller-workspace-grid">
        <div className="dashboard-card">
          <span className="kicker">REACH CUSTOMERS ACROSS KENYA</span>
          <h2>Open your DOMORA shop</h2>
          <p>List products for online checkout, or post a local classified for property, vehicles and more.</p>
          <ul className="seller-benefits">
            <li>✓ One account for products and local listings</li>
            <li>✓ Manage inventory and seller profile</li>
            <li>✓ Connect directly with interested buyers</li>
            <li>✓ Accept popular Kenyan payment methods after setup</li>
          </ul>
        </div>
        {isSeller ? (
          <form className="form-card" onSubmit={(event) => {
            const form = new FormData(event.currentTarget)
            submitForm(event, '/listings', {
              title: form.get('title'),
              description: form.get('description'),
              category_id: Number(form.get('category_id')),
              listing_type: form.get('listing_type'),
              price: Number(form.get('price')),
              location: form.get('location'),
              contact_phone: form.get('contact_phone') || null,
              image_url: form.get('image_url') || null,
            }, 'Listing submitted for review.')
          }}>
            <h3>Create a listing</h3>
            <label>Listing title<input name="title" required maxLength="160" /></label>
            <label>Category<select name="category_id" required><option value="">Choose category</option>{categories.map((item, index) => <option value={index + 1} key={item.name}>{item.name}</option>)}</select></label>
            <label>Listing type<select name="listing_type" required><option value="product">Product · buy on DOMORA</option><option value="classified">Classified · contact seller</option><option value="service">Service</option></select></label>
            <label>Price (KES)<input name="price" type="number" min="0" step="1" required /></label>
            <label>Location<input name="location" placeholder="Town or county" required /></label>
            <label>WhatsApp / contact number<input name="contact_phone" type="tel" placeholder="+254 7XX XXX XXX" /></label>
            <label>Image URL (optional)<input name="image_url" type="url" /></label>
            <label>Description<textarea name="description" rows="3" maxLength="5000" /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            {success && <p className="form-success" role="status">{success}</p>}
            <button className="button-primary" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit for review'}</button>
          </form>
        ) : (
          <form className="form-card" onSubmit={(event) => {
            const form = new FormData(event.currentTarget)
            submitForm(event, '/seller/applications', {
              business_name: form.get('business_name'),
              phone: form.get('phone'),
              business_description: form.get('business_description'),
            }, 'Seller application submitted for review.')
          }}>
            <h3>{token ? 'Apply to become a seller' : 'Create an account to apply'}</h3>
            <label>Business name<input name="business_name" required maxLength="160" /></label>
            <label>Business phone<input name="phone" required placeholder="+254 7XX XXX XXX" /></label>
            <label>What do you sell?<textarea name="business_description" rows="3" maxLength="2000" /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            {success && <p className="form-success" role="status">{success}</p>}
            <button className="button-primary" disabled={submitting}>{submitting ? 'Submitting…' : token ? 'Submit seller application' : 'Sign in or create an account'}</button>
          </form>
        )}
      </div>
      <section className="seller-listings">
        <SectionHeading eyebrow="Your shop" title="Seller dashboard" />
        {dashboardError && <p className="form-error" role="alert">{dashboardError}</p>}
        {isSeller && sellerListings.length > 0
          ? <div className="seller-listing-rows">{sellerListings.map((item) => <div className="seller-listing-row" key={item.id}><strong>{item.title}</strong><span>{formatKES(Number(item.price))}</span><span className={`order-status ${item.status}`}>{item.status}</span></div>)}</div>
          : <div className="empty-state">
            {isSeller ? 'No listings yet. Create your first listing above.' : token ? 'Your seller application is pending review. Seller tools unlock after approval.' : 'Create an account and apply to manage products and sales.'}
            <br />
            <button className="text-action" onClick={() => token && isSeller ? onNotice('Your seller dashboard has been refreshed.') : onAuth()}>{token && isSeller ? 'Refresh seller dashboard →' : 'Sign in to continue →'}</button>
          </div>}
        <small>Marketplace listings shown in preview: {listings.length}</small>
      </section>
    </section>
  )
}

function AdminWorkspace({ token, apiUrl, onAuth }) {
  const [dashboard, setDashboard] = useState(null)
  const [error, setError] = useState('')

  const fetchDashboard = useCallback(async () => {
    if (!token) return null
    const response = await fetch(`${apiUrl}/admin/dashboard`, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.message || 'Could not load admin dashboard.')
    return result
  }, [apiUrl, token])

  useEffect(() => {
    let active = true
    fetchDashboard()
      .then((result) => {
        if (active && result) setDashboard(result)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
    return () => { active = false }
  }, [fetchDashboard])

  const approve = async (endpoint) => {
    try {
      const response = await fetch(`${apiUrl}${endpoint}`, {
        method: 'PATCH',
        headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Approval failed.')
      const refreshedDashboard = await fetchDashboard()
      if (refreshedDashboard) setDashboard(refreshedDashboard)
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const applications = dashboard?.pending_seller_applications?.data || []
  const pendingListings = dashboard?.pending_listings?.data || []

  return <section className="page-wrap workspace">
    <SectionHeading eyebrow="Marketplace management" title="Admin Dashboard" />
    {!token && <div className="api-notice">Sign in with an administrator account to review listings and sellers. <button className="text-action" onClick={onAuth}>Sign in →</button></div>}
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="dashboard-grid">
      <div className="dashboard-card"><h3>Pending listings ({pendingListings.length})</h3>{pendingListings.length ? pendingListings.map((item) => <div className="seller-listing-row" key={item.id}><span>{item.title}<small>{item.seller?.name} · {item.category?.name}</small></span><button className="button-outline" onClick={() => approve(`/admin/listings/${item.id}/approve`)}>Approve</button></div>) : <p>No pending listings to review.</p>}</div>
      <div className="dashboard-card"><h3>Seller applications ({applications.length})</h3>{applications.length ? applications.map((application) => <div className="seller-listing-row" key={application.id}><span>{application.business_name}<small>{application.user?.email} · {application.phone}</small></span><button className="button-outline" onClick={() => approve(`/admin/sellers/${application.id}/approve`)}>Approve</button></div>) : <p>No pending seller applications.</p>}</div>
      <div className="dashboard-card"><h3>Orders & payments</h3><p>Orders can be placed and tracked. Payment collection is disabled until the payment providers are configured.</p></div>
    </div>
  </section>
}

function AuthDialog({ onClose, onSubmit }) {
  const [mode, setMode] = useState('login')
  return <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}><form className="auth-dialog form-card" onSubmit={onSubmit}><button type="button" className="modal-close" onClick={onClose} aria-label="Close">×</button><span className="kicker">WELCOME TO DOMORA</span><h2>{mode === 'login' ? 'Sign in to your account' : 'Create your account'}</h2>{mode === 'register' && <label>Full name<input name="name" autoComplete="name" required /></label>}<label>Email address<input name="email" type="email" autoComplete="email" required /></label><label>Password<input name="password" type="password" minLength="8" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required /></label>{mode === 'register' && <label>Confirm password<input name="password_confirmation" type="password" minLength="8" autoComplete="new-password" required /></label>}<input type="hidden" name="mode" value={mode} /><button className="button-primary" type="submit">{mode === 'login' ? 'Sign in' : 'Create account'}</button><button type="button" className="text-action auth-switch" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'New to DOMORA? Create an account' : 'Already registered? Sign in'}</button><small>Seller tools and buyer accounts are available after authentication.</small></form></div>
}

function Footer({ onNavigate }) {
  return <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><button className="wordmark" onClick={() => onNavigate('Home')}><span className="brand-symbol">D</span><span>DOMORA</span></button><p>Everything you need. All in one marketplace.</p><small>Built for buyers and sellers across Kenya.</small></div><div><strong>Marketplace</strong>{['Shop', 'Categories', 'Vehicles', 'Property', 'Services'].map((item) => <button key={item} onClick={() => onNavigate(item)}>{item}</button>)}</div><div><strong>Your account</strong>{['My Orders', 'Wishlist', 'Messages', 'Buyer Dashboard'].map((item) => <button key={item} onClick={() => onNavigate(item)}>{item}</button>)}</div><div><strong>Sell with us</strong>{['Sell on DOMORA', 'Seller Dashboard', 'About Us', 'Contact Us'].map((item) => <button key={item} onClick={() => onNavigate(item)}>{item}</button>)}</div></div><div className="footer-bottom"><span>© DOMORA Marketplace</span><span>Kenyan Shilling · KSh</span><span>Payments: M-Pesa · Airtel Money · Visa · Mastercard · Bank transfer</span></div></footer>
}

export default App
