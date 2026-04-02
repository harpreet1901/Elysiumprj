// js/product.js
document.addEventListener("DOMContentLoaded", () => {
  const addCartBtn = document.getElementById("add-cart-btn");

  if (addCartBtn) {
    addCartBtn.addEventListener("click", () => {
      const name = document.querySelector(".product-brand").textContent.trim();
      const price = document.querySelector(".product-price").textContent.trim();
      const image = document.querySelector(".product-images img.active").src;
      const size = document.querySelector('input[name="size"]:checked')?.value || "M";

      const item = { name, price, image, size };

      let cart = JSON.parse(localStorage.getItem("cart")) || [];
      cart.push(item);
      localStorage.setItem("cart", JSON.stringify(cart));

      alert("✅ Added to cart!");
    });
  }
});
