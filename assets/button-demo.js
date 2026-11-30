const examples = {
  vanilla: [
    {
      explanation: "The button’s ID lets JavaScript find it on the page. The browser runs the click listener when you press the button.",
      code: 'const button = document.getElementById("shop-now");\nbutton.addEventListener("click", () => openProduct(featured));',
    },
    {
      explanation: "The example passes Hydrating Serum to openProduct. The function puts its name in the dialog’s heading.",
      code: "productName.textContent = product.name;",
    },
    {
      explanation: "The same function opens the dialog as soon as it sets the product name.",
      code: "dialog.showModal();",
    },
  ],
  angular: [
    {
      explanation: "The template’s click binding calls the Angular component method.",
      code: '(click)="openProduct(featured)"',
    },
    {
      explanation: "openProduct sends Hydrating Serum to openView as a product view. A signal stores that view for the template.",
      code: 'this.openView({ kind: "product", product });\n\n// Inside openView\nthis.view.set(view);',
    },
    {
      explanation: "The dialog element already exists. In this storefront, Angular opens it inside openView, right after setting the signal.",
      code: "const dialog = this.dialog().nativeElement;\nif (!dialog.open) dialog.showModal();",
    },
  ],
  vue: [
    {
      explanation: "The template’s @click binding runs the function in the Vue component.",
      code: '@click="openProduct(featured)"',
    },
    {
      explanation: "openProduct sets the view ref to a product view containing Hydrating Serum.",
      code: 'view.value = { kind: "product", product };',
    },
    {
      explanation: "The watcher notices the new view. With flush set to post, the watcher waits for Vue to update the dialog content, then opens it.",
      code: 'watch(view, value => {\n  if (value && !dialog.value.open) dialog.value.showModal();\n}, { flush: "post" });',
    },
  ],
  react: [
    {
      explanation: "React runs the function passed to onClick. That function calls openProduct with the featured product.",
      code: "onClick={() => openProduct(featured)}",
    },
    {
      explanation: "openProduct calls setView to store Hydrating Serum in state. React updates the dialog content using that state.",
      code: 'setView({ kind: "product", product });',
    },
    {
      explanation: "React updates the dialog content first. Then the effect runs because view changed and opens the dialog through its ref.",
      code: "useEffect(() => {\n  if (view && !dialog.current.open) dialog.current.showModal();\n}, [view]);",
    },
  ],
};

const demo = document.getElementById("button-demo");
const approach = document.getElementById("button-demo-approach");
const button = document.getElementById("shop-now");
const next = document.getElementById("button-demo-next");
const dialog = document.getElementById("button-demo-dialog");
const productName = document.getElementById("button-demo-product");
const steps = demo.querySelector(".button-demo-steps");
const stepItems = steps.querySelectorAll("li");
const featured = { name: "Hydrating Serum" };
let stepIndex = 0;

function resetSteps() {
  stepIndex = 0;
  steps.hidden = true;
  next.hidden = true;
  stepItems.forEach(step => { step.hidden = true; });
}

function showNextStep() {
  const step = stepItems[stepIndex];
  const { explanation, code } = examples[approach.value][stepIndex];
  step.querySelector("p").textContent = explanation;
  step.querySelector("code").textContent = code;
  step.hidden = false;
  steps.hidden = false;
  step.querySelector("h4").focus();
  stepIndex += 1;
  next.hidden = stepIndex === stepItems.length;
  if (next.hidden) {
    productName.textContent = featured.name;
    dialog.showModal();
  }
}

button.addEventListener("click", () => {
  resetSteps();
  showNextStep();
});
next.addEventListener("click", showNextStep);
approach.addEventListener("change", resetSteps);

demo.hidden = false;
