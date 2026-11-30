# Skins Storefront in Angular, Vue, and React

[Open the live Skins Frameworks website](https://loubyai.github.io/skinstore-frameworks-site/)

This project compares three ways to build the same Skins skincare storefront. Each version has product search, product details, favorites, and a shopping bag. The versions share the storefront CSS and product images, so you can focus on how each one renders the page and handles interactions.

[Open the original Skins desktop design in Figma](https://www.figma.com/design/NMW41IDa9X5FAsLPRxMyoq/Projects?node-id=1-5)

## Run the project locally

Use a Node.js version supported by Angular 21, such as Node.js 24. From the project folder, run these commands.

```sh
npm ci
npm run build
npm start
```

Open the local address printed in the terminal. The landing page links to all three storefronts and compares their pros, cons, and what each is good for.

## What to try

On the landing page, choose an approach under **What Happens When You Click “Shop Now”?** and click **Shop now**. Use **Next step** to see how each version handles the click, selects Hydrating Serum, and opens the sample dialog.

## Read the code

- [Angular template](angular/src/storefront.html) and [TypeScript component](angular/src/main.ts) use `(click)`, signals, and `@for`.
- [Vue component](vue/Storefront.vue) uses `@click`, `ref()`, and `v-for` in a single-file component.
- [React component](react/main.jsx) uses `onClick`, `useState`, and JSX.
- [Shared storefront CSS](assets/storefront.css) and [shared product and bag logic](shared/storefront.ts) keep the demos consistent.

The production build creates a static site in `dist/`. Publish that directory to host the landing page and all three demos together.
