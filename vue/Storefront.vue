<script setup>
import { computed, ref, watch } from "vue";
import {
  asset, bagCount, changeBag, collectionProducts, featured, filterProducts, information,
  readSaved, saveItems, socials, toggleFavorite, viewTitle,
} from "../shared/storefront";

const query = ref("");
const view = ref(null);
const notice = ref("");
const saved = ref(readSaved("vue"));
const dialog = ref(null);
const catalog = ref(null);

const results = computed(() => filterProducts(query.value));
const count = computed(() => bagCount(saved.value));
const collection = computed(() => ["favorites", "bag"].includes(view.value?.kind) ? view.value.kind : null);
const items = computed(() => collection.value ? collectionProducts(saved.value, collection.value) : []);

watch(saved, value => saveItems("vue", value));
watch(view, value => {
  if (value && !dialog.value.open) dialog.value.showModal();
}, { flush: "post" });

function openProduct(product) {
  notice.value = "";
  view.value = { kind: "product", product };
}

function openInfo(title) {
  view.value = { kind: "info", title, message: information[title] ?? title + " will be available when the shop launches." };
}

function addProduct(product) {
  saved.value = changeBag(saved.value, product.id, (saved.value.bag[product.id] ?? 0) + 1);
  notice.value = product.name + " is in your shopping bag.";
}

function removeProduct(product) {
  saved.value = collection.value === "bag"
    ? changeBag(saved.value, product.id, 0)
    : toggleFavorite(saved.value, product.id);
}
</script>

<template>
  <header id="home">
    <div class="promo">
      <p><img :src="asset('truck.png')" alt="">Free shipping on orders over £100</p>
      <p><img :src="asset('gift.png')" alt="">Get 10% off your first order · Code WELCOME10</p>
    </div>
    <div class="site-header">
      <a class="brand" href="#home">Skins</a>
      <nav class="site-nav" aria-label="Main navigation">
        <a href="#home">Home</a>
        <a href="#shop">Shop</a>
        <button type="button" class="text-button" @click="openInfo('About')">About</button>
        <button type="button" class="text-button" @click="openInfo('Contact')">Contact</button>
      </nav>
      <div class="header-tools">
        <form class="search-form" role="search" @submit.prevent="catalog.scrollIntoView()">
          <label class="sr-only" for="search">Search products</label>
          <input v-model="query" class="search-input" id="search" type="search" placeholder="Search">
          <button class="icon-button" type="submit" aria-label="Search products"><img :src="asset('search.svg')" alt=""></button>
        </form>
        <button class="icon-button" type="button" aria-label="Favorites" @click="view = { kind: 'favorites' }"><img :src="asset('heart.svg')" alt=""></button>
        <button class="icon-button" type="button" :aria-label="'Shopping bag, ' + count + ' items'" @click="view = { kind: 'bag' }">
          <img :src="asset('bag.svg')" alt="">
          <span v-if="count > 0" class="bag-count" aria-hidden="true">{{ count }}</span>
        </button>
      </div>
    </div>
  </header>

  <main>
    <section class="hero" aria-label="Skins skincare">
      <h1 class="sr-only">Skins skincare</h1>
      <img :src="asset('hero.png')" alt="Skins skincare products and pink flowers beside a woman" fetchpriority="high">
    </section>
    <section class="catalog" id="shop" ref="catalog" aria-label="Shop skincare">
      <p class="sr-only" role="status">{{ query && results.length + ' products found' }}</p>
      <div class="catalog-grid">
        <button v-for="product in results" :key="product.id" class="product-card" type="button" @click="openProduct(product)">
          <img :src="asset(product.id + '.png')" alt="">
          <span>{{ product.category }}</span>
        </button>
      </div>
      <p v-if="!results.length" class="empty">No products match your search.</p>
    </section>
    <section class="bestseller" aria-labelledby="bestseller-title">
      <img :src="asset('serum.png')" alt="Hydrating Serum in a pink dropper bottle">
      <div class="bestseller-copy">
        <h2 id="bestseller-title">Our bestseller</h2>
        <p>{{ featured.name }}</p>
        <p>{{ featured.description }}</p>
        <button type="button" class="pill" @click="openProduct(featured)">Shop now</button>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="footer-links">
      <div class="socials">
        <button v-for="{ label, file } in socials" :key="label" class="icon-button" type="button" :aria-label="label" @click="openInfo(label)"><img :src="asset(file)" alt=""></button>
      </div>
      <nav class="footer-nav" aria-label="Footer navigation">
        <button v-for="title in ['Contact', 'Address', 'Policy']" :key="title" class="text-button" type="button" @click="openInfo(title)">{{ title }}</button>
      </nav>
    </div>
    <div><p>Skins<br>© Copyright 2026</p><a class="project-link" href="../index.html">Project overview</a></div>
  </footer>

  <dialog class="store-dialog" ref="dialog" aria-labelledby="dialog-title" @close="view = null">
    <form method="dialog">
      <button type="submit" class="icon-button dialog-close" aria-label="Close" autofocus>×</button>
    </form>
    <h2 id="dialog-title">{{ viewTitle(view) }}</h2>
    <template v-if="view?.kind === 'product'">
      <img class="dialog-photo" :src="asset(view.product.id + '.png')" alt="">
      <p>{{ view.product.description }}</p>
      <div class="dialog-actions">
        <button type="button" class="pill" @click="addProduct(view.product)">Add to bag</button>
        <button type="button" class="pill" :aria-pressed="saved.favorites.includes(view.product.id)" @click="saved = toggleFavorite(saved, view.product.id)">Favorite</button>
      </div>
      <p class="dialog-status" role="status">{{ notice }}</p>
    </template>
    <template v-else-if="collection">
      <ul v-if="items.length" class="collection">
        <li v-for="product in items" :key="product.id">
          <button type="button" class="text-button" @click="openProduct(product)">{{ product.name }}</button>
          <span v-if="collection === 'bag'">Quantity {{ saved.bag[product.id] }}</span>
          <button type="button" class="text-button" :aria-label="'Remove ' + product.name" @click="removeProduct(product)">Remove</button>
        </li>
      </ul>
      <p v-else>{{ collection === 'bag' ? 'Your shopping bag is empty.' : 'Save a product to see it here.' }}</p>
    </template>
    <p v-else-if="view?.kind === 'info'">{{ view.message }}</p>
  </dialog>
</template>
