import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  asset, bagCount, changeBag, collectionProducts, featured, filterProducts, information,
  readSaved, saveItems, socials, toggleFavorite, viewTitle,
} from "../shared/storefront";

function Storefront() {
  const [query, setQuery] = useState("");
  const [view, setView] = useState(null);
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState(() => readSaved("react"));
  const dialog = useRef(null);
  const catalog = useRef(null);

  useEffect(() => saveItems("react", saved), [saved]);
  useEffect(() => {
    if (view && !dialog.current.open) dialog.current.showModal();
  }, [view]);

  const results = filterProducts(query);
  const count = bagCount(saved);
  const collection = view?.kind === "bag" || view?.kind === "favorites" ? view.kind : null;
  const items = collection ? collectionProducts(saved, collection) : [];

  function openProduct(product) {
    setNotice("");
    setView({ kind: "product", product });
  }

  function openInfo(title) {
    setView({ kind: "info", title, message: information[title] ?? title + " will be available when the shop launches." });
  }

  function addProduct(product) {
    setSaved(previous => changeBag(previous, product.id, (previous.bag[product.id] ?? 0) + 1));
    setNotice(product.name + " is in your shopping bag.");
  }

  return (
    <>
      <header id="home">
        <div className="promo">
          <p><img src={asset("truck.png")} alt="" />Free shipping on orders over £100</p>
          <p><img src={asset("gift.png")} alt="" />Get 10% off your first order · Code WELCOME10</p>
        </div>
        <div className="site-header">
          <a className="brand" href="#home">Skins</a>
          <nav className="site-nav" aria-label="Main navigation">
            <a href="#home">Home</a>
            <a href="#shop">Shop</a>
            <button type="button" className="text-button" onClick={() => openInfo("About")}>About</button>
            <button type="button" className="text-button" onClick={() => openInfo("Contact")}>Contact</button>
          </nav>
          <div className="header-tools">
            <form className="search-form" role="search" onSubmit={event => { event.preventDefault(); catalog.current.scrollIntoView(); }}>
              <label className="sr-only" htmlFor="search">Search products</label>
              <input className="search-input" id="search" type="search" placeholder="Search" value={query} onChange={event => setQuery(event.target.value)} />
              <button className="icon-button" type="submit" aria-label="Search products"><img src={asset("search.svg")} alt="" /></button>
            </form>
            <button className="icon-button" type="button" aria-label="Favorites" onClick={() => setView({ kind: "favorites" })}><img src={asset("heart.svg")} alt="" /></button>
            <button className="icon-button" type="button" aria-label={"Shopping bag, " + count + " items"} onClick={() => setView({ kind: "bag" })}>
              <img src={asset("bag.svg")} alt="" />
              {count > 0 && <span className="bag-count" aria-hidden="true">{count}</span>}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" aria-label="Skins skincare">
          <h1 className="sr-only">Skins skincare</h1>
          <img src={asset("hero.png")} alt="Skins skincare products and pink flowers beside a woman" fetchPriority="high" />
        </section>
        <section className="catalog" id="shop" ref={catalog} aria-label="Shop skincare">
          <p className="sr-only" role="status">{query && results.length + " products found"}</p>
          <div className="catalog-grid">
            {results.map(product => (
              <button className="product-card" type="button" key={product.id} onClick={() => openProduct(product)}>
                <img src={asset(product.id + ".png")} alt="" />
                <span>{product.category}</span>
              </button>
            ))}
          </div>
          {results.length === 0 && <p className="empty">No products match your search.</p>}
        </section>
        <section className="bestseller" aria-labelledby="bestseller-title">
          <img src={asset("serum.png")} alt="Hydrating Serum in a pink dropper bottle" />
          <div className="bestseller-copy">
            <h2 id="bestseller-title">Our bestseller</h2>
            <p>{featured.name}</p>
            <p>{featured.description}</p>
            <button type="button" className="pill" onClick={() => openProduct(featured)}>Shop now</button>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-links">
          <div className="socials">
            {socials.map(({ label, file }) => <button className="icon-button" type="button" key={label} aria-label={label} onClick={() => openInfo(label)}><img src={asset(file)} alt="" /></button>)}
          </div>
          <nav className="footer-nav" aria-label="Footer navigation">
            {["Contact", "Address", "Policy"].map(title => <button className="text-button" type="button" key={title} onClick={() => openInfo(title)}>{title}</button>)}
          </nav>
        </div>
        <div><p>Skins<br />© Copyright 2026</p><a className="project-link" href="../index.html">Project overview</a></div>
      </footer>

      <dialog className="store-dialog" ref={dialog} aria-labelledby="dialog-title" onClose={() => setView(null)}>
        <form method="dialog">
          <button type="submit" className="icon-button dialog-close" aria-label="Close" autoFocus>×</button>
        </form>
        <h2 id="dialog-title">{viewTitle(view)}</h2>
        {view?.kind === "product" && (
          <>
            <img className="dialog-photo" src={asset(view.product.id + ".png")} alt="" />
            <p>{view.product.description}</p>
            <div className="dialog-actions">
              <button type="button" className="pill" onClick={() => addProduct(view.product)}>Add to bag</button>
              <button type="button" className="pill" aria-pressed={saved.favorites.includes(view.product.id)} onClick={() => setSaved(previous => toggleFavorite(previous, view.product.id))}>Favorite</button>
            </div>
            <p className="dialog-status" role="status">{notice}</p>
          </>
        )}
        {collection && (
          items.length ? (
            <ul className="collection">
              {items.map(product => (
                <li key={product.id}>
                  <button type="button" className="text-button" onClick={() => openProduct(product)}>{product.name}</button>
                  {collection === "bag" && <span>Quantity {saved.bag[product.id]}</span>}
                  <button type="button" className="text-button" aria-label={"Remove " + product.name} onClick={() => setSaved(previous => collection === "bag" ? changeBag(previous, product.id, 0) : toggleFavorite(previous, product.id))}>Remove</button>
                </li>
              ))}
            </ul>
          ) : <p>{collection === "bag" ? "Your shopping bag is empty." : "Save a product to see it here."}</p>
        )}
        {view?.kind === "info" && <p>{view.message}</p>}
      </dialog>
    </>
  );
}

createRoot(document.getElementById("app")).render(<Storefront />);
