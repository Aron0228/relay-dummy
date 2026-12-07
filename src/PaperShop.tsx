import { useState } from 'react'
import type { FormEvent } from 'react'

const products = [
  { id: 'planner', name: 'Weekly Planner', detail: '52 undated pages, A5', price: 18, available: true, color: '#c4cbd7' },
  { id: 'pens', name: 'Brass Pen Set', detail: 'Two refillable ballpoints', price: 24, available: true, color: '#dfc8a9' },
  { id: 'journal', name: 'Linen Journal', detail: 'Hardbound, 192 ruled pages', price: 32, available: true, color: '#b7c8b7' },
  { id: 'cards', name: 'Index Cards', detail: 'A box of 100 lined cards', price: 12, available: false, color: '#e4bfb9' },
  { id: 'desk', name: 'Desk Set', detail: 'Letter tray and pencil cup', price: 50, available: true, color: '#d3c3da' },
]

function euros(amount: number) {
  return `€${amount.toFixed(2)}`
}

export default function PaperShop() {
  const [query, setQuery] = useState('')
  const [stockOnly, setStockOnly] = useState(false)
  const [sort, setSort] = useState('featured')
  const [cart, setCart] = useState<Record<string, number>>({})
  const [coupon, setCoupon] = useState('')
  const [couponMessage, setCouponMessage] = useState('')
  const [receipt, setReceipt] = useState<{ items: number, total: number }>()

  const searchTerm = query.trim().toLowerCase()
  const visible = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm)
    && (!stockOnly || !product.available),
  )
  if (sort === 'low' || sort === 'high') {
    visible.sort((left, right) => left.price - right.price)
  }

  const lines = products.filter((product) => cart[product.id] > 0)
  const count = lines.reduce((sum, product) => sum + cart[product.id], 0)
  const subtotal = lines.reduce((sum, product) => sum + product.price * cart[product.id], 0)
  const shipping = subtotal > 50 || subtotal === 0 ? 0 : 6
  const total = subtotal + shipping

  function setQuantity(id: string, quantity: number) {
    setReceipt(undefined)
    setCart((current) => ({ ...current, [id]: Math.max(0, quantity) }))
  }

  function applyCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setCouponMessage(coupon.trim().toUpperCase() === 'MARGIN10' ? '10% discount applied.' : 'That discount code is unavailable.')
  }

  return (
    <div className="paper">
      <header className="masthead">
        <div className="bar"><span className="brand">Margin Goods</span><a href="#basket">Basket ({count})</a></div>
      </header>
      <main className="shell shop-layout">
        <section>
          <h1>Paper &amp; desk</h1>
          <div className="toolbar">
            <label>Search products<input value={query} onChange={(event) => setQuery(event.target.value)} type="search" /></label>
            <label>Sort by<select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select></label>
            <label className="check"><input type="checkbox" checked={stockOnly} onChange={(event) => setStockOnly(event.target.checked)} />In stock only</label>
          </div>
          <div className="grid">
            {visible.map((product) => (
              <article className="panel product" key={product.id}>
                <div className="product-band" style={{ backgroundColor: product.color }} />
                <h2>{product.name}</h2>
                <p className="muted">{product.detail}</p>
                <div className="row spread">
                  <strong>{euros(product.price)}</strong>
                  {product.available ? (
                    <button type="button" aria-label={`Add ${product.name} to basket`} onClick={() => setQuantity(product.id, (cart[product.id] ?? 0) + 1)}>Add to basket</button>
                  ) : <span>Sold out</span>}
                </div>
              </article>
            ))}
            {!visible.length && <p>No products found.</p>}
          </div>
        </section>
        <aside className="panel basket" id="basket" aria-labelledby="basket-title">
          <h2 id="basket-title">Basket</h2>
          {receipt && (
            <div className="notice" role="status">
              <strong>Order confirmed</strong>
              <p>{receipt.items} {receipt.items === 1 ? 'item' : 'items'} · {euros(receipt.total)}</p>
            </div>
          )}
          {lines.length ? (
            <>
              <ul className="item-list">
                {lines.map((product) => (
                  <li key={product.id}>
                    <strong>{product.name}</strong>
                    <div className="row quantity">
                      <button type="button" className="secondary" aria-label={`Decrease ${product.name} quantity`} onClick={() => setQuantity(product.id, cart[product.id] - 1)}>−</button>
                      <span>{cart[product.id]}</span>
                      <button type="button" className="secondary" aria-label={`Increase ${product.name} quantity`} onClick={() => setQuantity(product.id, cart[product.id] + 2)}>+</button>
                    </div>
                    <button type="button" className="text-button" aria-label={`Remove ${product.name}`} onClick={() => setQuantity(product.id, 0)}>Remove</button>
                  </li>
                ))}
              </ul>
              <form className="stack" onSubmit={applyCoupon}>
                <label>Discount code<input value={coupon} onChange={(event) => setCoupon(event.target.value)} required /></label>
                <button className="secondary" type="submit">Apply code</button>
                {couponMessage && <p role="status">{couponMessage}</p>}
              </form>
              <dl className="details">
                <dt>Subtotal</dt><dd>{euros(subtotal)}</dd>
                <dt>Shipping</dt><dd>{euros(shipping)}</dd>
                <dt>Total</dt><dd><strong>{euros(total)}</strong></dd>
              </dl>
              <button type="button" onClick={() => {
                setReceipt({ items: lines.length, total })
                setCart({})
                setCoupon('')
                setCouponMessage('')
              }}>Place order</button>
            </>
          ) : <p>Your basket is empty.</p>}
          <p className="muted">Free shipping on orders of €50 or more.</p>
        </aside>
      </main>
    </div>
  )
}
