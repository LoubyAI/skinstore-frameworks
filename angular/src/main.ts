import { Component, computed, effect, ElementRef, signal, viewChild } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import {
  asset, bagCount, changeBag, collectionProducts, featured, filterProducts, information,
  readSaved, saveItems, socials, toggleFavorite, viewTitle,
} from "../../shared/storefront";
import type { Collection, Product, View } from "../../shared/storefront";

@Component({
  selector: "skins-storefront",
  templateUrl: "./storefront.html",
})
class Storefront {
  protected readonly asset = asset;
  protected readonly featured = featured;
  protected readonly socials = socials;
  protected readonly viewTitle = viewTitle;
  protected readonly footerLinks = ["Contact", "Address", "Policy"];

  protected readonly query = signal("");
  protected readonly view = signal<View | null>(null);
  protected readonly notice = signal("");
  protected readonly saved = signal(readSaved("angular"));
  protected readonly results = computed(() => filterProducts(this.query()));
  protected readonly count = computed(() => bagCount(this.saved()));
  protected readonly collection = computed<Collection | null>(() => {
    const kind = this.view()?.kind;
    return kind === "bag" || kind === "favorites" ? kind : null;
  });
  protected readonly items = computed(() => {
    const collection = this.collection();
    return collection ? collectionProducts(this.saved(), collection) : [];
  });

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>("dialog");
  private readonly catalog = viewChild.required<ElementRef<HTMLElement>>("catalog");

  constructor() {
    effect(() => saveItems("angular", this.saved()));
  }

  protected search(event: Event) {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected goToCatalog(event: Event) {
    event.preventDefault();
    this.catalog().nativeElement.scrollIntoView();
  }

  protected openView(view: View) {
    this.view.set(view);
    const dialog = this.dialog().nativeElement;
    if (!dialog.open) dialog.showModal();
  }

  protected openProduct(product: Product) {
    this.notice.set("");
    this.openView({ kind: "product", product });
  }

  protected openInfo(title: string) {
    const message = information[title] ?? title + " will be available when the shop launches.";
    this.openView({ kind: "info", title, message });
  }

  protected addProduct(product: Product) {
    this.saved.update(current => changeBag(current, product.id, (current.bag[product.id] ?? 0) + 1));
    this.notice.set(product.name + " is in your shopping bag.");
  }

  protected favoriteProduct(product: Product) {
    this.saved.update(current => toggleFavorite(current, product.id));
  }

  protected removeProduct(product: Product) {
    if (this.collection() === "bag") this.saved.update(current => changeBag(current, product.id, 0));
    else this.favoriteProduct(product);
  }
}

bootstrapApplication(Storefront).catch(error => console.error(error));
